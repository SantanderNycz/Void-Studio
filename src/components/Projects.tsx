import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projects } from "../content";
import { useLanguage } from "../LanguageContext";

gsap.registerPlugin(ScrollTrigger);

const GOLD = "#c9a96e";

export default function Projects() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();

  // Which panel is expanded. Defaults to the first project.
  const [active, setActive] = useState(0);

  // Heading reveal on scroll (unchanged motion language)
  useLayoutEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) {
      gsap.set(headingRef.current, { opacity: 1, y: 0 });
      return;
    }
    const ctx = gsap.context(() => {
      gsap.set(headingRef.current, { opacity: 0, y: 40 });
      gsap.to(headingRef.current, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          toggleActions: "play none none none",
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="projetos"
      style={{
        backgroundColor: "#0a0a0a",
        padding: "clamp(4rem, 8vw, 8rem) clamp(1.5rem, 5vw, 5.5rem)",
      }}
    >
      <div
        ref={headingRef}
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          marginBottom: "clamp(2.5rem, 4vw, 4rem)",
          opacity: 0,
        }}
      >
        <h2
          style={{
            fontFamily: '"Syne", sans-serif',
            fontWeight: 800,
            fontSize: "clamp(1.6rem, 3vw, 3rem)",
            letterSpacing: "-0.03em",
            color: "#f5f0e8",
            margin: 0,
          }}
        >
          {t.projects.heading}
        </h2>
        <span
          style={{
            fontFamily: '"Onest", sans-serif',
            fontSize: "0.7rem",
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#4a4a4a",
          }}
        >
          ({projects.length.toString().padStart(2, "0")}) {t.projects.label}
        </span>
      </div>

      <div
        className="pa-row"
        onMouseLeave={() => setActive(0)}
      >
        {projects.map((project, i) => {
          const isActive = i === active;
          return (
            <a
              key={project.id}
              className={`pa-panel${isActive ? " is-active" : ""}`}
              style={{ ["--g" as string]: isActive ? 9 : 1 }}
              href={project.url ?? "#"}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${project.name} — ${project.category}, ${project.year}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
            >
              {/* Cover — revealed when the panel is expanded */}
              {project.image && (
                <img
                  className="pa-cover"
                  src={project.image}
                  alt={`Screenshot do projeto ${project.name}`}
                  loading="lazy"
                  decoding="async"
                />
              )}
              <span className="pa-shade" aria-hidden="true" />

              {/* Collapsed state — number + vertical title */}
              <span className="pa-collapsed" aria-hidden={isActive}>
                <span className="pa-num">{project.id}</span>
                <span className="pa-vtitle">{project.name}</span>
              </span>

              {/* Expanded state — tags, title, meta */}
              <span className="pa-expanded" aria-hidden={!isActive}>
                <span className="pa-tags">
                  <span className="pa-chip">{project.category}</span>
                  <span className="pa-chip pa-chip--ghost">{project.year}</span>
                </span>
                <span className="pa-foot">
                  <span className="pa-title">{project.name}</span>
                  {t.projects.items[i]?.description && (
                    <span className="pa-desc">
                      {t.projects.items[i].description}
                    </span>
                  )}
                </span>
                <span className="pa-open" aria-hidden="true">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M7 17 17 7" />
                    <path d="M7 7h10v10" />
                  </svg>
                </span>
              </span>
            </a>
          );
        })}
      </div>

      <style>{`
        .pa-row {
          display: flex;
          gap: 8px;
          height: clamp(360px, 58vh, 540px);
          width: 100%;
        }

        .pa-panel {
          position: relative;
          flex: var(--g, 1) 1 0;
          min-width: 52px;
          overflow: hidden;
          border-radius: 8px;
          background: #121110;
          border: 1px solid rgba(245, 240, 232, 0.10);
          text-decoration: none;
          color: inherit;
          cursor: pointer;
          outline: none;
          transition: flex-grow 0.55s cubic-bezier(0.76, 0, 0.24, 1),
            border-color 0.3s ease;
        }
        .pa-panel.is-active { border-color: rgba(201, 169, 110, 0.45); }
        .pa-panel:focus-visible {
          outline: 2px solid ${GOLD};
          outline-offset: 3px;
        }

        /* Cover */
        .pa-cover {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: top center;
          opacity: 0;
          transform: scale(1.04);
          transition: opacity 0.5s ease, transform 0.7s ease;
        }
        .pa-panel.is-active .pa-cover { opacity: 1; transform: scale(1); }
        .pa-shade {
          position: absolute;
          inset: 0;
          opacity: 0;
          transition: opacity 0.5s ease;
          background: linear-gradient(
            to top,
            rgba(10, 10, 10, 0.88) 0%,
            rgba(10, 10, 10, 0.25) 42%,
            rgba(10, 10, 10, 0.55) 100%
          );
        }
        .pa-panel.is-active .pa-shade { opacity: 1; }

        /* Collapsed */
        .pa-collapsed {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 1.1rem 0 1.4rem;
          opacity: 1;
          transition: opacity 0.3s ease;
        }
        .pa-panel.is-active .pa-collapsed {
          opacity: 0;
          pointer-events: none;
        }
        .pa-num {
          font-family: "Syne", sans-serif;
          font-weight: 600;
          font-size: 0.72rem;
          letter-spacing: 0.1em;
          color: ${GOLD};
        }
        .pa-vtitle {
          margin-top: auto;
          writing-mode: vertical-rl;
          transform: rotate(180deg);
          font-family: "Syne", sans-serif;
          font-weight: 700;
          font-size: clamp(0.85rem, 1.1vw, 1.05rem);
          letter-spacing: 0.01em;
          color: #e9e2d6;
          white-space: nowrap;
        }

        /* Expanded */
        .pa-expanded {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: clamp(1.2rem, 2vw, 1.8rem);
          opacity: 0;
          transition: opacity 0.4s ease 0.1s;
        }
        .pa-panel.is-active .pa-expanded { opacity: 1; }
        .pa-tags { display: flex; gap: 0.5rem; flex-wrap: wrap; }
        .pa-chip {
          font-family: "Onest", sans-serif;
          font-size: 0.66rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #0a0a0a;
          background: ${GOLD};
          padding: 0.34rem 0.7rem;
          border-radius: 999px;
          white-space: nowrap;
        }
        .pa-chip--ghost {
          color: #e9e2d6;
          background: rgba(245, 240, 232, 0.12);
          backdrop-filter: blur(4px);
        }
        .pa-foot { display: flex; flex-direction: column; gap: 0.6rem; max-width: 34ch; }
        .pa-title {
          font-family: "Syne", sans-serif;
          font-weight: 800;
          letter-spacing: -0.02em;
          line-height: 0.98;
          font-size: clamp(1.7rem, 3vw, 2.8rem);
          color: #ffffff;
        }
        .pa-desc {
          font-family: "Onest", sans-serif;
          font-size: clamp(0.8rem, 1vw, 0.92rem);
          line-height: 1.5;
          color: rgba(245, 240, 232, 0.82);
        }
        .pa-open {
          position: absolute;
          top: clamp(1.2rem, 2vw, 1.8rem);
          right: clamp(1.2rem, 2vw, 1.8rem);
          width: 38px;
          height: 38px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: rgba(10, 10, 10, 0.55);
          border: 1px solid rgba(245, 240, 232, 0.3);
          color: #fff;
          backdrop-filter: blur(4px);
          transition: background 0.25s ease, color 0.25s ease;
        }
        .pa-panel.is-active:hover .pa-open { background: ${GOLD}; color: #0a0a0a; border-color: ${GOLD}; }

        /* Mobile — vertical accordion */
        @media (max-width: 767px) {
          .pa-row { flex-direction: column; height: auto; gap: 10px; }
          .pa-panel {
            flex: 0 0 auto;
            min-width: 0;
            height: 72px;
            transition: height 0.5s cubic-bezier(0.76, 0, 0.24, 1),
              border-color 0.3s ease;
          }
          .pa-panel.is-active { height: clamp(300px, 64vw, 380px); }
          .pa-collapsed {
            flex-direction: row;
            align-items: center;
            gap: 0.9rem;
            padding: 0 1.2rem;
          }
          .pa-vtitle {
            writing-mode: horizontal-tb;
            transform: none;
            margin-top: 0;
            font-size: 1.05rem;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .pa-panel { transition: opacity 0.2s ease, border-color 0.2s ease; }
          .pa-cover {
            transition: opacity 0.2s ease;
            transform: none;
          }
          .pa-panel.is-active .pa-cover { transform: none; }
          .pa-shade, .pa-collapsed, .pa-expanded { transition: opacity 0.2s ease; }
        }
      `}</style>
    </section>
  );
}
