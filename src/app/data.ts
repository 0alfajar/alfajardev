import type { ProjectDoodleName } from "./components/Doodles";
import plateLegal from "../imports/plates/legal-atlas.webp";
import plateLky from "../imports/plates/ask-lky.webp";
import plateDeit from "../imports/plates/deit-kd.webp";
import plateFocus from "../imports/plates/focus.webp";

export const LINKS = {
  email: "alfajardev@gmail.com",
  github: "https://github.com/0alfajar",
  linkedin: "https://www.linkedin.com/in/0alfajar/",
};

export const SKILL_GROUPS: { label: string; items: string[] }[] = [
  {
    label: "Machine learning & vision",
    items: ["PyTorch", "TensorFlow", "Keras", "Hugging Face", "OpenCV", "Vision Transformers", "RAG"],
  },
  { label: "Languages", items: ["Python", "TypeScript", "JavaScript"] },
  { label: "Web & backend", items: ["React", "Next.js", "FastAPI", "PostgreSQL", "Supabase"] },
  { label: "Tooling", items: ["Docker", "Git", "GitHub"] },
];

export type Stat = { value: string; label: string };

export type FeaturedProject = {
  title: string;
  /** Short handwritten line above the title: what kind of work this is */
  kind: string;
  description: string;
  /** 1600x1000 plate rendered from design/plates */
  plate: string;
  plateAlt: string;
  stats: Stat[];
  tags: string[];
  primary: { href: string; label: string };
  code?: string;
};

export type MoreProject = {
  title: string;
  icon: ProjectDoodleName;
  kind: string;
  description: string;
  metric?: string;
  link?: { href: string; label: string };
};

export const FEATURED: FeaturedProject[] = [
  {
    title: "Legal Atlas",
    kind: "retrieval & LLMs",
    description:
      "Question answering over Indonesian government regulations. Every answer cites the exact Pasal and ayat it came from, and retrieval quality is measured on a test set frozen before its first run.",
    plate: plateLegal,
    plateAlt:
      "Legal Atlas search result: the question about the maximum PKWT contract length, answered by PP 35/2021 Pasal 8 ayat (2), with handwritten notes pointing at the citation and the hybrid search score.",
    stats: [
      { value: "0.822", label: "MRR@5, held-out test" },
      { value: "0.750", label: "Hit@1" },
      { value: "81 ms", label: "median latency, CPU" },
    ],
    tags: ["Python", "multilingual-e5", "BM25", "Gemini", "Docling"],
    primary: { href: "https://huggingface.co/spaces/0alfajar/legal-atlas", label: "Try the demo" },
    code: "https://github.com/0alfajar/indonesian-legal-rag",
  },
  {
    title: "DeiT-Tiny with knowledge distillation",
    kind: "my undergraduate thesis",
    description:
      "A 5.5M-parameter vision transformer learns from a ConvNeXt-Base teacher to classify six eye conditions from fundus images, then gets tested on an external dataset (RFMiD) to check it generalizes.",
    plate: plateDeit,
    plateAlt:
      "Diagram of a ConvNeXt-Base teacher distilling into a DeiT-Tiny student, next to the student’s confusion matrix on the ODIR test set.",
    stats: [
      { value: "73.74%", label: "accuracy" },
      { value: "91.39%", label: "AUC-ROC" },
      { value: "16×", label: "smaller than the teacher" },
    ],
    tags: ["PyTorch", "timm", "Vision Transformers", "Medical imaging"],
    primary: { href: "https://github.com/0alfajar/deit-kd-fundus-classification", label: "Read the code" },
  },
  {
    title: "Ask Lee Kuan Yew",
    kind: "RAG with a persona",
    description:
      "A chatbot that answers in Lee Kuan Yew’s voice, grounded in his own speeches and interviews. Each answer cites the records it used, with the excerpt and a link to the original in the National Archives of Singapore.",
    plate: plateLky,
    plateAlt:
      "Ask Lee Kuan Yew answering a question about bilingualism, with numbered citations; a handwritten note circles one citation.",
    stats: [
      { value: "47", label: "speeches & interviews" },
      { value: "713", label: "indexed passages" },
      { value: "50 yrs", label: "of his record, 1961–2011" },
    ],
    tags: ["Python", "multilingual-e5", "BM25", "Gemini"],
    primary: { href: "https://github.com/0alfajar/what-would-lky-do", label: "Read the code" },
  },
  {
    title: "Focus Is All You Need",
    kind: "a tool I built for myself",
    description:
      "A Chrome extension that puts one daily limit on YouTube Shorts, Instagram Reels and TikTok. A short pause breaks the scroll habit, and the rest of each site keeps working.",
    plate: plateFocus,
    plateAlt:
      "The extension’s pause screen asking “What brings you here?” next to its popup showing 15:00 left today.",
    stats: [
      { value: "10 s", label: "pause before a feed" },
      { value: "0", label: "network requests" },
      { value: "1", label: "emergency pass a day" },
    ],
    tags: ["JavaScript", "Chrome extension"],
    primary: { href: "https://github.com/0alfajar/Focus-Is-All-You-Need/releases/latest", label: "Download" },
    code: "https://github.com/0alfajar/Focus-Is-All-You-Need",
  },
];

export const MORE_PROJECTS: MoreProject[] = [
  {
    title: "Safarly",
    icon: "plane",
    kind: "LLM web app",
    description: "Halal travel planner that builds prayer-friendly itineraries.",
    link: { href: "https://safarly.vercel.app", label: "Live site" },
  },
  {
    title: "Multimodal music emotion recognition",
    icon: "music",
    kind: "multimodal ML",
    description: "Fuses audio, lyrics and MIDI with cross-attention to classify five emotions.",
    metric: "+0.1728 over baseline",
    link: { href: "https://github.com/afenmarbun/Multi-Modal-MIREX-Tubes-MML", label: "Code" },
  },
  {
    title: "Indonesian image captioning",
    icon: "caption",
    kind: "vision & language",
    description: "ResNet101 encoder and LSTM decoder that caption photos in Indonesian.",
    metric: "CIDEr 0.8738",
  },
  {
    title: "CURVED",
    icon: "spine",
    kind: "deep learning & hardware",
    description: "Spinal disorder detection for early screening, built for a student research grant.",
    link: { href: "https://github.com/0alfajar/PKM_CURVED", label: "Code" },
  },
  {
    title: "National Library collaboration portal",
    icon: "building",
    kind: "backend",
    description: "Partnership management with role-based access and multi-role approvals.",
    link: { href: "https://github.com/0alfajar/kerjasama_perpusnas", label: "Code" },
  },
  {
    title: "Hafidz Tracker",
    icon: "book",
    kind: "full-stack",
    description: "Tracks Quran memorization progress, with JWT authentication.",
    link: { href: "https://github.com/0alfajar/hafidz_tracker", label: "Code" },
  },
];

export const EXPERIENCE = [
  {
    role: "Website Developer (freelance)",
    org: "Veydar LTD",
    place: "London, UK, remote",
    start: "Aug 2026",
    end: "Present",
    summary:
      "Build and maintain the company website on WordPress, and test and troubleshoot the site and project deliverables.",
  },
  {
    role: "Backend Developer Intern",
    org: "National Library of the Republic of Indonesia",
    place: "Jakarta, Indonesia",
    start: "Jun 2025",
    end: "Jul 2025",
    summary:
      "Built backend modules for an institutional partnership system in CodeIgniter 4: role-based access, submission tracking and multi-role workflows.",
  },
  {
    role: "Mathematics Tutorial Assistant",
    org: "Institut Teknologi Sumatera",
    place: "Lampung, Indonesia",
    start: "Sep 2023",
    end: "Dec 2023",
    summary: "Taught weekly tutorials in basic math, linear algebra and calculus to 120 students.",
  },
];

export const CERTIFICATES = [
  {
    title: "Deep Learning Specialization",
    issuer: "DeepLearning.AI",
    href: "https://www.deeplearning.ai/certificates/5302635c-7435-4a47-89de-dbb84bdfaa4e",
  },
  {
    title: "Mathematics for Machine Learning and Data Science",
    issuer: "DeepLearning.AI",
    href: "https://www.deeplearning.ai/certificates/1afead11-a28b-414d-828e-aba3b36a70e2",
  },
  {
    title: "Retrieval Augmented Generation",
    issuer: "DeepLearning.AI",
    href: "https://www.deeplearning.ai/certificates/726ddd0e-c572-47ed-9f06-8cb5a6f89f2e",
  },
  {
    title: "Copyright registration: Neuro-Fuzzy Severity Classification Algorithm",
    issuer: "DJKI Indonesia, reg. EC002025169729",
    href: "https://hakcipta.dgip.go.id/legal/c/MDk5ZjJjN2JiYjJjYTRhZGI4NDYyYmJkYzNlZTFjMzE=",
  },
];
