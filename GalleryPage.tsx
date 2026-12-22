import { useLayoutEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Maximize2,
  X,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { pictures, city, projects } from "./inventory";
import "./gallery.css";

const src = (key: string) => "./" + key + ".webp";
const notes: Record<string, string> = {
  facade: "Timber soffits catch the light above a line of planted balconies.",
  walk: "A terracotta screen casts a shifting pattern of light across the shaded benches.",
  room: "Warm timber and low lighting frame the last blue light over the water.",
  sky: "Stacked terraces open out towards the hills and the bay.",
  garden:
    "A paved path winds through flowering borders beneath the tree canopy.",
  terrace:
    "The living space continues outside, with a quiet place to sit above the coast.",
  tower: "An evening view of The Horizon, framed by palms.",
  "grove-close":
    "Filtered daylight falls across the dining table and woven chairs.",
};
const plates = [
  ...pictures,
  ["tower", "The Horizon at twilight", "Architecture"],
  ["grove-close", "A garden dining room", "Interiors"],
];
const stages = [
  ["Architectural Vision", "study-0"],
  ["Design and Planning", "study-1"],
  ["Structural Form", "study-2"],
  ["Exterior Architecture", "study-3"],
  ["Landscaped Spaces", "garden"],
  ["Interior Craftsmanship", "grove-close"],
  ["Everyday Living", "terrace"],
];
const number = (n: number) => String(n + 1).padStart(2, "0");
type Open = (key: string, group?: string[][]) => void;
function Photograph({
  id,
  priority = false,
}: {
  id: string;
  priority?: boolean;
}) {
  const study = id.startsWith("study-");
  return (
    <img
      src={src(id)}
      srcSet={
        study ? undefined : src(id + "-sm") + " 800w, " + src(id) + " 1600w"
      }
      sizes="100vw"
      alt={
        plates.find((row) => row[0] === id)?.[1] ||
        stages.find((row) => row[1] === id)?.[0]
      }
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
    />
  );
}
function GalleryHero({ open }: { open: Open }) {
  return (
    <section className="folio-hero">
      <button
        className="folio-cover"
        aria-label="Enlarge courtyard walk"
        onClick={() => open("walk")}
      >
        <Photograph id="walk" priority />
      </button>
      <div className="folio-intro">
        <span className="folio-label">
          Avara Builders &nbsp; / &nbsp; Gallery
        </span>
        <h1>
          Spaces That
          <br />
          <i>Tell a Story</i>
        </h1>
        <p>
          Discover the architecture, craftsmanship and thoughtfully designed
          spaces behind the Avara experience.
        </p>
      </div>
      <div className="folio-base">
        <button
          onClick={() =>
            document.querySelector(".folio-story")?.scrollIntoView({
              behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "instant"
                : "smooth",
            })
          }
        >
          <ArrowDown /> Explore the gallery
        </button>
        <button onClick={() => open("walk")}>
          The Grove <span>Courtyard walk</span>
          <Maximize2 size={17} />
        </button>
      </div>
    </section>
  );
}
function ArchitecturalStory({ open }: { open: Open }) {
  const [active, set] = useState(0),
    root = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      "(min-width: 900px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)",
      () => {
        const trigger = ScrollTrigger.create({
          trigger: root.current,
          start: "top 12%",
          end: "bottom 95%",
          onUpdate: (t) => set(Math.min(6, Math.floor(t.progress * 7))),
        });
        return () => trigger.kill();
      },
    );
    return () => mm.revert();
  }, []);
  const [title, key] = stages[active];
  return (
    <section className="folio-story" ref={root}>
      <div className="folio-study">
        <div>
          <span className="folio-label">Design studies</span>
          <h2>
            From Vision to <i>Living Spaces</i>
          </h2>
          <div className="folio-steps">
            {stages.map(([name], i) => (
              <button
                key={name}
                aria-pressed={active === i}
                onClick={() => set(i)}
              >
                <span>{number(i)}</span>
                {name}
              </button>
            ))}
          </div>
        </div>
        <div className="folio-drawing">
          <button
            onClick={() =>
              open(
                key,
                stages.map(([name, id]) => [id, name]),
              )
            }
            aria-label={"Enlarge " + title}
          >
            {stages.map(([, id], i) => (
              <span key={id} aria-hidden={i !== active}>
                <Photograph id={id} />
              </span>
            ))}
            <svg viewBox="0 0 400 400" aria-hidden="true" key={active}>
              <path
                pathLength="1"
                d="M4 380H396 M24 394V6 M376 394V6 M4 20H396"
              />
              {active < 4 && (
                <g className="folio-lines">
                  <path
                    pathLength="1"
                    d="M107 277V51L202 19 294 48V283L209 347 107 277 M209 347V86L107 51 M209 86L294 48"
                  />
                  {Array.from({ length: 9 }, (_, i) => (
                    <path
                      key={i}
                      pathLength="1"
                      d={`M107 ${51 + i * 25} L209 ${86 + i * 29} L294 ${48 + i * 26}`}
                    />
                  ))}
                </g>
              )}
            </svg>
          </button>
          <div aria-live="polite">
            {number(active)} / 07 &nbsp; — &nbsp; {title}
            <Maximize2 size={15} />
          </div>
        </div>
      </div>
    </section>
  );
}
function Plate({
  id,
  open,
  group,
}: {
  id: string;
  open: Open;
  group?: string[][];
}) {
  const [key, title] = plates.find((row) => row[0] === id)!;
  return (
    <button className="folio-plate" onClick={() => open(key, group)}>
      <span className="folio-image" data-image={id}>
        <Photograph id={key} />
        <span>
          Explore <ArrowUpRight size={16} />
        </span>
      </span>
      <span className="folio-caption">
        {title}
        <ArrowUpRight size={18} />
      </span>
    </button>
  );
}
function Collection({ open }: { open: Open }) {
  const [category, set] = useState("All");
  const grid = useRef<HTMLDivElement>(null);
  const previousHeight = useRef(0);
  useLayoutEffect(() => {
    if (!previousHeight.current) return;
    const target = grid.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      ScrollTrigger.refresh();
      return;
    }
    const tween = gsap.fromTo(
      target,
      { height: previousHeight.current, overflow: "hidden" },
      {
        height: target.offsetHeight,
        duration: 0.48,
        ease: "power3.out",
        clearProps: "height,overflow",
        onComplete: () => ScrollTrigger.refresh(),
      },
    );
    return () => {
      tween.kill();
    };
  }, [category]);
  const group = pictures.filter(
    (row) => category === "All" || row[2] === category,
  );
  return (
    <section className="folio-collection">
      <div className="folio-head">
        <div>
          <span className="folio-label">Concept imagery</span>
          <h2>Selected views</h2>
        </div>
        <div className="tabs" role="group" aria-label="Filter gallery">
          {["All", "Architecture", "Gardens", "Interiors"].map((c) => (
            <button
              key={c}
              aria-pressed={category === c}
              onClick={() => {
                previousHeight.current = grid.current!.offsetHeight;
                set(c);
              }}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      <div
        className="folio-grid"
        ref={grid}
        key={category}
        aria-label={category + " views"}
      >
        {group.map(([id]) => (
          <Plate key={id} id={id} open={open} group={group} />
        ))}
      </div>
    </section>
  );
}
function ProjectShowcase({ open }: { open: Open }) {
  const project = projects.find((p) => p.id === "horizon")!;
  return (
    <section className="folio-project">
      <button
        className="folio-feature"
        onClick={() => open("tower")}
        aria-label="Enlarge The Horizon"
      >
        <Photograph id="tower" />
        <Maximize2 size={20} />
      </button>
      <div>
        <span className="folio-label">
          {project.name} &nbsp; / &nbsp; {city}
        </span>
        <h2>
          Architecture Beyond <i>Expectations</i>
        </h2>
        <p>{project.detail}</p>
        <Link to={"/projects/" + project.id}>
          Explore Project <ArrowUpRight size={18} />
        </Link>
      </div>
    </section>
  );
}
function Essay({ interior = false, open }: { interior?: boolean; open: Open }) {
  return (
    <section className={"folio-essay" + (interior ? " inside" : "")}>
      <div>
        <span className="folio-label">
          {interior ? "Interior craftsmanship" : "Gardens & courtyards"}
        </span>
        <h2>
          {interior ? (
            <>
              Details That Make <i>a Difference</i>
            </>
          ) : (
            <>
              Designed Around <i>Better Living</i>
            </>
          )}
        </h2>
        <p>
          {interior
            ? "Woven chairs, timber panelling and pools of lamplight give each room its own texture. Beyond the glass, the balcony opens to the evening sky."
            : "The garden path turns under a canopy of trees. Along the courtyard, built-in benches offer a shaded spot to pause in the afternoon light."}
        </p>
      </div>
      {(interior ? ["grove-close", "room", "terrace"] : ["garden", "walk"]).map(
        (id) => (
          <Plate key={id} id={id} open={open} />
        ),
      )}
    </section>
  );
}
type Selection = { group: string[][]; index: number };
function Lightbox({
  selection,
  close,
}: {
  selection: Selection;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null),
    start = useRef([0, 0]);
  const { group } = selection;
  const [index, set] = useState(selection.index);
  const [id, title] = group[index];
  const step = (d: number) => set((i) => (i + d + group.length) % group.length);
  useLayoutEffect(() => {
    const el = dialog.current!;
    el.showModal();
    // Chromium may suppress the click following a fast horizontal swipe.
    // Dispatch a stationary tap once, leaving mouse and keyboard clicks native.
    function tap(e: TouchEvent) {
      const button =
        e.target instanceof Element ? e.target.closest("button") : null;
      if (!button || !e.cancelable || e.touches.length) return;
      const t = e.changedTouches[0];
      if (
        Math.hypot(t.clientX - start.current[0], t.clientY - start.current[1]) >
        10
      )
        return;
      e.preventDefault();
      button.click();
    }
    el.addEventListener("touchend", tap, { passive: false });
    return () => {
      el.removeEventListener("touchend", tap);
      el.close();
    };
  }, []);
  return (
    <dialog
      className="folio-viewer"
      ref={dialog}
      aria-label="Gallery viewer"
      onClose={close}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
      onTouchStart={(e) => {
        const t = e.touches[0];
        start.current = [t.clientX, t.clientY];
      }}
      onTouchEnd={(e) => {
        const t = e.changedTouches[0],
          dx = t.clientX - start.current[0];
        if (
          Math.abs(dx) > 50 &&
          Math.abs(dx) > Math.abs(t.clientY - start.current[1])
        )
          step(dx < 0 ? 1 : -1);
      }}
    >
      <div>
        <span>
          {number(index)} &nbsp; / &nbsp; {number(group.length - 1)}
        </span>
        <button
          aria-label="Close gallery"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
      </div>
      <img key={id} src={src(id)} alt={title} />
      <div>
        <div aria-live="polite">
          <h3>{title}</h3>
          <p>
            {notes[id] || "Architectural study · Illustrative design sequence"}
          </p>
        </div>
        <button aria-label="Previous image" onClick={() => step(-1)}>
          <ArrowLeft />
        </button>
        <button aria-label="Next image" onClick={() => step(1)}>
          <ArrowRight />
        </button>
      </div>
    </dialog>
  );
}
export default function GalleryPage() {
  const root = useRef<HTMLDivElement>(null);
  const [selection, set] = useState<Selection | null>(null);
  const open: Open = (key, group = plates) =>
    set({ group, index: group.findIndex((row) => row[0] === key) });
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        desktop: "(min-width: 800px)",
      },
      (ctx) => {
        if (!ctx.conditions?.motion) return;
        const scope = gsap.utils.selector(root);
        gsap.from(scope(".folio-intro > *"), {
          y: 26,
          opacity: 0,
          stagger: 0.12,
          duration: 0.96,
          ease: "power3.out",
        });
        if (ctx.conditions.desktop)
          gsap.to(scope(".folio-cover img"), {
            yPercent: 8,
            ease: "none",
            scrollTrigger: {
              trigger: scope(".folio-hero")[0],
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });
        for (const el of scope("h2,.folio-feature,.folio-essay .folio-plate")) {
          const mask = el.tagName !== "H2" && ctx.conditions.desktop;
          gsap.from(el, {
            ...(mask
              ? { clipPath: "inset(0 0 16% 0)" }
              : { y: 16, opacity: 0.35 }),
            ease: "power3.out",
            duration: 0.86,
            scrollTrigger: { trigger: el, start: "top 94%", once: true },
          });
        }
      },
      root,
    );
    return () => mm.revert();
  }, []);
  return (
    <div className="folio" ref={root}>
      <GalleryHero open={open} />
      <ArchitecturalStory open={open} />
      <Collection open={open} />
      <ProjectShowcase open={open} />
      <Essay open={open} />
      <Essay open={open} interior />
      <section className="folio-close">
        <h2>
          Discover Your <i>Next Chapter</i>
        </h2>
        <p>
          Explore thoughtfully designed spaces and discover the Avara
          experience.
        </p>
        <Link to="/contact">
          Contact Our Team <ArrowUpRight size={18} />
        </Link>
      </section>
      {selection && <Lightbox selection={selection} close={() => set(null)} />}
    </div>
  );
}
