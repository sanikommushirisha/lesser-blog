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
      className={`bg-white py-[60px] ${GUTTER}`}
      aria-labelledby="security-heading"
      data-testid="section-security"
    >
      <div className={`${COLUMN} flex flex-col gap-[60px]`}>
        <SectionIntro id="security-heading" titleClassName="text-black" title="Security built for how you work.">
          <p className="mx-auto max-w-[1340px] text-black">
            We protect your data with the same enterprise-grade security standards you expect from modern software.
            Bank-level encryption and secure infrastructure throughout, so you never have to wonder if your
            information is safe.
          </p>
        </SectionIntro>
        <div className="grid grid-cols-1 gap-x-10 gap-y-16 pt-7 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="relative flex flex-col items-center gap-5 rounded-[20px] border border-[#eee] bg-white px-8 pb-8 pt-16 text-center text-[#1d2826] shadow-[0_4px_10px_rgba(0,0,0,0.03)]"
            >
              <span className="absolute left-1/2 top-[-27px] flex size-20 -translate-x-1/2 items-center justify-center rounded-[99px] bg-[#07695c]">
                <img src={`${IMG}/${f.icon}`} alt="" width={32} height={32} className="size-8" />
              </span>
              <h3 className={H3_32}>{f.title}</h3>
              <p className="mx-auto max-w-[400px] text-[16px] font-medium leading-[30px] sm:text-[18px] sm:leading-9">
                {f.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
