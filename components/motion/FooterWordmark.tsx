export function FooterWordmark({ text }: { text: string }) {
  return (
    <div className="relative mt-10 overflow-hidden" aria-hidden="true">
      <p className="display whitespace-nowrap px-[var(--gutter)] pb-[0.14em] text-[10.4vw] leading-[0.86] text-paper">{text}</p>
    </div>
  );
}
