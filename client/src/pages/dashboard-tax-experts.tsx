import { CARD, ExpertListPage } from "@/components/consult/expert-list";

export default function DashboardTaxExpertsPage() {
  return (
    <ExpertListPage
      type="tax"
      title="Talk to a US tax expert"
      line="Book a one-on-one consultation with a CPA or tax expert. Pick a person and a time, no account needed."
    >
      <ConsultationGuide />
    </ExpertListPage>
  );
}

// Static copy under the expert list. The list itself loads in the browser, so
// this is what search engines read about the page; it also points visitors who
// need a full filing rather than advice to the right service.
const TOPICS: { title: string; body: string; href: string; link: string }[] = [
  {
    title: "U.S. taxes as an NRI or visa holder",
    body: "Residency status, reporting Indian income, FBAR and FATCA, and foreign tax credits on your U.S. return.",
    href: "/nris",
    link: "NRI tax filing",
  },
  {
    title: "Indian income and your India tax return",
    body: "NRO interest, rental income and capital gains in India, TDS refunds and claiming India-U.S. treaty (DTAA) relief.",
    href: "/marketplace",
    link: "India tax filing (ITR)",
  },
  {
    title: "Equity compensation",
    body: "When your RSUs, ISOs or ESPP shares are taxed, and how to plan sales, exercises and estimated payments.",
    href: "/",
    link: "Tax planning for tech professionals",
  },

];

function ConsultationGuide() {
  return (
    <section aria-labelledby="consultation-guide-heading">
      <h2 id="consultation-guide-heading" className="font-display text-[28px] font-bold leading-tight md:text-[34px]">
        What you can ask a tax expert
      </h2>
      <p className="mt-3 max-w-3xl font-medium text-[#1d2826]">
        A consultation is a one-on-one video or phone call with a CPA or tax expert. Bring your questions and documents, and get
        answers for your own situation. If you need a return filed, we can do that too.
      </p>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {TOPICS.map((t) => (
          <div key={t.title} className={`${CARD} p-6`}>
            <h3 className="text-[18px] font-extrabold">{t.title}</h3>
            <p className="mt-2 text-[15px] font-medium text-[#1d2826]">{t.body}</p>
            <a href={t.href} className="mt-4 inline-flex text-[14px] font-extrabold text-[#07695c] hover:underline">
              {t.link}
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
