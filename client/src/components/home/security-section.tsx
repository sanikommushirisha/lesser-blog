import { COLUMN, GUTTER, H3_32, IMG, SectionIntro } from "./home-ui";

const FEATURES = [
  { icon: "shield-check.svg", title: "SOC 2 Compliant", body: "Enterprise-grade infrastructure audited to SOC 2 standards." },
  {
    icon: "file-check.svg",
    title: "IRS e-file Provider",
    body: "Authorized IRS e-file Provider, returns submitted directly to the IRS.",
  },
  {
    icon: "lock-check.svg",
    title: "Bank-Level Encryption",
    body: "256-bit AES encryption protects all data in transit and at rest.",
  },
];

/** Figma "Frame 175" (390:268088): three cards with a teal icon badge over the top edge. */
export function SecuritySection() {
  return (
    <section
      className={`bg-white py-[calc(60*var(--fx))] ${GUTTER}`}
      aria-labelledby="security-heading"
      data-testid="section-security"
    >
      <div className={`${COLUMN} flex flex-col gap-[calc(60*var(--fx))]`}>
        <SectionIntro id="security-heading" titleClassName="text-black" title="Security built for how you work.">
          <p className="mx-auto max-w-[calc(1340*var(--fx))] text-black">
            We protect your data with the same enterprise-grade security standards you expect from modern software.
            Bank-level encryption and secure infrastructure throughout, so you never have to wonder if your
            information is safe.
          </p>
        </SectionIntro>
        <div className="grid grid-cols-1 gap-x-[calc(40*var(--fx))] gap-y-[calc(64*var(--fx))] lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="relative flex flex-col items-center gap-[calc(20*var(--fx))] rounded-[calc(20*var(--fx))] border border-[#eee] bg-[#fafafa] px-[calc(32*var(--fx))] pb-[calc(32*var(--fx))] pt-[calc(64*var(--fx))] text-center text-[#1d2826] shadow-[0_4px_10px_rgba(0,0,0,0.03)]"
            >
              <span className="absolute left-1/2 top-[calc(-27*var(--fx))] flex size-[calc(80*var(--fx))] -translate-x-1/2 items-center justify-center rounded-[calc(99*var(--fx))] bg-[#07695c]">
                <img src={`${IMG}/${f.icon}`} alt="" width={32} height={32} className="size-[calc(32*var(--fx))]" />
              </span>
              <h3 className={H3_32}>{f.title}</h3>
              <p className="mx-auto max-w-[calc(400*var(--fx))] text-[16px] font-medium leading-[max(20px,calc(30*var(--fx)))] sm:text-[length:max(16px,calc(18*var(--fx)))] sm:leading-9">
                {f.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
