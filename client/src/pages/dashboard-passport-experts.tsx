import { CARD, ExpertListPage } from "@/components/consult/expert-list";

const TOPICS = [
  {
    title: "Renewing an Indian passport from the US",
    body: "Which form applies, what VFS Global asks for, photo rules and how long each step takes.",
    href: "/tools/indian-passport-forms",
    link: "Free Indian passport forms",
  },
  {
    title: "Lost, damaged or changed details",
    body: "A lost or damaged passport, a new name or address, and the police report and affidavits that go with it.",
    href: "/blog",
    link: "Passport guides on the blog",
  },
];

export default function DashboardPassportExpertsPage() {
  return (
    <ExpertListPage
      type="passport"
      title="Get help with your Indian passport"
      line="Book a call with a passport expert in the US. Pick a time, no account needed."
    >
      <section aria-labelledby="passport-guide-heading">
        <h2 id="passport-guide-heading" className="font-display text-[28px] font-bold leading-tight md:text-[34px]">
          What a passport expert helps with
        </h2>
        <p className="mt-3 max-w-3xl font-medium text-[#1d2826]">
          Go through your forms and documents together on a one-on-one call, before you send them. You can also fill the
          forms yourself for free, or see our <a href="/nris" className="font-extrabold text-[#07695c] underline">NRI tax filing</a> service.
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
    </ExpertListPage>
  );
}
