// Add-only conversion and SEO content for /webinar, /ebooks and /masterclass-membership
// (round 2, 30 Nov 2026). Facts come only from what these pages already say.
// Educational content only: no prices, figures, outcomes or other brand names.

export type FaqItem = { question: string; answer: string };
export type RelatedLink = { href: string; title: string; text: string };

export const EDUCATIONAL_DISCLAIMER =
  "Educational content only. Not legal, tax or financial advice. Consult a qualified professional for your situation.";

export const WEBINAR_RELATED_LINKS: RelatedLink[] = [
  { href: "/become-private", title: "Become Private", text: "Course pages for the Become Private pillar." },
  { href: "/operate-private", title: "Operate Private", text: "Course pages for the Operate Private pillar." },
  { href: "/financial-freedom", title: "Financial Freedom", text: "Course pages for the Financial Freedom pillar." },
  { href: "/masterclass-membership", title: "Masterclass Membership", text: "See what the membership includes." },
  { href: "/ebooks", title: "eBook Study Guides", text: "Study guides by PaulMichael Rowland." },
  { href: "/Blogs", title: "Blog", text: "Educational articles on trusts, private business and credit topics." },
];

export const EBOOKS_FAQ: FaqItem[] = [
  {
    question: "Are these eBooks free?",
    answer:
      "No. Each study guide shows its price on its card, and checkout happens on the Athena eBook store. If you want a free place to start, you can register for the free recorded webclass.",
  },
  {
    question: "Who wrote these study guides?",
    answer: "PaulMichael Rowland, founder of Creditor Academy.",
  },
  {
    question: "What topics do the study guides cover?",
    answer:
      "How credit systems are described and how to spot deceptive credit schemes, consumer topics around debt lawsuits, collection contacts, credit-report disputes and court papers, and child support enforcement and family court proceedings.",
  },
  {
    question: "How do I buy a book?",
    answer:
      "Click a book card on this page or the Browse All Books button. Both open the Athena eBook store, where you can view the book and complete the purchase.",
  },
  {
    question: "Is this legal or financial advice?",
    answer: EDUCATIONAL_DISCLAIMER,
  },
];

export const EBOOKS_RELATED_LINKS: RelatedLink[] = [
  { href: "/webinar", title: "Free Webclass", text: "Register for the free recorded webclass." },
  { href: "/masterclass-membership", title: "Masterclass Membership", text: "See what the membership includes." },
  { href: "/Blogs", title: "Blog", text: "Educational articles on trusts, private business and credit topics." },
  { href: "/contact-us", title: "Contact Us", text: "Questions about a book? Send our team a note." },
];

export const MEMBERSHIP_FAQ: FaqItem[] = [
  {
    question: "What is the Masterclass Membership?",
    answer:
      "An online education membership from Creditor Academy. As listed on this page, it includes live classes Monday to Friday, intro lessons across all premium courses, private community groups, a starter resource library and pay-as-you-go access to courses.",
  },
  {
    question: "Can I try a premium course before I pay for it?",
    answer:
      "Yes. The membership includes introductory access to the first module of premium courses, so you can review it before deciding on the full course.",
  },
  {
    question: "Can I cancel?",
    answer:
      "Yes. The pricing section on this page states that the membership can be cancelled anytime. The price charged is the price shown at checkout.",
  },
  {
    question: "I'm new. Where should I start?",
    answer:
      "You can start with the free recorded webclass, which introduces the three pillars: Become Private, Operate Private and Financial Freedom.",
  },
  {
    question: "Is this legal or financial advice?",
    answer: EDUCATIONAL_DISCLAIMER,
  },
];

export const MEMBERSHIP_RELATED_LINKS: RelatedLink[] = [
  { href: "/webinar", title: "Free Webclass", text: "Start with the free recorded webclass." },
  { href: "/become-private", title: "Become Private", text: "Course pages for the Become Private pillar." },
  { href: "/operate-private", title: "Operate Private", text: "Course pages for the Operate Private pillar." },
  { href: "/financial-freedom", title: "Financial Freedom", text: "Course pages for the Financial Freedom pillar." },
  { href: "/ebooks", title: "eBook Study Guides", text: "Study guides by PaulMichael Rowland." },
  { href: "/contact-us", title: "Contact Us", text: "Questions about membership? Send our team a note." },
];
