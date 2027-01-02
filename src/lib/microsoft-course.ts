/**
 * Facts shared by the two pages of the Microsoft AI course: the public program page
 * (/programs/generative-ai-in-action/) and the unlisted direct link (/microsoft-ai-course/).
 * Change the fee, the day plan or the form choices here and both pages follow.
 */
export const COURSE_TITLE = "Generative AI in Action with Microsoft Intelligent Tools";
/** Apps Script form: "interest:generative-ai-in-action-direct". */
export const REGISTRATION_SLUG = "generative-ai-in-action-direct";
export const COURSE_FEE = "₹5,000";
/** The regular fee, shown crossed out beside COURSE_FEE. Set to "" to show one price only. */
export const COURSE_REGULAR_FEE = "₹7,500";
export const COURSE_FEE_NOTE = "including GST";
/**
 * The program brochure: a full link (e.g. Google Drive) or a file under public/, such as
 * "/brochures/microsoft-ai-course.pdf". While empty, "View Brochure" stays off the live site.
 */
export const COURSE_BROCHURE_URL: string = "";
export const SEATS_NOTE = "Seats are limited and allotted on a first-come, first-served basis.";

/** The course at a glance, in reading order: four short facts, then three longer ones. */
export const courseFacts: { label: string; value: string }[] = [
  { label: "Program fee", value: `${COURSE_FEE} ${COURSE_FEE_NOTE}` },
  { label: "Duration", value: "1 day, in person" },
  { label: "Timings", value: "Reporting 9:30 AM, till 5 PM" },
  { label: "Venue", value: "R&I Park, FITT, IIT Delhi" },
  { label: "Who it’s for", value: "Curious minds and problem-solvers from any field" },
  { label: "Certificate", value: "Joint certificate from Microsoft Elevate & FITT, IIT Delhi" },
  { label: "Included", value: "Morning tea, afternoon meal and evening snacks" },
];

export type AgendaItem = {
  title: string;
  detail: string;
  /** Shorter wording for the public page's timeline, where the steps sit side by side. */
  brief: { title?: string; detail: string };
  /** What is covered. Left out of the public page, which has its own section for these topics. */
  topics?: [name: string, covers: string][];
};

/** The order of the day. No clock times beyond the confirmed 9:30 AM reporting and 5 PM close. */
export const courseAgenda: AgendaItem[] = [
  {
    title: "Welcome and orientation",
    detail: "Reporting from 9:30 AM at R&I Park, with morning tea and an overview of the day.",
    brief: { detail: "Reporting, morning tea and an overview of the day." },
  },
  {
    title: "Learn with Microsoft",
    detail: "Expert-led sessions on Generative AI, the Microsoft AI ecosystem and responsible AI.",
    brief: { detail: "Expert-led sessions on Generative AI and responsible use." },
    topics: [
      ["Generative AI fundamentals", "how large language models work, context and retrieval, and their limits"],
      ["Microsoft AI ecosystem", "Copilot, Copilot Studio, Azure AI Foundry and Agent Builder"],
      ["Responsible AI", "safety, governance and accountable use"],
    ],
  },
  {
    title: "Hands-on labs",
    detail: "Work with the tools yourself in GitHub Copilot and Azure AI Foundry.",
    brief: { detail: "Try GitHub Copilot and Azure AI Foundry yourself." },
    topics: [
      ["GitHub Copilot", "AI support in real development work, with context and workspace awareness"],
      ["Azure AI Foundry", "choosing, evaluating and deploying AI models"],
    ],
  },
  {
    title: "Lunch break and networking",
    detail: "An afternoon meal and time to meet the other participants.",
    brief: { title: "Lunch and networking", detail: "A meal and time to meet the other participants." },
  },
  {
    title: "Entrepreneurship and opportunities in AI",
    detail: "Where AI is opening up new ventures, projects and career paths.",
    brief: { title: "Opportunities in AI", detail: "Entrepreneurship, new projects and career paths." },
  },
  {
    title: "FITT ecosystem visit",
    detail: "See the innovation ecosystem at the Foundation for Innovation and Technology Transfer, IIT Delhi.",
    brief: { detail: "See the innovation ecosystem at FITT, IIT Delhi." },
  },
  {
    title: "Questions and close",
    detail: "Time for your questions, with evening snacks. The day ends by 5 PM.",
    brief: { detail: "Time for your questions, with evening snacks." },
  },
];

export const programsOfStudy = [
  "B.Tech / B.E.",
  "M.Tech / M.E.",
  "BCA",
  "MCA",
  "B.Sc",
  "M.Sc",
  "B.Com",
  "M.Com",
  "BBA / BMS",
  "MBA / PGDM",
  "BA",
  "MA",
  "B.Des / M.Des",
  "B.Arch / M.Arch",
  "Law (LLB / LLM)",
  "Medical and health sciences",
  "Pharmacy (B.Pharm / M.Pharm)",
  "Education (B.Ed / M.Ed)",
  "Journalism and mass communication",
  "Hotel management",
  "Agriculture",
  "Diploma / Polytechnic",
  "PhD / Research",
  "Other",
];
export const yearsOfStudy = ["1st", "2nd", "3rd", "4th", "5th or above"];
export const referralSources = ["Partner organisation", "College coordinator or TPO", "Social media", "Friend", "Other"];
