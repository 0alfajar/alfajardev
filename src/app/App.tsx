import { useCallback, useEffect, useRef, useState } from "react";
import portrait from "../imports/Home/portrait.webp";
import {
  CERTIFICATES,
  EXPERIENCE,
  FEATURED,
  LINKS,
  MORE_PROJECTS,
  SKILL_GROUPS,
  type FeaturedProject,
  type MoreProject,
} from "./data";
import { MoonIcon, PenArrow, ProjectDoodle, Scribble, ShortArrow, SunIcon } from "./components/Doodles";

const NAV = [
  { href: "#work", label: "Work" },
  { href: "#experience", label: "Experience", hideOnMobile: true },
  { href: "#certificates", label: "Certificates", hideOnMobile: true },
  { href: "#contact", label: "Contact" },
];

const wrap = "mx-auto w-full max-w-[1180px] px-5 sm:px-8 lg:px-12";
const linkUnderline =
  "underline decoration-line decoration-2 underline-offset-[5px] transition-[text-decoration-color,color] hover:decoration-pen hover:text-pen";

function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const toggle = useCallback(() => {
    setDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next ? "#191816" : "#ffffff");
      try {
        localStorage.setItem("theme", next ? "dark" : "light");
      } catch {
        /* storage blocked: theme just won't persist */
      }
      return next;
    });
  }, []);
  return { dark, toggle };
}

function SectionTitle({ id, children, note }: { id: string; children: React.ReactNode; note?: string }) {
  return (
    <div className="mb-10 flex flex-wrap items-end gap-x-5 gap-y-1 md:mb-14">
      <h2 id={id} className="font-hand text-[clamp(44px,6vw,72px)] leading-[1.05]">
        {children}
      </h2>
      {note && <p className="font-hand pb-2 text-[28px] leading-tight text-pen">{note}</p>}
    </div>
  );
}

function Header() {
  const { dark, toggle } = useTheme();
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/85 backdrop-blur-md">
      <div className={`${wrap} flex h-16 items-center justify-between gap-4`}>
        <a href="#top" className="font-hand text-[30px] leading-none" aria-label="Alfajar, back to top">
          Alfajar
        </a>
        <nav aria-label="Sections" className="flex items-center gap-1 sm:gap-2">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`${item.hideOnMobile ? "hidden md:inline-flex" : "inline-flex"} rounded-full px-3 py-1.5 text-[15px] font-medium text-muted transition-colors hover:bg-paper-2 hover:text-ink`}
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={toggle}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            className="ml-1 grid h-10 w-10 place-items-center rounded-full border border-line text-ink transition-colors hover:bg-paper-2"
          >
            {dark ? <SunIcon /> : <MoonIcon />}
          </button>
        </nav>
      </div>
    </header>
  );
}

/**
 * Pressing the portrait opens the 3D desk. The scene (and three.js) is only
 * downloaded at that point. `#desk` in the URL makes the browser's Back button leave it.
 */
function useDesk() {
  const [state, setState] = useState<"idle" | "loading" | "open" | "error">("idle");
  const picture = useRef<HTMLImageElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const busy = useRef(false);
  const destroy = useRef<(() => void) | null>(null);

  const leave = useCallback(() => {
    if (location.hash === "#desk") history.back();
  }, []);

  const start = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setState("loading");
    const page = document.getElementById("root")!;
    try {
      const { openDesk } = await import("../desk");
      const box = picture.current?.getBoundingClientRect();
      const visible = box && box.width > 0 && box.bottom > 0 && box.top < innerHeight;
      const close = await openDesk({ from: visible ? box : undefined, onExit: leave });
      destroy.current = close;
      if (location.hash !== "#desk") history.pushState(null, "", "#desk");
      page.inert = true;
      document.documentElement.style.overflow = "hidden";
      setState("open");
    } catch (error) {
      console.error(error);
      busy.current = false;
      if (location.hash === "#desk") history.replaceState(null, "", location.pathname);
      setState("error");
    }
  }, [leave]);

  useEffect(() => {
    const sync = () => {
      if (location.hash === "#desk") return void start();
      if (!destroy.current) return;
      destroy.current();
      destroy.current = null;
      busy.current = false;
      document.getElementById("root")!.inert = false;
      document.documentElement.style.overflow = "";
      setState("idle");
      button.current?.focus({ preventScroll: true });
    };
    if (location.hash === "#desk") {
      // Opened from a link: put the plain page underneath so leaving lands on it
      history.replaceState(null, "", location.pathname);
      history.pushState(null, "", "#desk");
      void start();
    }
    addEventListener("popstate", sync);
    return () => removeEventListener("popstate", sync);
  }, [start]);

  return { state, start, picture, button };
}

function Hero() {
  const desk = useDesk();
  return (
    <section aria-labelledby="hero-title" className={`${wrap} pt-12 pb-32 md:pt-20 md:pb-36`}>
      <div className="grid items-center gap-14 md:grid-cols-[1.15fr_1fr] md:gap-10">
        <div>
          <h1 id="hero-title" className="font-hand text-[clamp(64px,9vw,124px)] leading-[0.95]">
            Hi, I’m Alfajar.
          </h1>
          <p className="mt-6 text-[clamp(22px,2.2vw,28px)] font-medium leading-snug">
            AI/ML engineer &amp; software developer.
          </p>
          <p className="mt-4 max-w-[34rem] text-[18px] text-muted">
            I build computer vision models and RAG systems, from eye-disease screening to answering
            questions about Indonesian law, and the backend systems that put them to work.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href="#work"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-[16px] font-medium text-paper transition-opacity hover:opacity-85"
            >
              See my work
            </a>
            <a
              href={`mailto:${LINKS.email}`}
              className="inline-flex h-12 items-center rounded-full border border-line px-6 text-[16px] font-medium transition-colors hover:border-ink"
            >
              Email me
            </a>
          </div>
        </div>

        {/* Annotated sketchbook portrait: the one loud element on the page */}
        <figure className="relative mx-auto w-full max-w-[420px] md:max-w-[460px]">
          <div className="relative rotate-[1.5deg] rounded-[6px] bg-white p-3 shadow-[0_1px_0_rgba(0,0,0,0.04),0_18px_40px_-18px_rgba(0,0,0,0.25)] ring-1 ring-black/5">
            <span className="tape -top-3 left-6 -rotate-[8deg]" aria-hidden="true" />
            <span className="tape -top-3 right-6 rotate-[6deg]" aria-hidden="true" />
            <button
              ref={desk.button}
              type="button"
              onClick={desk.start}
              aria-label="Open my 3D desk"
              aria-busy={desk.state === "loading"}
              className={`poke block w-full cursor-pointer ${desk.state === "loading" ? "poke-loading" : ""}`}
            >
              <img
                ref={desk.picture}
                src={portrait}
                width={720}
                height={680}
                alt="Crayon illustration of Alfajar smiling, wearing a brown t-shirt"
                fetchPriority="high"
                decoding="async"
                className="block h-auto w-full"
              />
            </button>
          </div>

          <figcaption className="pointer-events-none">
            <span className="font-hand absolute -left-2 top-[6%] -rotate-[6deg] text-[30px] leading-tight text-pen sm:-left-16 md:-left-24">
              that’s me!
              <span className="block text-[22px]" role="status">
                {desk.state === "loading" ? "hold on..." : desk.state === "error" ? "3D didn’t load" : "psst, poke me"}
              </span>
            </span>
            <ShortArrow className="absolute left-10 top-[12%] w-16 -scale-x-100 rotate-[-12deg] text-pen sm:left-0 md:-left-4" />

            <span className="font-hand absolute -bottom-20 right-0 max-w-[17rem] rotate-[-2deg] text-right text-[27px] leading-tight text-pen">
              and this font? that’s my own handwriting
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

function About() {
  return (
    <section aria-labelledby="about" className="border-t border-line">
      <div className={`${wrap} grid gap-12 py-20 md:grid-cols-[1fr_1.25fr] md:gap-16 md:py-28`}>
        <div>
          <SectionTitle id="about">About</SectionTitle>
          <div className="max-w-[36rem] space-y-5 text-[18px]">
            <p>
              I’m drawn to the part of AI where models meet messy, real data. Right now that means computer
              vision on medical images, and retrieval systems that answer from real documents and show
              their sources.
            </p>
            <p className="text-muted">
              I also enjoy the engineering around the model. I’ve built REST backends, role-based access
              systems and full-stack apps, so the work doesn’t stop at a notebook.
            </p>
            <a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1.5 font-medium ${linkUnderline}`}>
              More about me on LinkedIn
              <PenArrow className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="font-hand mb-8 text-[34px] leading-none md:mt-4">What I work with</h3>
          <dl className="divide-y divide-line border-y border-line">
            {SKILL_GROUPS.map((group) => (
              <div key={group.label} className="grid gap-3 py-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <dt className="text-[15px] font-medium text-muted">{group.label}</dt>
                <dd className="flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      translate="no"
                      className="rounded-full bg-paper-2 px-3.5 py-1 text-[15px] ring-1 ring-line"
                    >
                      {item}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

function FeaturedCase({ project, flip }: { project: FeaturedProject; flip: boolean }) {
  const { title, kind, description, plate, plateAlt, stats, tags, primary, code } = project;
  return (
    <article className="grid items-center gap-8 md:grid-cols-12 md:gap-12">
      <a
        href={primary.href}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={-1}
        aria-hidden="true"
        className={`group block overflow-hidden rounded-[22px] ring-1 ring-line md:col-span-7 ${flip ? "md:order-2" : ""}`}
      >
        <img
          src={plate}
          width={1600}
          height={1000}
          alt={plateAlt}
          loading="lazy"
          decoding="async"
          className="block aspect-[16/10] w-full transition-transform duration-700 ease-out group-hover:scale-[1.02]"
        />
      </a>

      <div className={`md:col-span-5 ${flip ? "md:order-1" : ""}`}>
        <p className="font-hand text-[28px] leading-none text-pen">{kind}</p>
        <h3 className="mt-3 text-[clamp(26px,2.6vw,34px)] font-semibold leading-tight">{title}</h3>
        <p className="mt-4 text-[17px] text-muted">{description}</p>

        <dl className="mt-7 grid grid-cols-3 gap-4 border-y border-line py-5">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse justify-end gap-2">
              <dt className="text-[13.5px] leading-snug text-muted">{s.label}</dt>
              <dd className="text-[clamp(20px,2vw,26px)] font-semibold leading-none tabular-nums">{s.value}</dd>
            </div>
          ))}
        </dl>

        <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-1 text-[14px] text-muted" aria-label="Built with">
          {tags.map((tag) => (
            <li key={tag} translate="no">
              #{tag.toLowerCase().replace(/\s+/g, "-")}
            </li>
          ))}
        </ul>

        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
          <a
            href={primary.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[15px] font-medium text-paper transition-opacity hover:opacity-85"
          >
            {primary.label}
            <PenArrow className="h-4 w-4" />
          </a>
          {code && (
            <a href={code} target="_blank" rel="noopener noreferrer" className={`text-[15px] font-medium ${linkUnderline}`}>
              View code
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

function MoreRow({ project }: { project: MoreProject }) {
  const { title, icon, kind, description, metric, link } = project;
  const inner = (
    <>
      <ProjectDoodle name={icon} className="h-12 w-12 shrink-0 text-pen transition-transform duration-300 group-hover:-rotate-6" />
      <span className="min-w-0 flex-1">
        <span className="block text-[18px] font-semibold leading-snug transition-colors group-hover:text-pen">{title}</span>
        <span className="mt-0.5 block text-[15.5px] text-muted">
          {description}
          {metric && (
            <>
              {" "}
              <span className="highlight whitespace-nowrap font-medium text-ink tabular-nums">{metric}</span>
            </>
          )}
        </span>
      </span>
      <span className="font-hand hidden w-52 shrink-0 text-[25px] text-pen lg:block">{kind}</span>
      <span className="hidden w-24 shrink-0 items-center justify-end gap-1.5 text-[15px] font-medium text-muted transition-colors group-hover:text-pen sm:inline-flex">
        {link ? (
          <>
            {link.label}
            <PenArrow className="h-4 w-4" />
          </>
        ) : (
          <span className="font-normal">Private</span>
        )}
      </span>
    </>
  );
  const row = "group flex items-center gap-5 py-5";
  return (
    <li>
      {link ? (
        <a href={link.href} target="_blank" rel="noopener noreferrer" className={row}>
          {inner}
        </a>
      ) : (
        <div className={row}>{inner}</div>
      )}
    </li>
  );
}

function Work() {
  return (
    <section aria-labelledby="work-title" id="work" className="border-t border-line">
      <div className={`${wrap} py-20 md:py-28`}>
        <SectionTitle id="work-title" note="with my notes in the margins">
          Selected work
        </SectionTitle>

        <div className="flex flex-col gap-24 md:gap-32">
          {FEATURED.map((project, i) => (
            <FeaturedCase key={project.title} project={project} flip={i % 2 === 1} />
          ))}
        </div>

        <div className="mt-28 md:mt-36">
          <h3 className="font-hand text-[clamp(34px,4vw,46px)] leading-none">More projects</h3>
          <ul className="mt-8 divide-y divide-line border-y border-line">
            {MORE_PROJECTS.map((project) => (
              <MoreRow key={project.title} project={project} />
            ))}
          </ul>
          <div className="mt-12 flex justify-center">
            <a
              href={LINKS.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-line px-6 font-medium transition-colors hover:border-ink"
            >
              Everything else on GitHub
              <PenArrow className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Experience() {
  return (
    <section aria-labelledby="experience-title" id="experience" className="border-t border-line">
      <div className={`${wrap} py-20 md:py-28`}>
        <SectionTitle id="experience-title">Experience</SectionTitle>
        <ol className="relative border-l-2 border-dashed border-line pl-7 md:pl-10">
          {EXPERIENCE.map((job, i) => (
            <li key={job.role} className="relative pb-12 last:pb-0">
              <span
                aria-hidden="true"
                className={`absolute -left-[37px] top-2 h-4 w-4 rounded-full border-2 border-paper md:-left-[49px] ${
                  i === 0 ? "bg-brick" : "bg-line"
                }`}
              />
              <div className="grid gap-2 md:grid-cols-[1fr_auto] md:gap-8">
                <div>
                  <h3 className="text-[21px] font-semibold leading-snug">{job.role}</h3>
                  <p className="text-[16px] text-muted">
                    {job.org}, {job.place}
                  </p>
                </div>
                <p className="text-[15px] font-medium tabular-nums text-muted md:text-right">
                  <time>{job.start}</time> – <time>{job.end}</time>
                </p>
              </div>
              <p className="mt-3 max-w-[46rem] text-[16.5px]">{job.summary}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Certificates() {
  return (
    <section aria-labelledby="certificates-title" id="certificates" className="border-t border-line">
      <div className={`${wrap} py-20 md:py-28`}>
        <SectionTitle id="certificates-title">Certificates</SectionTitle>
        <ul className="divide-y divide-line border-y border-line">
          {CERTIFICATES.map((cert) => (
            <li key={cert.href}>
              <a
                href={cert.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group grid gap-1 py-6 transition-colors sm:grid-cols-[1fr_auto] sm:items-center sm:gap-8"
              >
                <span>
                  <span className="block text-[19px] font-semibold leading-snug group-hover:text-pen">{cert.title}</span>
                  <span className="block text-[15px] text-muted">{cert.issuer}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-[15px] font-medium text-muted group-hover:text-pen">
                  View credential
                  <PenArrow className="h-4 w-4" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section aria-labelledby="contact-title" id="contact" className="border-t border-line bg-paper-2">
      <div className={`${wrap} py-24 md:py-32`}>
        <p className="font-hand text-[30px] text-pen">that’s all for now.</p>
        <h2 id="contact-title" className="font-hand mt-3 text-[clamp(52px,8vw,104px)] leading-[1]">
          Got a project in mind?
          <br />
          <span className="relative inline-block">
            Let’s talk.
            <Scribble className="absolute -bottom-3 left-0 h-4 w-full text-brick" />
          </span>
        </h2>
        <p className="mt-10 max-w-[34rem] text-[18px] text-muted">
          I’m open to ML engineering roles, research collaborations and freelance builds. Email is the
          quickest way to reach me.
        </p>

        <a
          href={`mailto:${LINKS.email}`}
          className="mt-8 inline-flex h-14 items-center rounded-full bg-ink px-7 text-[17px] font-medium text-paper transition-opacity hover:opacity-85"
        >
          {LINKS.email}
        </a>

        <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-[16px]">
          <li>
            <a href={LINKS.github} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1.5 font-medium ${linkUnderline}`}>
              GitHub
              <PenArrow className="h-4 w-4" />
            </a>
          </li>
          <li>
            <a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1.5 font-medium ${linkUnderline}`}>
              LinkedIn
              <PenArrow className="h-4 w-4" />
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <div id="top" className="min-h-screen">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Hero />
        <About />
        <Work />
        <Experience />
        <Certificates />
        <Contact />
      </main>
      <footer className={`${wrap} flex flex-wrap items-center justify-between gap-3 py-8 text-[14px] text-muted`}>
        <p>© {new Date().getFullYear()} Alfajar</p>
        <p className="font-hand text-[24px]">written in my own handwriting</p>
      </footer>
    </div>
  );
}
