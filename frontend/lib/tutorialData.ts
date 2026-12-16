// lib/tutorialData.ts

export type Subject = {
  name: string;
  marks?: number;
  topics: string[];
};

export type Package = {
  id: string;
  name: string;
  price: number;
  duration: string;
  popular?: boolean;
  features: string[];
};

export type Category = {
  slug: string;
  group: "academic" | "job" | "skill";
  name: string;
  nameBn: string;
  icon: string;
  description: string;
  basePrice: number;
  isUpcoming?: boolean;
  subjects: Subject[];
};

export const categories: Category[] = [
  // ───────────── ACADEMIC (6 cards) ─────────────
  {
    slug: "class-9-10",
    group: "academic",
    name: "Class 9-10 (SSC)",
    nameBn: "নবম-দশম শ্রেণি",
    icon: "📘",
    description: "Subject-wise video classes and full syllabus for SSC.",
    basePrice: 1500,
    subjects: [
      { name: "Bangla 1st Paper", topics: ["Prose", "Poetry", "Comprehension", "Creative writing"] },
      { name: "Bangla 2nd Paper", topics: ["Grammar", "Composition", "Paragraph", "Application and letter"] },
      { name: "English 1st Paper", topics: ["Reading comprehension", "Vocabulary", "Writing skills"] },
      { name: "English 2nd Paper", topics: ["Grammar", "Tense", "Transformation of sentences", "Composition"] },
      { name: "Mathematics", topics: ["Algebra", "Geometry", "Trigonometry", "Statistics", "Mensuration"] },
      { name: "Higher Mathematics", topics: ["Set and function", "Matrix", "Logarithm", "Coordinate geometry"] },
      { name: "Physics", topics: ["Motion", "Force", "Work, power and energy", "Light", "Electricity"] },
      { name: "Chemistry", topics: ["Matter", "Atomic structure", "Periodic table", "Chemical bonding", "Acids and bases"] },
      { name: "Biology", topics: ["Cell", "Nutrition", "Digestion", "Genetics", "Environment"] },
      { name: "ICT", topics: ["Information and communication", "Computer", "Internet", "Programming basics"] },
      { name: "Bangladesh & Global Studies", topics: ["History", "Geography", "Civics", "Economics"] },
    ],
  },
  {
    slug: "hsc-11-12",
    group: "academic",
    name: "HSC (Class 11-12)",
    nameBn: "একাদশ-দ্বাদশ শ্রেণি",
    icon: "🎓",
    description: "Subject-wise video classes and full syllabus for HSC.",
    basePrice: 2500,
    subjects: [
      { name: "Physics 1st Paper", topics: ["Physical world and measurement", "Vector", "Dynamics", "Newtonian mechanics", "Gravitation"] },
      { name: "Physics 2nd Paper", topics: ["Thermodynamics", "Static electricity", "Current electricity", "Modern physics"] },
      { name: "Chemistry 1st Paper", topics: ["Laboratory safety", "Qualitative chemistry", "Periodic table", "Chemical changes"] },
      { name: "Chemistry 2nd Paper", topics: ["Environmental chemistry", "Organic chemistry", "Quantitative chemistry", "Electrochemistry"] },
      { name: "Biology 1st Paper", topics: ["Cell and its structure", "Cell division", "Microorganisms", "Algae and fungi"] },
      { name: "Biology 2nd Paper", topics: ["Animal physiology", "Human physiology", "Genetics and evolution"] },
      { name: "Higher Math 1st Paper", topics: ["Matrix", "Vector", "Straight line", "Circle", "Trigonometry"] },
      { name: "Higher Math 2nd Paper", topics: ["Complex number", "Polynomial", "Conic section", "Calculus"] },
      { name: "ICT", topics: ["ICT and global village", "Number systems", "Web design and HTML", "Programming language", "Database"] },
      { name: "Bangla", topics: ["Prose", "Poetry", "Grammar", "Composition"] },
      { name: "English", topics: ["Reading", "Grammar", "Writing", "Vocabulary"] },
    ],
  },
  {
    slug: "english",
    group: "academic",
    name: "English (Basic to Advance)",
    nameBn: "ইংরেজি (বেসিক থেকে অ্যাডভান্স)",
    icon: "🔤",
    description: "Learn English step by step, from the basics to advanced level.",
    basePrice: 1800,
    subjects: [
      { name: "Basic English", topics: ["Alphabet and phonics", "Parts of speech", "Basic sentence structure", "Common vocabulary", "Simple tenses"] },
      { name: "Grammar", topics: ["Tense", "Voice", "Narration", "Article and preposition", "Transformation of sentences"] },
      { name: "Vocabulary", topics: ["Word roots", "Synonyms and antonyms", "Idioms and phrases", "Word power practice"] },
      { name: "Reading Skills", topics: ["Reading comprehension", "Skimming and scanning", "Passage analysis"] },
      { name: "Writing Skills", topics: ["Paragraph", "Email and letter", "Application", "Essay and composition"] },
      { name: "Spoken English", topics: ["Daily conversation", "Pronunciation", "Listening practice", "Public speaking"] },
      { name: "Advanced English", topics: ["Advanced grammar", "Translation", "Précis and summary", "Critical reading", "Academic and professional writing"] },
    ],
  },
  {
    slug: "admission",
    group: "academic",
    name: "Admission Preparation",
    nameBn: "ভর্তি প্রস্তুতি",
    icon: "🎯",
    description: "University and college admission test preparation with model tests.",
    basePrice: 2500,
    subjects: [
      { name: "Bangla", topics: ["Grammar", "Literature", "Writers and works", "Vocabulary"] },
      { name: "English", topics: ["Grammar", "Vocabulary", "Comprehension", "Sentence correction"] },
      { name: "Mathematics", topics: ["Algebra", "Geometry", "Trigonometry", "Calculus basics"] },
      { name: "Physics", topics: ["Mechanics", "Heat and thermodynamics", "Electricity", "Modern physics"] },
      { name: "Chemistry", topics: ["Atomic structure", "Chemical bonding", "Organic chemistry", "Quantitative chemistry"] },
      { name: "Biology", topics: ["Cell biology", "Human physiology", "Genetics", "Ecology"] },
      { name: "General Knowledge", topics: ["Bangladesh affairs", "International affairs", "Current affairs"] },
      { name: "Analytical Ability", topics: ["Logical reasoning", "Puzzles", "Series and patterns"] },
    ],
  },
  {
    slug: "nursing",
    group: "academic",
    name: "Nursing Preparation",
    nameBn: "নার্সিং প্রস্তুতি",
    icon: "🩺",
    description: "Nursing admission and recruitment preparation with core nursing subjects.",
    basePrice: 2200,
    subjects: [
      { name: "Biology", topics: ["Cell", "Human physiology", "Genetics", "Microorganisms"] },
      { name: "Chemistry", topics: ["Atomic structure", "Acids and bases", "Organic chemistry basics"] },
      { name: "Physics", topics: ["Motion", "Heat", "Light", "Electricity"] },
      { name: "English", topics: ["Grammar", "Vocabulary", "Comprehension"] },
      { name: "Bangla", topics: ["Grammar", "Literature", "Comprehension"] },
      { name: "General Knowledge", topics: ["Bangladesh affairs", "International affairs", "Health and current affairs"] },
      { name: "Fundamentals of Nursing", topics: ["Nursing basics", "Patient care", "Infection control", "Vital signs"] },
      { name: "Anatomy & Physiology", topics: ["Body systems", "Tissues and organs", "Functions of the human body"] },
      { name: "Community Health & Midwifery", topics: ["Public health", "Maternal and child health", "Nutrition", "First aid"] },
    ],
  },
  {
    slug: "primary",
    group: "academic",
    name: "Primary Teacher",
    nameBn: "প্রাথমিক শিক্ষক নিয়োগ",
    icon: "🍎",
    description: "Primary school teacher recruitment exam preparation.",
    basePrice: 1500,
    subjects: [
      { name: "Bangla", topics: ["Grammar", "Literature", "Comprehension"] },
      { name: "English", topics: ["Grammar", "Vocabulary", "Translation"] },
      { name: "Mathematics", topics: ["Arithmetic", "Algebra", "Geometry"] },
      { name: "General Science", topics: ["Physics", "Chemistry", "Biology"] },
      { name: "Bangladesh & Global Studies", topics: ["History", "Geography", "Civics"] },
      { name: "Mental Ability", topics: ["Verbal reasoning", "Logical analysis"] },
    ],
  },
  // Alias for Navbar link /tutorials/primary-teacher
  {
    slug: "primary-teacher",
    group: "academic",
    name: "Primary Teacher",
    nameBn: "প্রাথমিক শিক্ষক নিয়োগ",
    icon: "🍎",
    description: "Primary school teacher recruitment exam preparation.",
    basePrice: 1500,
    subjects: [
      { name: "Bangla", topics: ["Grammar", "Literature", "Comprehension"] },
      { name: "English", topics: ["Grammar", "Vocabulary", "Translation"] },
      { name: "Mathematics", topics: ["Arithmetic", "Algebra", "Geometry"] },
      { name: "General Science", topics: ["Physics", "Chemistry", "Biology"] },
      { name: "Bangladesh & Global Studies", topics: ["History", "Geography", "Civics"] },
      { name: "Mental Ability", topics: ["Verbal reasoning", "Logical analysis"] },
    ],
  },

  // ───────────── JOB PREPARATION ─────────────
  {
    slug: "bcs",
    group: "job",
    name: "BCS Preparation",
    nameBn: "বিসিএস প্রস্তুতি",
    icon: "🏛",
    description: "Complete BCS preliminary syllabus with video classes and model tests.",
    basePrice: 3000,
    subjects: [
      { name: "Bangla Language & Literature", marks: 35, topics: ["Grammar", "Literature", "Writers and works", "Vocabulary"] },
      { name: "English Language & Literature", marks: 35, topics: ["Grammar", "Vocabulary", "Literature", "Writers and works"] },
      { name: "Bangladesh Affairs", marks: 30, topics: ["History", "Liberation War", "Constitution", "Economy", "Culture"] },
      { name: "International Affairs", marks: 20, topics: ["Organizations", "Current affairs", "World geography", "Treaties"] },
      { name: "Geography, Environment & Disaster Management", marks: 10, topics: ["Geography of Bangladesh", "Climate change", "Disaster management"] },
      { name: "General Science", marks: 15, topics: ["Physics", "Chemistry", "Biology", "Daily life science"] },
      { name: "Computer & Information Technology", marks: 15, topics: ["Computer basics", "Internet", "Networking", "Digital Bangladesh"] },
      { name: "Mathematical Reasoning", marks: 15, topics: ["Arithmetic", "Algebra", "Geometry", "Percentage, ratio and profit"] },
      { name: "Mental Ability", marks: 15, topics: ["Verbal reasoning", "Non-verbal reasoning", "Logical analysis"] },
      { name: "Ethics, Values & Good Governance", marks: 10, topics: ["Ethics and values", "Good governance", "Public administration"] },
    ],
  },
  {
    slug: "bank-job",
    group: "job",
    name: "Bank Job",
    nameBn: "ব্যাংক জব প্রস্তুতি",
    icon: "🏦",
    description: "Written and MCQ preparation for bank recruitment exams.",
    basePrice: 2000,
    subjects: [
      { name: "Bangla", topics: ["Grammar", "Comprehension", "Vocabulary"] },
      { name: "English", topics: ["Grammar", "Vocabulary", "Comprehension", "Sentence correction"] },
      { name: "Mathematics", topics: ["Arithmetic", "Percentage", "Profit and loss", "Time and work", "Data interpretation"] },
      { name: "General Knowledge", topics: ["Bangladesh affairs", "International affairs", "Banking and economy", "Current affairs"] },
      { name: "Computer & ICT", topics: ["Computer basics", "Networking", "Internet", "MS Office"] },
      { name: "Analytical Ability", topics: ["Logical reasoning", "Puzzles", "Series and patterns"] },
    ],
  },
  {
    slug: "niyogon",
    group: "job",
    name: "Niyogon (Govt Recruitment)",
    nameBn: "নিয়োগ পরীক্ষা প্রস্তুতি",
    icon: "📝",
    description: "General preparation for government and non-cadre recruitment exams.",
    basePrice: 1800,
    subjects: [
      { name: "Bangla", topics: ["Grammar", "Literature", "Comprehension"] },
      { name: "English", topics: ["Grammar", "Vocabulary", "Translation"] },
      { name: "Mathematics", topics: ["Arithmetic", "Algebra", "Geometry"] },
      { name: "General Knowledge", topics: ["Bangladesh affairs", "International affairs", "Current affairs"] },
      { name: "General Science", topics: ["Physics", "Chemistry", "Biology"] },
      { name: "ICT", topics: ["Computer basics", "Internet", "Digital services"] },
    ],
  },
  {
    slug: "all-job",
    group: "job",
    name: "All Job Preparation",
    nameBn: "সকল চাকরির প্রস্তুতি",
    icon: "💼",
    description: "One complete course covering every major government and private job exam.",
    basePrice: 3500,
    subjects: [
      { name: "Bangla", topics: ["Grammar", "Literature", "Vocabulary", "Comprehension"] },
      { name: "English", topics: ["Grammar", "Vocabulary", "Translation", "Comprehension"] },
      { name: "Mathematics", topics: ["Arithmetic", "Algebra", "Geometry", "Data interpretation"] },
      { name: "Bangladesh Affairs", topics: ["History", "Liberation War", "Constitution", "Economy", "Culture"] },
      { name: "International Affairs", topics: ["Organizations", "World geography", "Treaties", "Current affairs"] },
      { name: "General Science", topics: ["Physics", "Chemistry", "Biology", "Daily life science"] },
      { name: "Computer & ICT", topics: ["Computer basics", "Internet", "Networking", "MS Office"] },
      { name: "Mental Ability & Analytical Reasoning", topics: ["Verbal reasoning", "Non-verbal reasoning", "Puzzles", "Logical analysis"] },
      { name: "Ethics & Good Governance", topics: ["Ethics and values", "Good governance", "Public administration"] },
    ],
  },
  // Alias for Navbar link /tutorials/all-job-prep
  {
    slug: "all-job-prep",
    group: "job",
    name: "All Job Preparation",
    nameBn: "সকল চাকরির প্রস্তুতি",
    icon: "💼",
    description: "One complete course covering every major government and private job exam.",
    basePrice: 3500,
    subjects: [
      { name: "Bangla", topics: ["Grammar", "Literature", "Vocabulary", "Comprehension"] },
      { name: "English", topics: ["Grammar", "Vocabulary", "Translation", "Comprehension"] },
      { name: "Mathematics", topics: ["Arithmetic", "Algebra", "Geometry", "Data interpretation"] },
      { name: "Bangladesh Affairs", topics: ["History", "Liberation War", "Constitution", "Economy", "Culture"] },
      { name: "International Affairs", topics: ["Organizations", "World geography", "Treaties", "Current affairs"] },
      { name: "General Science", topics: ["Physics", "Chemistry", "Biology", "Daily life science"] },
      { name: "Computer & ICT", topics: ["Computer basics", "Internet", "Networking", "MS Office"] },
      { name: "Mental Ability & Analytical Reasoning", topics: ["Verbal reasoning", "Non-verbal reasoning", "Puzzles", "Logical analysis"] },
      { name: "Ethics & Good Governance", topics: ["Ethics and values", "Good governance", "Public administration"] },
    ],
  },

  // ───────────── SKILL / NEW (3 cards) ─────────────
  {
    slug: "marine-engineering",
    group: "skill",
    name: "Marine Engineering",
    nameBn: "মেরিন ইঞ্জিনিয়ারিং",
    icon: "🚢",
    description: "Marine engineering basics, ship engine, navigation and marine exam preparation.",
    basePrice: 2500,
    isUpcoming: true,
    subjects: [
      { name: "Marine Engineering Basics", topics: ["What is Marine Engineering?", "Ship Types - Cargo, Tanker, Container", "Life at Sea - Salary, Rank, Career"] },
      { name: "Ship Engine & Machinery", topics: ["Main Engine - Diesel Engine", "Auxiliary Engine & Generator", "Boiler, Pump, Compressor"] },
      { name: "Navigation & Deck", topics: ["Navigation Basics", "GPS, Radar, Compass", "Safety - Life Boat, Fire Fighting"] },
      { name: "Marine Exam Preparation", topics: ["Physics + Math for Marine", "English for Marine", "Medical + Viva + Model Test"] },
      { name: "Job & Career at Sea", topics: ["Cadet to Captain / Chief Engineer", "How to Join Shipping Company", "Documents - CDC, Passport, Medical"] },
    ],
  },
  {
    slug: "ai-software-development",
    group: "skill",
    name: "AI & Software Development",
    nameBn: "এআই ও সফটওয়্যার ডেভেলপমেন্ট",
    icon: "🤖",
    description: "Web development, AI agent, machine learning, cyber security and AI in business.",
    basePrice: 3500,
    isUpcoming: true,
    subjects: [
      { name: "Web Development - Frontend", topics: ["HTML, CSS, JavaScript Basics", "React + Next.js - Real Project", "Tailwind + Responsive Design", "Make Portfolio + Landing Page"] },
      { name: "Web Development - Backend", topics: ["Node.js + 【entity-Express¦canonical_name=Express】 API", "Database - 【entity-MongoDB¦canonical_name=MongoDB】 / MySQL / 【entity-Prisma¦canonical_name=Prisma】", "Auth - Login, JWT, Role", "Deploy - Vercel + VPS + Domain"] },
      { name: "AI Using - Advanced Tricks", topics: ["How to Prompt AI Like Pro", "Save Money - Free AI Tools List", "AI for Coding - Faster Development", "AI for Content, Design, Video"] },
      { name: "AI in Loop in Software", topics: ["What is AI Loop? Input -> AI -> Action", "Auto Reply, Auto Summary, Auto Report", "AI in Exam System, Shop, School Software", "Cost Control - Token Saving Tricks"] },
      { name: "Machine Learning Basics", topics: ["What is ML? Data + Model", "Python for ML", "Make Prediction Model - Price, Result", "Use Ready AI API - No Big Server"] },
      { name: "AI Agent Building", topics: ["What is AI Agent?", "Build Chatbot Agent - Shop, School, Business", "Agent with Tools - WhatsApp, SMS, Database", "Sell AI Agent to Business - Pricing"] },
      { name: "AI in Any Business Software", topics: ["Shop - AI Stock, Sales Report", "School - AI Result, SMS, Attendance", "Hospital / Coaching - AI Assistant", "Client Project - How to Charge"] },
      { name: "Cyber Security Basics", topics: ["Hackers Attack - How They Do?", "Secure Login, Password, JWT", "Protect Website - HTTPS, Backup", "Ethical Hacking Basics - Safe Way"] },
      { name: "Freelancing + Job", topics: ["Make 3 Real Projects", "【entity-Fiverr¦canonical_name=Fiverr】 / 【entity-Upwork¦canonical_name=Upwork】 Profile", "How to Get First Client in BD", "Interview + CV"] },
    ],
  },
  {
    slug: "other-general",
    group: "skill",
    name: "Other / General",
    nameBn: "অন্যান্য / জেনারেল",
    icon: "📦",
    description: "Graphics design, digital marketing, affiliate marketing, video editing and more.",
    basePrice: 2000,
    isUpcoming: true,
    subjects: [
      { name: "Graphics Design", topics: ["【entity-Canva¦canonical_name=Canva】 + 【entity-Photoshop¦canonical_name=Photoshop】 Basics", "Logo, Banner, Thumbnail Design", "【entity-Facebook¦canonical_name=Facebook】 Post + YouTube Thumbnail", "Sell Design - 【entity-Fiverr¦canonical_name=Fiverr】"] },
      { name: "Digital Marketing", topics: ["【entity-Facebook¦canonical_name=Facebook】 Ads - Boost Like Pro", "SEO - Google 1st Page", "YouTube Growth", "Content + Reels Strategy"] },
      { name: "Affiliate Marketing", topics: ["What is Affiliate?", "【entity-Daraz¦canonical_name=Daraz】 / 【entity-Amazon¦canonical_name=Amazon】 Affiliate", "Make Review Video + Link", "Earn Without Product"] },
      { name: "Video Editing", topics: ["【entity-CapCut¦canonical_name=CapCut】 + Premiere Basics", "Reels Editing - Trending Style", "Subtitle + Thumbnail", "Sell Editing Service"] },
      { name: "Spoken English + Freelancing", topics: ["Daily English Speaking", "Interview English", "【entity-Fiverr¦canonical_name=Fiverr】 + 【entity-Upwork¦canonical_name=Upwork】 Start", "Client Communication"] },
    ],
  },
];

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}

export function getPackages(category: Category): Package[] {
  const base = category.basePrice;
  return [
    { id: "basic", name: "Basic", price: base, duration: "3 months", features: ["Recorded video classes", "Syllabus-wise lecture sheets", "Email support"] },
    { id: "standard", name: "Standard", price: base * 2, duration: "6 months", popular: true, features: ["Everything in Basic", "Weekly model tests on the exam system", "Result analytics", "Live doubt-solving session"] },
    { id: "premium", name: "Premium", price: base * 3, duration: "12 months", features: ["Everything in Standard", "Unlimited model tests", "One-to-one mentor support", "Printed notes and certificate"] },
  ];
}