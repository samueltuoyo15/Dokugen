import Script from "next/script";

/** Custom Myhappr floating support trigger bound to the Dokugen subpage. */
export default function SupportButton() {
  return (
    <>
      <button
        type="button"
        data-myhappr-username="samueltuoyo"
        data-myhappr-subpage="dokugen"
        data-color="#C4B4FF"
        data-button-color="#C4B4FF"
        data-text-color="#09090B"
        data-radius="9999px"
        data-text="Support Dokugen"
        data-font="Plus Jakarta Sans"
        data-title="Support Dokugen"
        data-theme="transparent"
        data-card-bg="#09090b"
        data-card-text="#FFFFFF"
        className="inline-flex cursor-pointer items-center justify-center rounded-full border border-violet-300 bg-[#C4B4FF] px-6 py-3 text-sm font-bold text-[#09090B] transition-colors hover:bg-violet-300"
      >
        Support Dokugen
      </button>
      <Script src="https://myhappr.com/widget.js" strategy="afterInteractive" />
    </>
  );
}
