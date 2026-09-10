import imgHero from "../imports/Home/image-hero.webp";
import imgProject1 from "../imports/image.webp";
import imgProject2 from "../imports/image-1.webp";
import imgProject3 from "../imports/image-4.webp";
import imgProject4 from "../imports/image-3.webp";
import imgSafarly from "../imports/image-safarly.webp";
import imgMultimodal from "../imports/image-multimodal.webp";
import imgCaptioning from "../imports/image-captioning.webp";
import svgPaths from "../imports/Home/svg-vgjwxumayr";

function ArrowIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={`block ${className}`} fill="none" viewBox="0 0 38 38" width="38" height="38">
      <path d={svgPaths.p180d4000} fill="black" />
    </svg>
  );
}

function ProjectCard({
  image,
  title,
  description,
  tags,
  bg = "white",
  link,
}: {
  image: string;
  title: string;
  description?: string;
  tags?: string[];
  bg?: string;
  link?: string;
}) {
  const content = (
    <div className="flex flex-col gap-5 w-full">
      <div
        className="rounded-[32px] overflow-hidden flex items-center justify-center w-full"
        style={{ height: "300px", background: bg === "black" ? "#000" : "transparent" }}
      >
        <img
          src={image}
          alt={title}
          loading="lazy"
          decoding="async"
          className={`w-full h-full ${bg === "black" ? "object-contain p-8" : "object-cover"}`}
        />
      </div>
      <div className="flex flex-col gap-4">
        <div className="flex items-start gap-3">
          <div className="shrink-0 w-10 h-10 flex items-center justify-center rotate-45 mt-1">
            <ArrowIcon className="w-8 h-8" />
          </div>
          <div className="flex flex-col gap-2">
            <span
              className="text-black leading-tight"
              style={{ fontFamily: "'JarFont', sans-serif", fontSize: "clamp(28px, 2.2vw, 32px)", fontWeight: 500 }}
            >
              {title}
            </span>
            {description && (
              <p
                className="text-black leading-relaxed"
                style={{ fontFamily: "'JarFont', sans-serif", fontSize: "clamp(22px, 1.8vw, 26px)" }}
              >
                {description}
              </p>
            )}
          </div>
        </div>
        {tags && tags.length > 0 && (
          <div className="flex flex-wrap gap-2 ml-[52px]">
            {tags.map((tag, index) => (
              <span
                key={index}
                className="px-4 py-2 rounded-full bg-black/5 text-black"
                style={{ fontSize: "clamp(18px, 1.5vw, 21px)", fontFamily: "'JarFont', sans-serif" }}
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  if (link) {
    return (
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className="block hover:opacity-80 transition-opacity w-full"
        style={{ textDecoration: "none" }}
      >
        {content}
      </a>
    );
  }

  return content;
}


export default function App() {
  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: "'JarFont', sans-serif" }}>

      {/* ── HERO ── */}
      <section className="relative w-full overflow-hidden" style={{ height: "clamp(480px, 60vw, 700px)" }}>
        <img src={imgHero} alt="Alfajar" fetchPriority="high" decoding="async" className="absolute inset-0 w-full h-full object-cover object-top" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/20" />

        {/* Nav */}
        <div className="absolute top-0 left-0 right-0 flex items-start justify-between px-8 py-6 md:px-14 md:py-8">
          <span className="text-black text-xl" style={{ fontSize: "40px", fontWeight: 500 }}>Alfajar</span>
          <p
            className="text-black text-right opacity-90 max-w-[340px] leading-snug hidden md:block"
            style={{ fontSize: "32px", fontWeight: 500 }}
          >
            Passionate AI/ML Engineer, dedicated to developing robust machine learning models, and
            scalable software architectures
          </p>
        </div>

        {/* Big title */}
        <div className="absolute bottom-0 left-0 right-0 overflow-hidden pb-6">
          <div className="flex w-max animate-marquee">
            <h1
              className="text-black whitespace-nowrap leading-none select-none pr-8 md:pr-16"
              style={{ fontWeight: 500, fontSize: "clamp(64px, 14vw, 200px)" }}
            >
              AI/ML Engineer &amp; Software Developer
            </h1>
            <h1
              className="text-black whitespace-nowrap leading-none select-none pr-8 md:pr-16"
              style={{ fontWeight: 500, fontSize: "clamp(64px, 14vw, 200px)" }}
            >
              AI/ML Engineer &amp; Software Developer
            </h1>
          </div>
        </div>
      </section>

      {/* ── ABOUT ── */}
      <section className="px-8 py-16 md:px-14 md:py-20 max-w-[1400px] mx-auto">
        <div className="flex flex-col md:flex-row items-start justify-between gap-10">
          <p
            className="text-black max-w-[620px] leading-relaxed"
            style={{ fontFamily: "'JarFont', sans-serif", fontSize: "clamp(30px, 2.2vw, 36px)", fontWeight: 500 }}
          >
            Driven by a deep interest in artificial intelligence, I build complex algorithms and
            data-driven solutions. I currently working on computer vision, extracting meaningful metrics
            from complex datasets, and designing secure system architectures.
          </p>
          <div className="flex flex-col items-end gap-6 max-w-[380px]">
            <p
              className="text-[#616161] text-right leading-relaxed"
              style={{ fontFamily: "'JarFont', sans-serif", fontSize: "clamp(28px, 1.6vw, 32px)", fontWeight: 300 }}
            >
              My expertise in building machine learning and engineering robust backend
              infrastructures places me at the intersection of advanced data processing and software
              development.
            </p>
            <a
              href="https://www.linkedin.com/in/0alfajar/"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 group"
            >
              <span
                className="text-black"
                style={{ fontFamily: "'JarFont', sans-serif", fontSize: "clamp(28px, 1.8vw, 32px)" }}
              >
                More about me
              </span>
              <div className="w-10 h-10 rounded-full border border-black/20 flex items-center justify-center group-hover:bg-black/5 transition-colors">
                <ArrowIcon className="w-5 h-5" />
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* ── SKILLS ── */}
      <section className="px-8 pb-20 md:px-14 max-w-[1400px] mx-auto">
        <h2
          className="text-black leading-none mb-10"
          style={{ fontSize: "clamp(48px, 7vw, 80px)", fontWeight: 500 }}
        >
          Skills & Technologies
        </h2>
        <div className="flex flex-wrap gap-3">
          {[
            "PyTorch",
            "TensorFlow",
            "Keras",
            "Hugging Face",
            "OpenCV",
            "Vision Transformers",
            "Computer Vision",
            "Python",
            "TypeScript",
            "JavaScript",
            "React",
            "Next.js",
            "FastAPI",
            "PostgreSQL",
            "Supabase",
            "Docker",
            "Git",
            "GitHub",
          ].map((skill) => (
            <span
              key={skill}
              className="px-5 py-3 rounded-full bg-white border border-black/20 text-black"
              style={{ fontSize: "clamp(22px, 1.8vw, 26px)", fontFamily: "'JarFont', sans-serif" }}
            >
              {skill}
            </span>
          ))}
        </div>
      </section>

      {/* ── MY WORKS ── */}
      <section className="px-8 pb-20 md:px-14 max-w-[1400px] mx-auto">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 mb-12">
          <h2
            className="text-black leading-none"
            style={{ fontSize: "clamp(54px, 8vw, 100px)", fontWeight: 500 }}
          >
            My Works
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <ProjectCard 
            image={imgSafarly} 
            title="Safarly"
            description="AI-powered halal travel planning app with LLM integration for generating prayer-friendly itineraries based on user preferences and destinations"
            tags={["Next.js", "TypeScript", "Supabase", "PostgreSQL", "LLM"]}
            bg="white"
            link="https://safarly.vercel.app"
          />
          <ProjectCard 
            image={imgProject1} 
            title="Ocular Disease Classification"
            description="Deep learning pipeline for multi-class ocular disease classification using fundus images and Vision Transformers"
            tags={["Python", "PyTorch", "Vision Transformers", "Computer Vision", "Medical Imaging"]}
            link="https://huggingface.co/spaces/0alfajar/Demo-TA-Alfajar"
          />
          <ProjectCard 
            image={imgMultimodal} 
            title="Multimodal Music Emotion Recognition"
            description="5-class emotion classification using audio, lyrics, and MIDI data with cross-attention fusion. Achieved 0.6049 accuracy with 0.1728 improvement over baseline"
            tags={["PyTorch", "ResNet18", "RoBERTa", "EfficientNet", "Multimodal Fusion"]}
            bg="white"
            link="https://github.com/afenmarbun/Multi-Modal-MIREX-Tubes-MML"
          />
          <ProjectCard 
            image={imgCaptioning} 
            title="Indonesian Image Captioning"
            description="Image captioning system with ResNet101 encoder and LSTM decoder for Indonesian language. Achieved CIDEr score of 0.8738"
            tags={["PyTorch", "ResNet101", "LSTM", "Word2Vec", "NLP"]}
            bg="white"
          />
          <ProjectCard 
            image={imgProject2} 
            title="CURVED - Spinal Disorder Detection"
            description="AI-based spinal disorder detection system for early screening and diagnosis"
            tags={["Python", "Deep Learning"]}
            link="https://github.com/0alfajar/PKM_CURVED" 
          />
          <ProjectCard 
            image={imgProject3} 
            title="National Library Collaboration Portal"
            description="Backend system for institutional cooperation management with role-based access control and multi-role workflows"
            tags={["CodeIgniter 4", "PHP", "PostgreSQL", "REST API"]}
            link="https://github.com/0alfajar/kerjasama_perpusnas" 
          />
          <ProjectCard 
            image={imgProject4} 
            title="Hafidz Tracker"
            description="Full-stack app for tracking and monitoring Quran memorization progress with authentication system"
            tags={["React", "Python Pyramid", "SQLAlchemy", "JWT"]}
            link="https://github.com/0alfajar/hafidz_tracker" 
          />
        </div>

        <div className="flex justify-center mt-14">
          <a
            href="https://github.com/0alfajar"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 px-8 py-3 rounded-full border border-[#aeaeae] hover:bg-gray-50 transition-colors"
            style={{ fontSize: "32px" }}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-black inline-block" />
            <span className="text-black">Explore more</span>
          </a>
        </div>
      </section>

      {/* ── EXPERIENCE ── */}
      <section className="px-8 pb-20 md:px-14 max-w-[1400px] mx-auto">
        <h2
          className="text-black leading-none mb-12"
          style={{ fontSize: "clamp(54px, 8vw, 100px)", fontWeight: 500 }}
        >
          Experience
        </h2>
        <div className="flex flex-col gap-10">
          <div className="border-l-2 border-black/10 pl-6">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-2 mb-4">
              <div>
                <h3
                  className="text-black"
                  style={{ fontFamily: "'JarFont', sans-serif", fontSize: "clamp(32px, 2.5vw, 36px)", fontWeight: 500 }}
                >
                  Website Developer - Freelance
                </h3>
                <p
                  className="text-black"
                  style={{ fontFamily: "'JarFont', sans-serif", fontSize: "clamp(24px, 2vw, 28px)" }}
                >
                  Veydar LTD - London, UK - Remote 
                </p>
              </div>
              <span
                className="text-black"
                style={{ fontFamily: "'JarFont', sans-serif", fontSize: "clamp(22px, 1.8vw, 26px)" }}
              >
                Aug 2026 - Present
              </span>
            </div>
            <p
              className="text-black leading-relaxed"
              style={{ fontFamily: "'JarFont', sans-serif", fontSize: "clamp(22px, 1.8vw, 26px)" }}
            >
              Developed and maintained company website using WordPress. Handled testing and troubleshooting for website and project deliverables.
            </p>
          </div>

          <div className="border-l-2 border-black/10 pl-6">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-2 mb-4">
              <div>
                <h3
                  className="text-black"
                  style={{ fontFamily: "'JarFont', sans-serif", fontSize: "clamp(32px, 2.5vw, 36px)", fontWeight: 500 }}
                >
                  Backend Developer Intern
                </h3>
                <p
                  className="text-black"
                  style={{ fontFamily: "'JarFont', sans-serif", fontSize: "clamp(24px, 2vw, 28px)" }}
                >
                  National Library of the Republic of Indonesia - Jakarta, Indonesia
                </p>
              </div>
              <span
                className="text-black"
                style={{ fontFamily: "'JarFont', sans-serif", fontSize: "clamp(22px, 1.8vw, 26px)" }}
              >
                Jun 2025 - Jul 2025
              </span>
            </div>
            <p
              className="text-black leading-relaxed"
              style={{ fontFamily: "'JarFont', sans-serif", fontSize: "clamp(22px, 1.8vw, 26px)" }}
            >
              Developed backend modules for institutional cooperation information system using CodeIgniter 4, including role-based access, submission tracking, and multi-role workflows.
            </p>
          </div>

          <div className="border-l-2 border-black/10 pl-6">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-2 mb-4">
              <div>
                <h3
                  className="text-black"
                  style={{ fontFamily: "'JarFont', sans-serif", fontSize: "clamp(32px, 2.5vw, 36px)", fontWeight: 500 }}
                >
                  Mathematics Tutorial Assistant
                </h3>
                <p
                  className="text-black"
                  style={{ fontFamily: "'JarFont', sans-serif", fontSize: "clamp(24px, 2vw, 28px)" }}
                >
                  Institut Teknologi Sumatera - Lampung, Indoensia
                </p>
              </div>
              <span
                className="text-black"
                style={{ fontFamily: "'JarFont', sans-serif", fontSize: "clamp(22px, 1.8vw, 26px)" }}
              >
                Sep 2023 - Dec 2023
              </span>
            </div>
            <p
              className="text-black leading-relaxed"
              style={{ fontFamily: "'JarFont', sans-serif", fontSize: "clamp(22px, 1.8vw, 26px)" }}
            >
              Taught weekly tutorials on basic math, linear algebra, and calculus to 120 students.
            </p>
          </div>
        </div>
      </section>

      {/* ── CERTIFICATIONS ── */}
      <section className="px-8 pb-20 md:px-14 max-w-[1400px] mx-auto">
        <h2
          className="text-black leading-none mb-10"
          style={{ fontSize: "clamp(54px, 8vw, 100px)", fontWeight: 500 }}
        >
          Certifications
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <a
            href="https://www.deeplearning.ai/certificates/5302635c-7435-4a47-89de-dbb84bdfaa4e"
            target="_blank"
            rel="noopener noreferrer"
            className="border border-black/10 rounded-[24px] p-6 hover:bg-black/5 transition-colors"
            style={{ textDecoration: "none" }}
          >
            <h3
              className="text-black mb-2"
              style={{ fontFamily: "'JarFont', sans-serif", fontSize: "clamp(26px, 2.2vw, 30px)", fontWeight: 500 }}
            >
              Deep Learning Specialization
            </h3>
            <p
              className="text-black"
              style={{ fontFamily: "'JarFont', sans-serif", fontSize: "clamp(22px, 1.8vw, 26px)" }}
            >
              DeepLearning.AI
            </p>
          </a>
          <a
            href="https://www.deeplearning.ai/certificates/1afead11-a28b-414d-828e-aba3b36a70e2"
            target="_blank"
            rel="noopener noreferrer"
            className="border border-black/10 rounded-[24px] p-6 hover:bg-black/5 transition-colors"
            style={{ textDecoration: "none" }}
          >
            <h3
              className="text-black mb-2"
              style={{ fontFamily: "'JarFont', sans-serif", fontSize: "clamp(26px, 2.2vw, 30px)", fontWeight: 500 }}
            >
              Mathematics for Machine Learning and Data Science
            </h3>
            <p
              className="text-black"
              style={{ fontFamily: "'JarFont', sans-serif", fontSize: "clamp(22px, 1.8vw, 26px)" }}
            >
              DeepLearning.AI
            </p>
          </a>
          <a
            href="https://www.deeplearning.ai/certificates/726ddd0e-c572-47ed-9f06-8cb5a6f89f2e"
            target="_blank"
            rel="noopener noreferrer"
            className="border border-black/10 rounded-[24px] p-6 hover:bg-black/5 transition-colors"
            style={{ textDecoration: "none" }}
          >
            <h3
              className="text-black mb-2"
              style={{ fontFamily: "'JarFont', sans-serif", fontSize: "clamp(26px, 2.2vw, 30px)", fontWeight: 500 }}
            >
              Retrieval Augmented Generation
            </h3>
            <p
              className="text-black"
              style={{ fontFamily: "'JarFont', sans-serif", fontSize: "clamp(22px, 1.8vw, 26px)" }}
            >
              DeepLearning.AI
            </p>
          </a>
          <a
            href="https://hakcipta.dgip.go.id/legal/c/MDk5ZjJjN2JiYjJjYTRhZGI4NDYyYmJkYzNlZTFjMzE="
            target="_blank"
            rel="noopener noreferrer"
            className="border border-black/10 rounded-[24px] p-6 hover:bg-black/5 transition-colors"
            style={{ textDecoration: "none" }}
          >
            <h3
              className="text-black mb-2"
              style={{ fontFamily: "'JarFont', sans-serif", fontSize: "clamp(26px, 2.2vw, 30px)", fontWeight: 500 }}
            >
              Indonesian IP Registration
            </h3>
            <p
              className="text-black"
              style={{ fontFamily: "'JarFont', sans-serif", fontSize: "clamp(22px, 1.8vw, 26px)" }}
            >
              Neuro-Fuzzy Severity Classification Algorithm • Reg. EC002025169729
            </p>
          </a>
        </div>
      </section>

      {/* ── CONTACT ── */}
      <section className="bg-white border-t border-gray-100">
        <div className="px-8 py-16 md:px-14 max-w-[1400px] mx-auto">
          <p className="text-black mb-2" style={{ fontFamily: "'JarFont', sans-serif", fontSize: "clamp(28px, 1.2vw, 32px)" }}>
            That's all for now.
          </p>
          <div className="mb-10">
            <h2 className="text-black leading-tight" style={{ fontSize: "clamp(54px, 6vw, 77px)", fontWeight: 400 }}>
              Got a project in mind?
            </h2>
            <h2 className="text-black leading-tight" style={{ fontSize: "clamp(54px, 6vw, 77px)", fontWeight: 400 }}>
              Let's talk
            </h2>
          </div>
          <div className="w-full h-px bg-black mb-10" />
          <div className="flex flex-col sm:flex-row gap-10">
            <div>
              <p className="text-[#7e7e7e] mb-1" style={{ fontSize: "28px" }}>Email:</p>
              <a
                href="mailto:alfajardev@gmail.com"
                className="text-black hover:opacity-70 transition-opacity"
                style={{ fontSize: "clamp(32px, 1.8vw, 40px)", textDecoration: "none" }}
              >
                alfajardev@gmail.com
              </a>
            </div>
            <div>
              <p className="text-[#7e7e7e] mb-1" style={{ fontSize: "28px" }}>Github:</p>
              <a
                href="https://github.com/0alfajar"
                target="_blank"
                rel="noopener noreferrer"
                className="text-black hover:opacity-70 transition-opacity"
                style={{ fontSize: "clamp(32px, 1.8vw, 40px)", textDecoration: "none" }}
              >
                0alfajar
              </a>
            </div>
            <div>
              <p className="text-[#7e7e7e] mb-1" style={{ fontSize: "28px" }}>LinkedIn:</p>
              <a
                href="https://linkedin.com/in/0alfajar"
                target="_blank"
                rel="noopener noreferrer"
                className="text-black hover:opacity-70 transition-opacity"
                style={{ fontSize: "clamp(32px, 1.8vw, 40px)", textDecoration: "none" }}
              >
                0alfajar
              </a>
            </div>
          </div>
        </div>
      </section>


    </div>
  );
}