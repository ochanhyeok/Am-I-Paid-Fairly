#!/usr/bin/env bash
# 오라클 Always Free VM을 재고가 생길 때까지 자동으로 다시 만들어 보는 스크립트 (맥/리눅스).
# 기본은 Arm A1(1 OCPU·6GB). SHAPE=VM.Standard.E2.1.Micro 로 AMD 마이크로(1GB)도 만들 수 있다.
#
# 준비물
#   1) OCI CLI 설치:            brew install oci-cli
#   2) API 키 설정:             oci setup config  또는 콘솔에서 API 키 생성 후 ~/.oci/config 작성
#   3) 공개 키가 있는 VCN/서브넷: 콘솔 Networking > Virtual cloud networks > Start VCN Wizard
#                               > "Create VCN with Internet Connectivity"
#   4) VM 생성 때 받은 SSH 공개 키 파일(.pub)
#
# 사용
#   caffeinate -i ./oci-launch-retry.sh ~/Downloads/ssh-key-2026-12-17.key.pub
#   AMD 마이크로(이름을 꼭 다르게: 같은 이름이면 A1 재시도 스크립트가 '이미 있음'으로 멈춘다):
#   SHAPE=VM.Standard.E2.1.Micro NAME=apf-micro ./oci-launch-retry.sh ~/.ssh/apf-web.key.pub
#   (caffeinate: 맥이 잠들지 않게 함. 끝나면 Ctrl+C로 멈출 수 있음)
#
# 하는 일: 같은 이름(apf-web) 인스턴스가 이미 있으면 아무것도 안 함.
#          없으면 SHAPE로 생성 시도(A1.Flex는 OCPUS·MEM_GB 적용) → 재고 부족이면 INTERVAL초 뒤 재시도.
#          성공하면 RUNNING까지 기다렸다가 공인 IP를 출력하고 끝남.
set -uo pipefail

PUB_KEY="${1:-}"
SHAPE="${SHAPE:-VM.Standard.A1.Flex}"
NAME="${NAME:-apf-web}"
OCPUS="${OCPUS:-1}"
MEM_GB="${MEM_GB:-6}"
INTERVAL="${INTERVAL:-90}"     # 너무 짧으면 API 제한(429)에 걸린다
PROFILE="${OCI_CLI_PROFILE:-DEFAULT}"

if [[ -z "$PUB_KEY" || ! -f "$PUB_KEY" ]]; then
  echo "사용법: $0 <SSH 공개 키 파일(.pub)>"; exit 1
fi
command -v oci >/dev/null || { echo "oci CLI가 없습니다: brew install oci-cli"; exit 1; }

OCI="oci --profile $PROFILE"
TENANCY=$(awk -F= -v p="[$PROFILE]" '$0==p{f=1;next} /^\[/{f=0} f&&$1~/^tenancy/{gsub(/ /,"",$2);print $2}' ~/.oci/config)
[[ -n "$TENANCY" ]] || { echo "~/.oci/config에서 tenancy를 못 찾았습니다"; exit 1; }

echo "설정 확인 중..."
AD=$($OCI iam availability-domain list --compartment-id "$TENANCY" --query 'data[0].name' --raw-output) || exit 1
SUBNET=$($OCI network subnet list --compartment-id "$TENANCY" --all \
  --query 'data[?"prohibit-public-ip-on-vnic"==`false`] | [0].id' --raw-output) || exit 1
IMAGE=$($OCI compute image list --compartment-id "$TENANCY" \
  --operating-system "Canonical Ubuntu" --operating-system-version "24.04" \
  --shape "$SHAPE" --sort-by TIMECREATED --sort-order DESC --all \
  --query 'data[?!contains("display-name", `Minimal`)] | [0].id' --raw-output) || exit 1

if [[ -z "$SUBNET" || "$SUBNET" == "null" ]]; then
  echo "공인 IP를 붙일 수 있는 서브넷이 없습니다. 콘솔에서 VCN Wizard로 'Create VCN with Internet Connectivity'를 먼저 만드세요."; exit 1
fi
if [[ -z "$IMAGE" || "$IMAGE" == "null" ]]; then
  echo "$SHAPE용 Ubuntu 24.04 이미지를 못 찾았습니다."; exit 1
fi

echo "AD:     $AD"
echo "서브넷: ${SUBNET:0:40}..."
echo "이미지: ${IMAGE:0:40}..."
SHAPE_ARGS=()
if [[ "$SHAPE" == *.Flex ]]; then
  SHAPE_ARGS=(--shape-config "{\"ocpus\":${OCPUS},\"memoryInGBs\":${MEM_GB}}")
  echo "사양:   $SHAPE, ${OCPUS} OCPU, ${MEM_GB}GB, 이름 ${NAME}"
else
  echo "사양:   $SHAPE, 이름 ${NAME}"
fi
echo

existing() {
  $OCI compute instance list --compartment-id "$TENANCY" --display-name "$NAME" --all \
    --query 'data[?"lifecycle-state"!=`TERMINATED` && "lifecycle-state"!=`TERMINATING`] | [0].id' --raw-output 2>/dev/null
}

show_ip() {
  local id="$1"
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
}

ID=$(existing)
if [[ -n "$ID" && "$ID" != "null" ]]; then
  echo "이미 '$NAME' 인스턴스가 있습니다. 새로 만들지 않습니다."
  show_ip "$ID"; exit 0
fi

attempt=0
while true; do
  attempt=$((attempt + 1))
  printf '[%s] 시도 #%d ... ' "$(date '+%H:%M:%S')" "$attempt"
  out=$($OCI compute instance launch \
    --compartment-id "$TENANCY" \
    --availability-domain "$AD" \
    --shape "$SHAPE" \
    ${SHAPE_ARGS[@]+"${SHAPE_ARGS[@]}"} \
    --display-name "$NAME" \
    --image-id "$IMAGE" \
    --subnet-id "$SUBNET" \
    --assign-public-ip true \
    --ssh-authorized-keys-file "$PUB_KEY" \
    --query 'data.id' --raw-output 2>&1)
  rc=$?

  if [[ $rc -eq 0 && "$out" == ocid1.instance* ]]; then
    echo "성공!"
    show_ip "$out"
    command -v osascript >/dev/null && osascript -e 'display notification "오라클 VM 생성 성공" with title "'"$NAME"'"' 2>/dev/null
    exit 0
  fi

  if grep -qiE 'out of (host )?capacity|OutOfCapacity|InternalError' <<<"$out"; then
    echo "재고 없음. ${INTERVAL}초 뒤 재시도"
  elif grep -qiE 'TooManyRequests|429' <<<"$out"; then
    echo "요청 제한. $((INTERVAL * 2))초 뒤 재시도"; sleep "$INTERVAL"
  elif grep -qiE 'LimitExceeded' <<<"$out"; then
    echo; echo "무료 한도를 넘는 요청입니다(같은 종류 무료 VM을 이미 쓰고 있을 수 있음). 멈춥니다."; echo "$out" | tail -5; exit 1
  else
    echo; echo "예상하지 못한 오류라 멈춥니다:"; echo "$out" | tail -15; exit 1
  fi

  # 혹시 응답이 늦게 와서 실제로는 만들어졌을 수 있으니 확인
  ID=$(existing)
  if [[ -n "$ID" && "$ID" != "null" ]]; then
    echo "인스턴스가 생성된 것을 확인했습니다."
    show_ip "$ID"; exit 0
  fi
  sleep "$INTERVAL"
done
