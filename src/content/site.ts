// Edit site copy, programs, stats, etc. all in this file.
// Drives are stored in the database (table: public.drives) and managed via Cloud.
export const site = {
  name: "YUVKRITI",
  tagline: "Youth-run · 100% volunteer · est. 2025",
  location: "Gurugram, India",
  email: "hello@yuvkriti.org",
  instagram: "https://www.instagram.com/yuv.kriti/",
  marquee: [
    "ENGLISH WORKSHOPS","LIFE SKILLS","SAFETY DRIVES",
    "ART THERAPY","AI FOR TEENS","BOOK DONATIONS",
    "GURUGRAM","BANGALORE","CHHATTISGARH",
  ],
};

// =========================================================================
// UPI DONATIONS — fill this in once you have a UPI ID (looks like
// "name@upi", "name@ybl", "name@paytm", etc.) for the bank account that
// should receive donations. Until then, upiId stays empty and the Donate
// page will show a "payments aren't set up yet" message instead of a QR
// code, so nothing breaks.
// =========================================================================
export const upiConfig = {
  // The UPI ID (a.k.a. VPA — Virtual Payment Address) that receives money.
  upiId: "", // e.g. "yuvkriti@upi"
  // The name shown in the payer's UPI app during checkout.
  payeeName: "Yuvkriti",
};

export const programs = [
  { code: "P.1", colorClass: "c1", title: "🗣 Spoken English & storytelling",
    desc: "Reading, conversation and confidence — built through games and real talk, not grammar tests.",
    tag: "7-day workshop" },
  { code: "P.2", colorClass: "c2", title: "🤝 Communication & life skills",
    desc: "Soft-skills sessions for teens — including a full run-through of a classic book on winning people over.",
    tag: "w/ CIA partners" },
  { code: "P.3", colorClass: "c3", title: "🛡 Safety & mental health",
    desc: "Age-appropriate sessions on emotional wellbeing, personal hygiene, and safety awareness.",
    tag: "6-day intensive" },
  { code: "P.4", colorClass: "c4", title: "🎨 Art therapy & play",
    desc: "Drawing and free expression at children's homes — an emotional outlet, not a grade.",
    tag: "shelter visits" },
  { code: "P.5", colorClass: "c5", title: "💻 Digital & AI literacy",
    desc: "For older teens — moving past chatbot prompts into actually building with AI tools.",
    tag: "15+ · online" },
];

export const reportCard = [
  { subj: "Children reached across all drives", score: "1,000+ est.", grade: "A", gradeClass: "ga" },
  { subj: "Active cities running drives", score: "3", grade: "A", gradeClass: "ga" },
  { subj: "Partner NGOs collaborated with", score: "3+", grade: "B+", gradeClass: "gb" },
  { subj: "Volunteer team diversity across roles", score: "4 teams", grade: "B", gradeClass: "gb" },
  { subj: "Funding diversity beyond micro-donations", score: "growing", grade: "C+", gradeClass: "gc" },
];