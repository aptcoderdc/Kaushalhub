import { facultyMembers, type FacultyMember } from "@/lib/faculty";

/** `icon` picks an audience icon; without it, audience cards use the default icon order. */
export type ProgramTopic = { title: string; description: string; icon?: "student" | "developer" | "venture" | "person" };
/** Course fees are shown with a star ("₹12,999*"); this note explains it under the fee. */
/** Junior Founders eligibility. Word joiners keep "9–12" from breaking across lines after the dash. */
const JFP_CLASSES = "Classes 9\u2060–\u206012";

export const GST_NOTE = "* Excluding GST.";

export type ProgramJourneyStep = {
  period: string;
  title: string;
  description: string;
  /** Week-by-week topics inside a phase, e.g. [["Week 1", "Thinking like a founder"]]. */
  weeks?: [week: string, topic: string][];
};

export type ProgramSection =
  | { kind: "learning"; title: string; columns: 2 | 3; items: ProgramTopic[] }
  | {
      kind: "journey";
      title: "Indicative Learning Journey";
      note: string;
      steps: ProgramJourneyStep[];
    }
  | { kind: "campus"; title: string; body: string }
  | { kind: "audience"; title: string; body?: string; groups?: ProgramTopic[] }
  | { kind: "structure"; title: string; items: ProgramTopic[] }
  | { kind: "outcomes"; title: string; items: string[] }
  | { kind: "venue"; title: string; body: string; details: string[] }
  | { kind: "videos"; title: string; sub?: string; items: ProgramVideo[] };

/** A video shown on a program page. width/height are the file's own pixel size, which sets its shape. */
export type ProgramVideo = {
  title: string;
  description: string;
  /** Paths under public/. */
  src: string;
  poster: string;
  width: number;
  height: number;
};

export type Program = {
  slug: string;
  /** Show the "Hear It From Our Participants" videos near the end of the page. */
  studentVoices?: boolean;
  path: string;
  title: string;
  description: string;
  metadata: { label: string; value: string }[];
  seoDescription: string;
  subtitle: string;
  pageDescription: string;
  details: { label: string; value: string }[];
  heroNotice: string;
  sections: ProgramSection[];
  /** Faculty shown in the "Meet Your Faculty" section; leave empty to hide it. */
  faculty: FacultyMember[];
  finalNotice: string;
  /** The course's own hero image; programs without one show the FITT, IIT Delhi campus (FITT.jpg). */
  heroImage?: { src: string; alt: string; width: number; height: number };
  /**
   * Phone-specific layout for this page: image straight after the heading, compact facts,
   * list-style audience and outcomes, and a timeline without the side rail. Tablet and
   * desktop are unaffected.
   */
  compactMobile?: boolean;
  /** One short line naming who the program is for, shown under its name in the Programs menu. */
  menuAudience: string;
  /** Shows the green "Enrolling now" badge on this program's cards. */
  enrolling?: boolean;
  /**
   * Adds an "Express Interest" popup form (course pages, program cards, phone bar). The value
   * picks the course-specific questions: "developer" (AI/tech) or "founder" (entrepreneurship).
   */
  interestForm?: "developer" | "founder";
  /** Short note shown in the closing section and the interest form, e.g. who to ask about fees. */
  feeNotice?: string;
};

/** Google listing for FITT, IIT Delhi; location facts that name the campus link here. */
export const FITT_LOCATION_URL = "https://share.google/4MY3lhvpnYKK2gmCK";
export const FITT_LOCATION_NAME = "FITT, IIT Delhi";

export const programs: Program[] = [
  {
    slug: "entrepreneurship-for-school-students",
    studentVoices: true,
    path: "/programs/entrepreneurship-for-school-students",
    title: "Junior Founders Program",
    menuAudience: "For aspiring entrepreneurs from schools",
    description:
      "An introduction to identifying problems, developing ideas and understanding how ventures are built.",
    metadata: [{ label: "Eligibility", value: JFP_CLASSES }],
    seoDescription:
      "An introductory entrepreneurship program for students in Classes 9–12, with practical learning about problems, ideas and ventures.",
    subtitle:
      "Learn to identify problems, develop ideas and explore how ventures are built.",
    pageDescription:
      `An introductory entrepreneurship program designed for students in ${JFP_CLASSES} who want to understand how ideas become practical solutions.`,
    details: [
      { label: "Duration", value: "4 weeks" },
      { label: "Program fee", value: "₹12,999*" },
      { label: "Eligibility", value: JFP_CLASSES },
      { label: "Format", value: "Online learning with campus immersion at FITT, IIT Delhi" },
      { label: "Campus immersion", value: "FITT, IIT Delhi" },
    ],
    heroNotice: "Explore the program structure and learning experience.",
    sections: [
      {
        kind: "learning",
        title: "What You’ll Learn",
        columns: 2,
        items: [
          {
            title: "Spot Real-World Problems",
            description:
              "Recognise problems in everyday life, communities, familiar industries and the environments around you.",
          },
          {
            title: "Develop and Evaluate Ideas",
            description:
              "Turn a problem into a potential solution and learn to compare different approaches.",
          },
          {
            title: "Understand Customers",
            description:
              "Identify who experiences a problem and learn how asking useful questions can improve an idea.",
          },
          {
            title: "Explore How Ventures Work",
            description:
              "Understand the basics of customers, value creation, costs, revenue and business models.",
          },
        ],
      },
      {
        kind: "journey",
        title: "Indicative Learning Journey",
        note: "This is an indicative progression, not a final approved curriculum.",
        steps: [
          {
            period: "Week 1",
            title: "Problems and Opportunities",
            description: "Identify a meaningful problem worth exploring.",
          },
          {
            period: "Week 2",
            title: "Ideas and Solutions",
            description: "Develop and evaluate potential solutions.",
          },
          {
            period: "Week 3",
            title: "Customers and Business Basics",
            description:
              "Understand users, value and introductory business models.",
          },
          {
            period: "Week 4",
            title: "Presenting an Idea",
            description:
              "Present a venture concept and explain its potential.",
          },
        ],
      },
      {
        kind: "campus",
        title: "Experience Learning at FITT, IIT Delhi",
        body:
          "The program includes a campus immersion at FITT, IIT Delhi, connecting the learning experience with an in-person campus environment.",
      },
      {
        kind: "audience",
        title: "Who Is This Program For?",
        body:
          `This program is intended for students in ${JFP_CLASSES} interested in entrepreneurship, problem-solving, innovation and understanding how businesses are created.`,
      },
    ],
    faculty: facultyMembers,
    finalNotice:
      "To ask about dates, registration or anything else about this program, get in touch with the Kaushal Hub team.",
  },
  {
    slug: "entrepreneurship-for-undergraduates",
    studentVoices: true,
    path: "/programs/entrepreneurship-for-undergraduates",
    title: "Young Founders Program",
    enrolling: true,
    interestForm: "founder",
    menuAudience: "For aspiring entrepreneurs from colleges",
    description:
      "A practical introduction to identifying opportunities, testing ideas and exploring the process of building a venture.",
    metadata: [{ label: "Eligibility", value: "Undergraduate students" }],
    seoDescription:
      "A 12-week entrepreneurship program for undergraduate students interested in testing ideas and exploring venture building.",
    subtitle: "Turn promising ideas into opportunities worth testing.",
    pageDescription:
      "A practical introduction to identifying opportunities, testing ideas and exploring the process of building a venture.",
    details: [
      { label: "Duration", value: "12 weeks" },
      { label: "Program fee", value: "₹34,999*" },
      { label: "Eligibility", value: "Undergraduate students" },
      { label: "Format", value: "Online learning with campus immersion at FITT, IIT Delhi" },
      { label: "Campus immersion", value: "FITT, IIT Delhi" },
      { label: "Certificate", value: "Joint certificate from FITT, IIT Delhi & Kaushal Hub" },
    ],
    heroNotice: "Discover what you will learn in this program.",
    sections: [
      {
        kind: "learning",
        title: "What You’ll Learn",
        columns: 3,
        items: [
          {
            title: "Opportunity Discovery",
            description:
              "Identify problems and unmet needs that could support a venture.",
          },
          {
            title: "Customer Discovery and Validation",
            description:
              "Understand potential customers, existing alternatives and ways to test assumptions.",
          },
          {
            title: "Prototyping and MVPs",
            description:
              "Explore practical ways to represent, demonstrate and test an early solution.",
          },
          {
            title: "Business Models and Pricing",
            description:
              "Understand how a venture creates value, reaches customers and generates revenue.",
          },
          {
            title: "Go-to-Market Fundamentals",
            description:
              "Learn the basics of positioning, customer acquisition and early sales.",
          },
          {
            title: "Pitching Your Venture",
            description:
              "Communicate a problem, solution, target market and business opportunity clearly.",
          },
        ],
      },
      {
        kind: "journey",
        title: "Indicative Learning Journey",
        note:
          "This is a preliminary structure and should not be treated as a final or approved curriculum.",
        steps: [
          {
            period: "Weeks 1–3",
            title: "Discover the Problem",
            description: "Find a real problem worth solving and learn how to study it.",
            weeks: [
              ["Week 1", "Thinking like a founder and spotting opportunities"],
              ["Week 2", "Defining the problem and researching the market"],
              ["Week 3", "Planning and running customer interviews"],
            ],
          },
          {
            period: "Weeks 4–6",
            title: "Validate the Solution",
            description: "Turn customer evidence into a solution people want.",
            weeks: [
              ["Week 4", "Making sense of customer insights"],
              ["Week 5", "Shaping the solution and value proposition"],
              ["Week 6", "Building a prototype or MVP to test"],
            ],
          },
          {
            period: "Weeks 7–9",
            title: "Build the Business",
            description: "Work out how the venture creates, delivers and captures value.",
            weeks: [
              ["Week 7", "Designing the business model"],
              ["Week 8", "Pricing and basic unit economics"],
              ["Week 9", "Go-to-market and first customers"],
            ],
          },
          {
            period: "Weeks 10–12",
            title: "Pitch the Venture",
            description: "Plan the next steps and present the venture with evidence.",
            weeks: [
              ["Week 10", "Funding routes, incubation and startup basics"],
              ["Week 11", "Building the pitch deck and story"],
              ["Week 12", "Final venture pitch"],
            ],
          },
        ],
      },
      {
        kind: "campus",
        title: "Take Your Learning to FITT, IIT Delhi",
        body:
          "The program includes a campus immersion at FITT, IIT Delhi, giving participants an in-person campus experience alongside their online learning.",
      },
      {
        kind: "audience",
        title: "Who Is This Program For?",
        body:
          "The program is intended for undergraduate students interested in entrepreneurship, innovation, startups, product development or exploring a venture while studying.",
      },
    ],
    faculty: facultyMembers,
    finalNotice:
      "To ask about dates, registration or anything else about this program, get in touch with the Kaushal Hub team.",
  },
  {
    slug: "generative-ai-in-action",
    path: "/programs/generative-ai-in-action",
    title: "Generative AI in Action with Microsoft Intelligent Tools",
    enrolling: true,
    interestForm: "developer",
    feeNotice: "For the program fee and dates, please contact your institution.",
    menuAudience: "For aspiring developers from colleges",
    description:
      "Learn from Microsoft experts to understand, build and responsibly use Generative AI with real-world tools.",
    metadata: [
      {
        label: "Eligibility",
        value: "People interested in practical Generative AI learning",
      },
      { label: "Format", value: "One-day, hands-on program" },
      { label: "Location", value: "FITT, IIT Delhi" },
    ],
    seoDescription:
      "A one-day, hands-on Generative AI program at FITT, IIT Delhi covering Microsoft tools, AI-assisted development and responsible AI use.",
    subtitle:
      "Understand, build and responsibly use Generative AI with real-world tools.",
    pageDescription:
      "A one-day, hands-on program at FITT, IIT Delhi designed to introduce participants to modern Generative AI systems, Microsoft’s AI ecosystem, AI-assisted development and responsible AI use.",
    details: [
      { label: "Duration", value: "1 day" },
      { label: "Location", value: "FITT, IIT Delhi" },
      { label: "Format", value: "In-person, hands-on" },
      {
        label: "Focus",
        value:
          "Generative AI, Microsoft AI tools, AI-assisted development and Responsible AI",
      },
      { label: "Certificate", value: "Joint certificate from Microsoft Elevate & FITT, IIT Delhi" },
    ],
    heroNotice: "Explore the learning journey, program format and key outcomes.",
    sections: [
      {
        kind: "audience",
        title: "Who Is This Program For?",
        groups: [
          {
            title: "Aspiring Developers from Colleges",
            icon: "developer",
            description:
              "Understand how AI tools can support software development, prototyping and the development lifecycle.",
          },
          {
            title: "Aspiring Entrepreneurs",
            icon: "venture",
            description:
              "Explore how Generative AI and AI-powered tools can support research, workflows, experimentation and business problem-solving.",
          },
        ],
      },
      {
        kind: "structure",
        title: "A Single Day, Structured Across Five Domains",
        items: [
          {
            title: "Generative AI Fundamentals",
            description:
              "Explore the architecture of large language models, context and retrieval, and the boundaries of current systems.",
          },
          {
            title: "The Microsoft AI Ecosystem",
            description:
              "An introduction to Copilot, Copilot Studio, Azure AI Foundry and Agent Builder, including their roles in different AI workflows.",
          },
          {
            title: "GitHub Copilot for Developers",
            description:
              "An introduction to how AI supports real software development.",
          },
          {
            title: "Azure AI Foundry",
            description:
              "Understand how AI models are selected, evaluated and deployed in practice.",
          },
          {
            title: "Responsible AI",
            description:
              "Explore Microsoft’s principles for safety, governance and accountable use.",
          },
        ],
      },
      {
        kind: "outcomes",
        title: "What Participants Can Expect to Learn",
        items: [
          "Develop a foundational understanding of Generative AI and its limitations.",
          "Become familiar with relevant Microsoft AI tools and their use cases.",
          "Understand how AI can support software development and prototyping.",
          "Learn the basic considerations involved in model selection, evaluation and deployment.",
          "Understand principles of responsible AI use, safety and governance.",
        ],
      },
      {
        kind: "venue",
        title: "One Day at FITT, IIT Delhi",
        body:
          "The program is an in-person, hands-on day at FITT, IIT Delhi.",
        details: [
          "One-day program",
          "In-person format",
          "FITT, IIT Delhi",
          "Intended for aspiring developers from colleges and aspiring entrepreneurs",
        ],
      },
      {
        kind: "videos",
        title: "Hear It From Participants",
        sub: "Moments from the day at FITT, IIT Delhi.",
        items: [
          {
            title: "Event Highlights",
            description: "The day at a glance.",
            src: "/videos/microsoft-ai/event-highlights.mp4",
            poster: "/videos/microsoft-ai/event-highlights-poster.jpg",
            width: 864,
            height: 1536,
          },
          {
            title: "Beyond the Event",
            description: "Real conversations, honest feedback.",
            src: "/videos/microsoft-ai/beyond-the-event.mp4",
            poster: "/videos/microsoft-ai/beyond-the-event-poster.jpg",
            width: 1536,
            height: 864,
          },
        ],
      },
    ],
    // The shared faculty list does not teach this course, so its page has no faculty section.
    faculty: [],
    heroImage: {
      // Web-sized JPEG of public/images/FITT_MS.png (the original is kept next to it).
      src: "/images/FITT_MS.jpg",
      alt: "FITT, IIT Delhi building with the FITT and Microsoft logos",
      width: 1400,
      height: 1046,
    },
    compactMobile: true,
    finalNotice:
      "To ask about dates, registration or anything else about this program, get in touch with the Kaushal Hub team.",
  },
];

export function findProgram(slug: string) {
  return programs.find((program) => program.slug === slug);
}
