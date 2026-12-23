import React, { lazy, Suspense, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Menu,
  X,
  RotateCcw,
  MapPin,
  Layers,
  Download,
  Copy,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./style.css";
import { Mail, Phone, FileText, PanelsTopLeft, GitBranch } from "lucide-react";
import { person as p, projects, bio, skills, interests, chess } from "./data";
gsap.registerPlugin(ScrollTrigger);
const Scene = lazy(() => import("./Scene"));
const labels = [
  "Introduction",
  "About",
  "Skills",
  "Projects",
  "Beyond Code",
  "Contact",
];
const stops = [0, 1, 2, 3, 7, 8];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const webgl = !!document.createElement("canvas").getContext("webgl2");
let lenis: Lenis | undefined;
const journey = { value: 0 };
function go(i: number, replay = false) {
  const el = document.getElementById("s" + i)!;
  const focus = () => el.focus({ preventScroll: true });
  if (lenis)
    lenis.scrollTo(el, { duration: replay ? 3 : 1.6, onComplete: focus });
  else {
    el.scrollIntoView();
    focus();
  }
}
function Resume() {
  return (
    <a className="pill resume" href={p.resume} target="_blank" rel="noopener">
      <FileText />
      View Résumé <ArrowUpRight />
    </a>
  );
}
function Navigation({
  active,
  simple,
  toggle,
}: {
  active: number;
  simple: boolean;
  toggle: () => void;
}) {
  const [open, set] = useState(false);
  return (
    <header onKeyDown={(e) => e.key === "Escape" && set(false)}>
      <button
        className="brand"
        onClick={() => {
          go(0);
          set(false);
        }}
        aria-label="J R Abhishek home"
      >
        <img src="/mark.svg" alt="" />
        JRA
      </button>
      <nav className={open ? "open" : ""}>
        {labels.slice(1).map((l, i) => (
          <button
            key={l}
            aria-current={active === i + 1 ? "location" : undefined}
            onClick={() => {
              go(stops[i + 1]);
              set(false);
            }}
          >
            {l}
          </button>
        ))}
      </nav>
      <Resume />
      <button
        className="menu"
        aria-label="Menu"
        aria-expanded={open}
        onClick={() => set(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      <button
        className={"mode " + (active ? "inside" : "")}
        aria-pressed={simple}
        disabled={!webgl}
        onClick={toggle}
      >
        <Layers />
        {simple && webgl ? "3D view" : "Simple view"}
      </button>
      <div className="progress" />
    </header>
  );
}
function Hero() {
  return (
    <section id="s0" tabIndex={-1}>
      <div className="intro">
        <small>
          <i />
          {p.availability}
        </small>
        <h1>{p.name}</h1>
      </div>
      <div className="role">
        <h2>{p.role}</h2>
        <span>
          <MapPin />
          {p.city}
        </span>
        <div className="actions">
          <button
            onPointerMove={(e) => {
              if (!reduced.matches && !e.currentTarget.closest(".simple")) {
                const r = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.transform =
                  "translate(" +
                  (e.clientX - r.left - r.width / 2) * 0.065 +
                  "px," +
                  (e.clientY - r.top - r.height / 2) * 0.13 +
                  "px)";
              }
            }}
            onPointerLeave={(e) => (e.currentTarget.style.transform = "")}
            className="pill primary"
            onClick={() => go(1)}
          >
            Start the chain <ArrowDown />
          </button>
          <button className="pill projects-link" onClick={() => go(3)}>
            <PanelsTopLeft />
            View Projects <ArrowUpRight />
          </button>
          <Resume />
        </div>
      </div>
      <div className="chapter">
        01 &nbsp; / &nbsp; 06 &emsp; THE DOMINO EFFECT
      </div>
    </section>
  );
}
function Project({ i }: { i: number }) {
  const [name, url, category, text, stack] = projects[i];
  return (
    <>
      <small className="index">
        <b>0{i + 1}</b>Selected projects · 0{i + 1} / 04
      </small>
      <h2>{name}</h2>
      <strong>{category}</strong>
      <p>{text}</p>
      <p className="stack">
        {stack.split(", ").map((item) => (
          <span key={item}>{item}</span>
        ))}
      </p>
      <a className="primary pill" href={url} target="_blank" rel="noopener">
        <GitBranch />
        View GitHub <ArrowUpRight />
      </a>
      <div className="controls">
        <button
          disabled={!i}
          aria-label="Previous project"
          onClick={() => go(i + 2)}
        >
          <ArrowLeft />
        </button>
        {projects.map(([n], j) => (
          <button
            key={n}
            aria-label={n}
            aria-pressed={j === i}
            onClick={() => go(j + 3)}
          >
            0{j + 1}
          </button>
        ))}
        <button
          disabled={i === 3}
          aria-label="Next project"
          onClick={() => go(i + 4)}
        >
          <ArrowRight />
        </button>
      </div>
    </>
  );
}
function Contact() {
  const [msg, set] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(p.email);
      set("Email copied");
    } catch {
      set("Select the email address to copy it.");
    }
    setTimeout(() => set(""), 3000);
  }
  return (
    <>
      <small>06 / Contact</small>
      <h2>
        Let's build something <em>together.</em>
      </h2>
      <p>
        {p.availability} Have an idea, a challenge or an opportunity? I'd love
        to hear from you.
      </p>
      <div className="contact-grid">
        <div className="email-row">
          <a href={"mailto:" + p.email}>
            <Mail />
            {p.email}
          </a>
          <button onClick={copy} aria-label="Copy Email" title="Copy Email">
            <Copy />
            <span>Copy Email</span>
          </button>
          <output role="status">{msg}</output>
        </div>
        <a href={"tel:" + p.phone.replaceAll(" ", "")}>
          <Phone />
          {p.phone}
        </a>
        <a href={p.github} target="_blank" rel="noopener">
          <GitBranch />
          GitHub <ArrowUpRight />
        </a>
        <a
          className="linkedin"
          href={p.linkedin}
          target="_blank"
          rel="noopener"
        >
          <b aria-hidden="true">in</b>LinkedIn <ArrowUpRight />
        </a>
      </div>
      <div className="links documents">
        <Resume />
        <a download href={p.resume}>
          <Download /> Download Résumé
        </a>
      </div>
      <footer>
        <button onClick={() => go(0, true)}>
          <RotateCcw /> Replay Experience
        </button>
        <button onClick={() => go(0)}>Back to Top</button>© J R Abhishek{" "}
        {new Date().getFullYear()}
      </footer>
    </>
  );
}
class Boundary extends React.Component<
  { fail: () => void; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
function App() {
  const [simple, set] = useState(!webgl || reduced.matches),
    [current, select] = useState(0),
    [skill, pick] = useState(0),
    [egg, play] = useState({ id: -1 });
  useEffect(() => {
    const change = () => set(!webgl || reduced.matches);
    reduced.addEventListener("change", change);
    return () => reduced.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll("section"));
    if (!simple && !reduced.matches && matchMedia("(pointer:fine)").matches) {
      lenis = new Lenis({ autoRaf: true });
      lenis.on("scroll", ScrollTrigger.update);
    }
    const ctx = gsap.context(() => {
      if (!simple && !reduced.matches)
        gsap.utils.toArray<HTMLElement>("article").forEach((el) =>
          gsap.from(el.children, {
            clipPath: "inset(0 0 100% 0)",
            y: 5,
            stagger: 0.08,
            scrollTrigger: {
              trigger: el,
              start: "top 96%",
              end: "top 48%",
              scrub: true,
            },
          }),
        );
    });
    function update() {
      const y = scrollY;
      let i = 0;
      while (i < 8 && sections[i + 1].offsetTop <= y) i++;
      const distance = y - sections[i].offsetTop;
      const hold = Math.max(0, sections[i].offsetHeight - innerHeight);
      const value =
        i === 8
          ? 8
          : i + Math.min(1, Math.max(0, (distance - hold) / innerHeight));
      journey.value = value;
      sections[0].style.opacity = simple
        ? "1"
        : String(Math.max(0, 1 - value * 10));
      select(Math.round(value));
      document.documentElement.style.setProperty(
        "--progress",
        String(
          y / Math.max(1, document.documentElement.scrollHeight - innerHeight),
        ),
      );
    }
    update();
    window.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    return () => {
      ctx.revert();
      lenis?.destroy();
      lenis = undefined;
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [simple]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (current >= 3 && current <= 6 && !e.altKey) {
        if (e.key === "ArrowRight" && current < 6) go(current + 1);
        if (e.key === "ArrowLeft" && current > 3) go(current - 1);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [current]);
  const active = stops.reduce((a, s, i) => (current >= s ? i : a), 0);
  const content = [
    <>
      <small>02 / About me</small>
      <h2>Behind the code.</h2>
      {bio.map((t) => (
        <p key={t}>{t}</p>
      ))}
    </>,
    <>
      <small>03 / Technical skills</small>
      <h2>Skills.</h2>
      <div className="links">
        {skills.map(([name, list], i) =>
          simple ? (
            <div key={name}>
              <strong>{name}</strong>
              <p>{list}</p>
            </div>
          ) : (
            <button
              key={name}
              aria-pressed={i === skill}
              onClick={() => pick(i)}
            >
              {name}
            </button>
          ),
        )}
      </div>
      {!simple && <p aria-live="polite">{skills[skill][1]}</p>}
    </>,
    ...projects.map((_, i) => <Project key={i} i={i} />),
    <>
      <small>05 / Beyond code</small>
      <h2>Beyond the code.</h2>
      <p>{interests}</p>
      <div className="links">
        {["Chess", "Football", "Formula 1"].map((n, id) => (
          <button
            key={n}
            aria-pressed={egg.id === id}
            onClick={() => play({ id })}
          >
            {n}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        {egg.id === 0 && <strong className="move">1. e4 </strong>}
        {(simple || egg.id === 0) && chess}
      </p>
    </>,
    <Contact />,
  ];
  return (
    <div className={simple ? "simple" : "film"}>
      <Navigation
        active={active}
        simple={simple}
        toggle={() => {
          set(!simple);
          requestAnimationFrame(() =>
            document.getElementById("s" + current)?.scrollIntoView(),
          );
        }}
      />
      {!simple && (
        <Boundary fail={() => set(true)}>
          <Suspense fallback={null}>
            <Scene
              {...{ journey, skill, egg }}
              start={() => go(1)}
              fail={() => set(true)}
            />
          </Suspense>
        </Boundary>
      )}
      <main>
        <Hero />
        {content.map((child, i) => (
          <section key={i} id={"s" + (i + 1)} tabIndex={-1}>
            <article>{child}</article>
          </section>
        ))}
      </main>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
