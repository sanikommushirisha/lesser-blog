import type { ReactNode } from "react";
import { ArrowRight, Check } from "lucide-react";
import { COLUMN, GUTTER, H3_32, IMG, SectionIntro } from "./home-ui";

/** Text inside the drawings scales with the card, like the rest of the picture. */
const SMALL = "text-[length:max(11px,calc(14*var(--fx)))] leading-[1.7]";
const DOT = "size-2 shrink-0 rounded-full bg-[#c13708]";

function SocArt() {
  return (
    <div className="relative flex size-full items-center justify-center bg-[#eaf3de]">
      <span className="absolute left-[calc(286*var(--fx))] top-[calc(-54*var(--fx))] size-[calc(232*var(--fx))] rounded-full bg-[#c0dd97]" />
      <span className="absolute left-[calc(-35*var(--fx))] top-[calc(230*var(--fx))] lg:top-[calc(307*var(--fx))] size-[calc(186*var(--fx))] rounded-full bg-[#c0dd97]" />
      <div className="relative flex items-center gap-2 rounded-[calc(12*var(--fx))] bg-white py-[calc(12*var(--fx))] pl-[calc(12*var(--fx))] pr-[calc(20*var(--fx))]">
        <span className="flex size-[calc(48*var(--fx))] items-center justify-center rounded-full bg-[#eaf3de]">
          <img src={`${IMG}/security-shield-green.svg`} alt="" width={24} height={24} className="size-[calc(24*var(--fx))]" />
        </span>
        <div>
          <p className="text-[length:max(12px,calc(16*var(--fx)))] font-bold leading-[2] text-black">SOC 2 Compliant</p>
          <p className={`${SMALL} font-semibold text-[#778491]`}>Audited controls</p>
        </div>
      </div>
    </div>
  );
}

function EfileArt() {
  const row = "flex items-center justify-between gap-4 border-b border-[#eee] py-[calc(8*var(--fx))] last:border-0";
  return (
    <div className="flex size-full items-center justify-center bg-[#e8f2fb] bg-[radial-gradient(#cfe0f1_1.5px,transparent_1.5px)] [background-size:10px_10px]">
      <div className={`w-[max(180px,calc(229*var(--fx)))] rounded-[calc(12*var(--fx))] bg-white px-2 font-semibold text-[#778491] ${SMALL}`}>
        <p className={row}>
          Return 1040 <span className="text-black">Tax year 2025</span>
        </p>
        <p className={row}>
          Submitted to IRS <Check className="size-4 text-black" />
        </p>
        <p className={row}>
          Acknowledged <Check className="size-4 text-black" />
        </p>
        <p className={row}>
          Status <span className="rounded-full bg-[#185fa5] px-3 py-1 text-white">Accepted</span>
        </p>
      </div>
    </div>
  );
}

function EncryptionArt() {
  const pill = `mt-[calc(12*var(--fx))] flex items-center gap-1 whitespace-nowrap rounded-full bg-white px-[calc(12*var(--fx))] py-[calc(4*var(--fx))] font-bold text-black ${SMALL}`;
  return (
    <div className="relative flex size-full items-center justify-center bg-[#faece7]">
      <span className="absolute size-[calc(290*var(--fx))] rounded-full lg:size-[calc(350*var(--fx))] bg-[#f5c4b3]" />
      <div className="relative flex items-start gap-[calc(6*var(--fx))] max-sm:scale-90">
        <p className={pill}>
          <span className={DOT} /> In transit
        </p>
        <ArrowRight className="mt-[calc(18*var(--fx))] size-[calc(20*var(--fx))] text-white" />
        <div className="flex flex-col items-center gap-2">
          <span className="flex size-[calc(48*var(--fx))] items-center justify-center rounded-full bg-white/90">
            <img src={`${IMG}/security-lock-orange.svg`} alt="" width={24} height={24} className="size-[calc(24*var(--fx))]" />
          </span>
          <p className={`whitespace-nowrap font-bold text-[#c13708] ${SMALL}`}>AES-256</p>
        </div>
        <ArrowRight className="mt-[calc(18*var(--fx))] size-[calc(20*var(--fx))] text-white" />
        <p className={pill}>
          <span className={DOT} /> At rest
        </p>
      </div>
    </div>
  );
}

const FEATURES: { title: string; body: string; art: ReactNode }[] = [
  { title: "SOC 2 Compliant", body: "Enterprise-grade infrastructure audited to SOC 2 standards.", art: <SocArt /> },
  {
    title: "IRS e-file Provider",
    body: "Authorized IRS e-file Provider, returns submitted directly to the IRS.",
    art: <EfileArt />,
  },
  {
    title: "Bank-Level Encryption",
    body: "256-bit AES encryption protects all data in transit and at rest.",
    art: <EncryptionArt />,
  },
];

/** Figma "Frame 179" (760:388332): three cards, each with a drawing above its text. */
export function SecuritySection() {
  return (
    <section
      className={`bg-white py-[calc(60*var(--fx))] ${GUTTER}`}
      aria-labelledby="security-heading"
      data-testid="section-security"
    >
      <div className={`${COLUMN} flex flex-col gap-[calc(60*var(--fx))]`}>
        <SectionIntro id="security-heading" titleClassName="text-black" title="Security built for how you work.">
          <p className="mx-auto max-w-[max(620px,calc(1340*var(--fx)))] text-black">
            We protect your data with the same enterprise-grade security standards you expect from modern software.
            Bank-level encryption and secure infrastructure throughout, so you never have to wonder if your
            information is safe.
          </p>
        </SectionIntro>
        <div className="mx-auto grid w-full grid-cols-1 gap-[calc(40*var(--fx))] max-lg:max-w-[533px] lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="flex flex-col gap-[calc(24*var(--fx))] rounded-[calc(20*var(--fx))] border border-[#eee] bg-white p-[calc(24*var(--fx))] text-[#1d2826] shadow-[0_4px_10px_rgba(0,0,0,0.03)]"
            >
              <div aria-hidden="true" className="h-[280px] overflow-hidden rounded-[calc(32*var(--fx))] lg:h-[calc(440*var(--fx))]">
                {f.art}
              </div>
              <div className="flex flex-col gap-[calc(8*var(--fx))]">
                <h3 className={H3_32}>{f.title}</h3>
                <p className="text-[16px] font-medium leading-[max(24px,calc(36*var(--fx)))] sm:text-[length:max(16px,calc(18*var(--fx)))]">
                  {f.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
