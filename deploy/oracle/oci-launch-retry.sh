#!/usr/bin/env bash
# 오라클 Always Free VM을 재고가 생길 때까지 자동으로 다시 만들어 보는 스크립트 (맥/리눅스, macOS 기본 bash 3.2 호환).
#
# 기본: 프로세스 하나로 Arm A1(1 OCPU·6GB, 이름 apf-web)과 AMD 마이크로(1GB, 이름 apf-micro)를 번갈아 시도한다.
#       둘 중 하나라도 만들어지면 IP를 출력하고 끝난다.
#       스크립트를 두 개 띄우면 같은 계정의 API 한도를 나눠 써서 429(요청 제한)만 늘어나니, 하나만 돌린다.
#
# 준비물
#   1) OCI CLI 설치:            brew install oci-cli
#   2) API 키 설정:             oci setup config
#   3) 공인 IP를 붙일 수 있는 서브넷: 콘솔 VCN Wizard > "Create VCN with Internet Connectivity"
#   4) SSH 공개 키 파일(.pub)
#
# 사용
#   caffeinate -i ./oci-launch-retry.sh ~/.ssh/apf-web.key.pub
#   한 종류만:  SHAPES=VM.Standard.A1.Flex ./oci-launch-retry.sh ~/.ssh/apf-web.key.pub
#   (예전 방식 SHAPE=... NAME=... 도 그대로 된다)
#
# 요청 줄이기: 429가 나면 대기 시간을 두 배씩 늘린다(최대 MAX_WAIT초). 성공하면 원래 간격으로 돌아간다.
#             "응답이 늦게 와서 실제로는 만들어졌는지" 확인하는 목록 조회는 10번에 한 번만 한다.
set -uo pipefail

PUB_KEY="${1:-}"
if [[ -n "${SHAPE:-}" ]]; then
  SHAPES="$SHAPE"
fi
SHAPES="${SHAPES:-VM.Standard.A1.Flex,VM.Standard.E2.1.Micro}"
OCPUS="${OCPUS:-1}"
MEM_GB="${MEM_GB:-6}"
INTERVAL="${INTERVAL:-60}"
MAX_WAIT="${MAX_WAIT:-600}"
PROFILE="${OCI_CLI_PROFILE:-DEFAULT}"

if [[ -z "$PUB_KEY" || ! -f "$PUB_KEY" ]]; then
  echo "사용법: $0 <SSH 공개 키 파일(.pub)>"; exit 1
fi
command -v oci >/dev/null || { echo "oci CLI가 없습니다: brew install oci-cli"; exit 1; }

OCI="oci --profile $PROFILE"
TENANCY=$(awk -F= -v p="[$PROFILE]" '$0==p{f=1;next} /^\[/{f=0} f&&$1~/^tenancy/{gsub(/ /,"",$2);print $2}' ~/.oci/config)
[[ -n "$TENANCY" ]] || { echo "~/.oci/config에서 tenancy를 못 찾았습니다"; exit 1; }

name_for() {
  if [[ -n "${NAME:-}" ]]; then echo "$NAME"; return; fi
  case "$1" in
    *A1.Flex) echo "apf-web" ;;
    *) echo "apf-micro" ;;
  esac
}

echo "설정 확인 중..."
AD=$($OCI iam availability-domain list --compartment-id "$TENANCY" --query 'data[0].name' --raw-output) || exit 1
SUBNET=$($OCI network subnet list --compartment-id "$TENANCY" --all \
  --query 'data[?"prohibit-public-ip-on-vnic"==`false`] | [0].id' --raw-output) || exit 1
if [[ -z "$SUBNET" || "$SUBNET" == "null" ]]; then
  echo "공인 IP를 붙일 수 있는 서브넷이 없습니다. 콘솔에서 VCN Wizard로 'Create VCN with Internet Connectivity'를 먼저 만드세요."; exit 1
fi

# shape마다 이미지(Arm/x86)와 이름이 다르다. bash 3.2라 연관 배열 대신 같은 순서의 배열을 쓴다.
S_LIST=(); I_LIST=(); N_LIST=()
IFS=',' read -r -a WANT <<<"$SHAPES"
for s in "${WANT[@]}"; do
  img=$($OCI compute image list --compartment-id "$TENANCY" \
    --operating-system "Canonical Ubuntu" --operating-system-version "24.04" \
    --shape "$s" --sort-by TIMECREATED --sort-order DESC --all \
    --query 'data[?!contains("display-name", `Minimal`)] | [0].id' --raw-output) || exit 1
  if [[ -z "$img" || "$img" == "null" ]]; then
    echo "$s용 Ubuntu 24.04 이미지를 못 찾았습니다."; exit 1
  fi
  S_LIST+=("$s"); I_LIST+=("$img"); N_LIST+=("$(name_for "$s")")
done

echo "AD:     $AD"
echo "서브넷: ${SUBNET:0:40}..."
for i in "${!S_LIST[@]}"; do
  if [[ "${S_LIST[$i]}" == *.Flex ]]; then
    echo "후보:   ${S_LIST[$i]} (${OCPUS} OCPU, ${MEM_GB}GB) → 이름 ${N_LIST[$i]}"
  else
    echo "후보:   ${S_LIST[$i]} → 이름 ${N_LIST[$i]}"
  fi
done
echo

# 후보 이름 중 하나라도 살아 있는 인스턴스가 있으면 그 ID
existing() {
  local n id
  for n in "${N_LIST[@]}"; do
    id=$($OCI compute instance list --compartment-id "$TENANCY" --display-name "$n" --all \
      --query 'data[?"lifecycle-state"!=`TERMINATED` && "lifecycle-state"!=`TERMINATING`] | [0].id' --raw-output 2>/dev/null)
    if [[ -n "$id" && "$id" != "null" ]]; then echo "$id"; return; fi
  done
}

show_ip() {
  local id="$1" state ip
  echo "RUNNING 대기 중..."
  for _ in $(seq 1 60); do
    state=$($OCI compute instance get --instance-id "$id" --query 'data."lifecycle-state"' --raw-output 2>/dev/null)
    [[ "$state" == "RUNNING" ]] && break
    sleep 10
  done
  ip=$($OCI compute instance list-vnics --instance-id "$id" --query 'data[0]."public-ip"' --raw-output 2>/dev/null)
  echo
  echo "완료! 인스턴스 상태: $state"
  echo "공인 IP: ${ip:-아직 없음 (콘솔에서 확인)}"
  echo "접속:    ssh -i <개인 키 파일> ubuntu@${ip}"
  command -v osascript >/dev/null && osascript -e 'display notification "오라클 VM 생성 성공" with title "amipaidfairly"' 2>/dev/null
  return 0
}

ID=$(existing)
if [[ -n "$ID" ]]; then
  echo "이미 인스턴스가 있습니다. 새로 만들지 않습니다."
  show_ip "$ID"; exit 0
fi

attempt=0
wait_s="$INTERVAL"
while true; do
  idx=$(( attempt % ${#S_LIST[@]} ))
  attempt=$((attempt + 1))
  shape="${S_LIST[$idx]}"; image="${I_LIST[$idx]}"; name="${N_LIST[$idx]}"
  SHAPE_ARGS=()
  if [[ "$shape" == *.Flex ]]; then
    SHAPE_ARGS=(--shape-config "{\"ocpus\":${OCPUS},\"memoryInGBs\":${MEM_GB}}")
  fi

  printf '[%s] 시도 #%d %s ... ' "$(date '+%H:%M:%S')" "$attempt" "${shape#VM.Standard.}"
  out=$($OCI compute instance launch \
    --compartment-id "$TENANCY" \
    --availability-domain "$AD" \
    --shape "$shape" \
    ${SHAPE_ARGS[@]+"${SHAPE_ARGS[@]}"} \
    --display-name "$name" \
    --image-id "$image" \
    --subnet-id "$SUBNET" \
    --assign-public-ip true \
    --ssh-authorized-keys-file "$PUB_KEY" \
    --query 'data.id' --raw-output 2>&1)
  rc=$?

  if [[ $rc -eq 0 && "$out" == ocid1.instance* ]]; then
    echo "성공! ($name)"
    show_ip "$out"
    exit 0
  fi

  if grep -qiE 'TooManyRequests|429' <<<"$out"; then
    wait_s=$(( wait_s * 2 )); [[ $wait_s -gt $MAX_WAIT ]] && wait_s=$MAX_WAIT
    echo "요청 제한. ${wait_s}초 뒤 재시도"
  elif grep -qiE 'out of (host )?capacity|OutOfCapacity|InternalError' <<<"$out"; then
    wait_s="$INTERVAL"
    echo "재고 없음. ${wait_s}초 뒤 재시도"
  elif grep -qiE 'LimitExceeded' <<<"$out"; then
    echo; echo "$shape: 무료 한도를 넘는 요청입니다(같은 종류 무료 VM을 이미 쓰고 있을 수 있음). 멈춥니다."; echo "$out" | tail -5; exit 1
  else
    echo; echo "예상하지 못한 오류라 멈춥니다:"; echo "$out" | tail -15; exit 1
  fi

  # 응답이 늦게 와서 실제로는 만들어졌을 수 있으니 가끔 확인 (매번 하면 요청 한도를 깎는다)
  if (( attempt % 10 == 0 )); then
    ID=$(existing)
    if [[ -n "$ID" ]]; then
      echo "인스턴스가 생성된 것을 확인했습니다."
      show_ip "$ID"; exit 0
    fi
  fi
  sleep "$wait_s"
done
