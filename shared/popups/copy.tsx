// The words and the picture of each sign-up pop-up. Every one asks for the same
// thing, a free account, in the terms of the page it opens on. The 20% offer is
// never mentioned here: it exists only in the exit pop-up (dialog.tsx).
//
// Facts come from the page itself. Copy rules: no em-dash, "Lesser Tax" in full.

import type { ReactNode } from "react";
import type { SignupAnswers } from "../popup-answers";
import type { PopupLeadId } from "../popup-leads";
import type { CopyId } from "./pages";

export interface PopupChoice {
  label: string;
  /** Sent with the lead. Only values the portal knows (shared/popup-leads.ts); leave out for the rest. */
  lead?: string;
  answers?: SignupAnswers;
  /** Opens the passport service after sign-up. */
  passport?: boolean;
}

export interface PopupCopy {
  title: string;
  intro: string;
  art: ReactNode;
  /** The lead's `popup`, one of the ids the portal accepts. The page path is always sent too. */
  lead: { popup: PopupLeadId; choice?: string };
  ask?: { label: string; options: PopupChoice[] };
  answers?: SignupAnswers;
  passport?: boolean;
  fine?: string;
}

const IMG = "/images/home-v2";
const Tick = () => <img src={`${IMG}/check-circle-green.svg`} alt="" width={18} height={18} />;

function Doc({ title, big, rows }: { title: string; big?: string; rows: [string, string?][] }) {
  return (
    <div className={`ltp-doc${big ? " ltp-doc-big" : ""}`}>
      <b>{title}</b>
      {big && <strong>{big}</strong>}
      {rows.map(([a, b]) => (
        <div key={a} className="ltp-row">
          <Tick />
          {a}
          {b && <span>{b}</span>}
        </div>
      ))}
    </div>
  );
}

function Fan({ cards }: { cards: [string, string][] }) {
  return (
    <div className="ltp-fan">
      {cards.map(([a, b]) => (
        <div key={a}>
          <b>{a}</b>
          {b}
        </div>
      ))}
    </div>
  );
}

function Talk({ lines }: { lines: string[] }) {
  return (
    <div className="ltp-talk">
      {lines.map((t) => (
        <span key={t}>{t}</span>
      ))}
    </div>
  );
}

const US = { taxCountries: ["US"], needHelp: ["tax_filing"] };
const general = { popup: "home" } as const;

const pay = (stock: string) => (
  <Doc title="Your pay, one return" rows={[["Salary", "W-2"], [stock, "taxed at vest"], ["Stock sales", "1099-B"], ["Bonus"]]} />
);
const indiaForms = (
  <Doc title="Money in India" rows={[["FBAR", "bank accounts"], ["Form 8938", "FATCA"], ["Form 8621", "mutual funds"], ["Form 1116", "tax paid in India"]]} />
);
const passportArt = <Doc title="Your renewal" rows={[["Guided application"], ["Document checklist"], ["Live tracking"]]} />;

const employer = (name: string, slug: string, stock = "RSUs and ESPP", row = "RSUs"): PopupCopy => ({
  title: `Get your ${name} pay taxed right`,
  intro: `Salary, ${stock}, and stock sales, handled together by a CPA who plans for your next vest.`,
  art: pay(row),
  lead: { popup: "offers", choice: slug },
  answers: { profileDetails: ["employee_w2"] },
});

const PASSPORT: Omit<PopupCopy, "intro"> = {
  title: "Let us handle the whole renewal",
  art: passportArt,
  lead: general,
  answers: { needHelp: ["passport_renewal"] },
  passport: true,
};

export const COPY: Record<CopyId, PopupCopy> = {
  home: {
    title: "Your taxes, handled from start to finish",
    intro: "Create a free account and talk to a CPA who knows both U.S. and Indian tax rules.",
    art: <Doc title="Your 2026 taxes" rows={[["Connect your finances"], ["CPA finds the savings"], ["Reviewed and filed"]]} />,
    lead: general,
  },
  nris: {
    title: "Money in India? Get your U.S. return right",
    intro: "A CPA checks which forms you need and files them with your return.",
    art: indiaForms,
    lead: { popup: "nris" },
    ask: {
      label: "What do you have in India?",
      options: [
        { label: "Bank accounts", answers: { ...US, profileDetails: ["foreign_accounts"] } },
        { label: "Mutual funds", answers: { ...US, profileDetails: ["foreign_accounts"] } },
        { label: "Rent", answers: { taxCountries: ["US"], needHelp: ["tax_filing", "foreign_income"] } },
      ],
    },
  },
  marketplace: {
    title: "Passport and India taxes, sorted from the U.S.",
    intro: "One account for both. Pick what you need first.",
    art: <Fan cards={[["Passport", "Renewal and re-issue"], ["India return", "Income tax filing"], ["U.S. return", "FBAR and FATCA too"]]} />,
    lead: { popup: "marketplace" },
    ask: {
      label: "Start with",
      options: [
        { label: "Passport", answers: { needHelp: ["passport_renewal"] }, passport: true },
        { label: "India taxes", lead: "India tax filing", answers: { taxCountries: ["IN"], needHelp: ["india_tax_filing"] } },
        { label: "U.S. taxes", lead: "US tax filing", answers: US },
      ],
    },
  },
  experts: {
    title: "Keep your CPA one message away",
    intro: "With a free account you message your CPA, share documents and track your return in one place.",
    art: <Talk lines={["Do I report my NRO interest?", "When should I sell my RSUs?", "Let me check your case"]} />,
    lead: general,
    fine: "You can still book a call without an account.",
  },
  nextdoor: employer("Nextdoor", "nextdoor"),
  google: employer("Google", "google"),
  broadcom: employer("Broadcom", "broadcom"),
  coupa: employer("Coupa", "coupa"),
  infosys: employer("Infosys", "infosys", "RSUs and ESOPs", "RSUs, ESOPs"),
  riverislands: {
    title: "In River Islands, with money in India?",
    intro: "Indian accounts, mutual funds and rent need extra U.S. forms. Have our CPAs check yours.",
    art: indiaForms,
    lead: { popup: "offers", choice: "riverisland" },
    answers: { ...US, profileDetails: ["foreign_accounts"] },
  },
  tools: {
    title: "Got a number? Ask a CPA what it means",
    intro: "The tools stay free. So does your account.",
    art: <Fan cards={[["Tax estimator", "Refund or amount owed"], ["RSU calculator", "Tax at vest and sale"], ["401(k)", "Roth or traditional"]]} />,
    lead: general,
  },
  estimator: {
    title: "Want a CPA to check your estimate?",
    intro: "Create a free account and a CPA works from your real documents.",
    art: <Doc title="Your 2026 estimate" rows={[["Federal tax", "check"], ["State tax", "check"], ["Refund or owed", "confirm"]]} />,
    lead: general,
    answers: US,
  },
  rsu: {
    title: "22% withheld. Is it enough?",
    intro: "If your tax rate is higher, you may owe the rest in April. A CPA can check your vests now.",
    art: (
      <div className="ltp-doc ltp-bars">
        <b>Example: 35% tax rate</b>
        <div><span>Withheld at vest</span><span>22%</span></div>
        <i style={{ width: "63%" }} />
        <div><span>Your real rate</span><span>35%</span></div>
        <i className="ltp-gap" />
      </div>
    ),
    lead: general,
    answers: { needHelp: ["tax_planning"], profileDetails: ["have_rsus"] },
  },
  k401: {
    title: "Ask before you move your 401(k)",
    intro: "Roth or traditional, staying or moving back to India: talk it through with a CPA first.",
    art: <Doc title="2026 employee limit" big="$24,500" rows={[["Roth or traditional"], ["Moving back to India"]]} />,
    lead: general,
    answers: { needHelp: ["tax_planning"] },
  },
  ticker: {
    title: "Selling stock this year?",
    intro: "Ask a CPA how the sale fits the rest of your return before you sell.",
    art: <Doc title="When you sell" rows={[["Within a year", "taxed as income"], ["After a year", "long-term rate"]]} />,
    lead: general,
    answers: { needHelp: ["tax_planning"], profileDetails: ["have_stocks"] },
  },
  glossary: {
    title: "Now you know the terms. We file them.",
    intro: "RSU, FBAR, PFIC: our CPAs work with these every day.",
    art: <Fan cards={[["RSU", "Shares given as pay"], ["FBAR", "Report of foreign accounts"], ["PFIC", "Indian mutual funds, usually"]]} />,
    lead: general,
  },
  passport: { ...PASSPORT, intro: "Guided application, document checklist and live tracking. Most users finish in about 10 minutes." },
  "blog-passport": { ...PASSPORT, intro: "Guided application, document checklist and live tracking." },
  "blog-rsu": {
    title: "Got RSUs? Let a CPA do the math",
    intro: "RSUs, ESPP and options, planned before your next vest and filed with your return.",
    art: pay("RSUs"),
    lead: general,
    answers: { needHelp: ["tax_planning"], profileDetails: ["have_rsus"] },
  },
  "blog-accounts": {
    title: "Indian accounts? We handle FBAR and FATCA",
    intro: "A CPA checks what you need to report and files it.",
    art: indiaForms,
    lead: general,
    answers: { ...US, profileDetails: ["foreign_accounts"] },
  },
  "blog-back": {
    title: "Moving back to India? Plan the tax first",
    intro: "RNOR status, your 401(k) and your last U.S. return, planned with a CPA.",
    art: <Doc title="Before you fly" rows={[["RNOR status"], ["Your 401(k)"], ["Last U.S. return"]]} />,
    lead: general,
    answers: { needHelp: ["tax_planning"] },
  },
  "blog-itr": {
    title: "File your India return from the U.S.",
    intro: "Salary, capital gains, rent and deductions, step by step.",
    art: <Doc title="India tax return" rows={[["Capital gains"], ["House property"], ["Tax regime choice"]]} />,
    lead: general,
    answers: { taxCountries: ["IN"], needHelp: ["india_tax_filing"] },
  },
  blog: {
    title: "Have a CPA look at your own case",
    intro: "Create a free account and ask about your taxes, in the U.S. and India.",
    art: <Talk lines={["Does this apply to me?", "Send it over, I will check"]} />,
    lead: general,
  },
  webinars: {
    title: "Bring your own questions to a CPA",
    intro: "Create a free account and ask about your stock, your retirement plan or your next move.",
    art: <Talk lines={["How is my tender offer taxed?", "What about estate planning?", "Let me look at yours"]} />,
    lead: general,
  },
  newsletters: {
    title: "Read about taxes. Let us do yours.",
    intro: "Create a free account and get matched with a CPA.",
    art: <Doc title="This year" rows={[["Federal and state filing"], ["Year-round CPA"], ["One flat fee"]]} />,
    lead: general,
  },
};

/** The home page's plans (components/home/pricing-section.tsx) and their first-year price with 20% off. */
export const EXIT_PRICES: [plan: string, price: string, withOffer: string][] = [
  ["Essential", "$99", "$79.20"],
  ["Premium", "$399", "$319.20"],
  ["Private", "$999", "$799.20"],
];
