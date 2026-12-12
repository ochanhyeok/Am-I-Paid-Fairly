import HtmlLang from "@/components/ko/HtmlLang";

export default function KoLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <HtmlLang />
      {children}
    </>
  );
}
