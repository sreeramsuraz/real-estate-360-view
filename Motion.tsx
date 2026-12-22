import React, {
  useRef,
  useState,
  useLayoutEffect,
  lazy,
  Suspense,
  useCallback,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
const Scene = lazy(() => import("./Scene"));
export type Driver = {
  progress: number;
  x: number;
  y: number;
  active: boolean;
  draw?: () => void;
};
const makeDriver = (): Driver => ({ progress: 0, x: 0, y: 0, active: false });
class Boundary extends React.Component<
  React.PropsWithChildren,
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
function Model({ driver, url }: { driver: Driver; url?: string }) {
  const node = useRef<HTMLDivElement>(null);
  const [mount, set] = useState(false),
    [visible, show] = useState(false);
  const fail = useCallback(() => {
    show(false);
    set(false);
  }, []);
  const ready = useCallback(() => show(true), []);
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      "(min-width:961px) and (prefers-reduced-motion:no-preference)",
      () => {
        if (
          !window.WebGL2RenderingContext ||
          (navigator as Navigator & { connection?: { saveData: boolean } })
            .connection?.saveData
        )
          return;
        const observer = new IntersectionObserver(
          ([entry]) => {
            driver.active = entry.isIntersecting;
            if (driver.active) {
              set(true);
              driver.draw?.();
            }
          },
          { rootMargin: "160px" },
        );
        observer.observe(node.current!);
        return () => {
          observer.disconnect();
          driver.active = false;
          fail();
        };
      },
    );
    return () => mm.revert();
  }, [driver, fail]);
  return (
    <div
      ref={node}
      aria-hidden
      className={"model " + (visible ? "rendered" : "")}
    >
      {mount && (
        <Boundary>
          <Suspense fallback={null}>
            <Scene driver={driver} ready={ready} fail={fail} url={url} />
          </Suspense>
        </Boundary>
      )}
    </div>
  );
}
export function HeroMedia({
  children,
  first,
}: {
  children: React.ReactNode;
  first: boolean;
}) {
  const node = useRef<HTMLDivElement>(null),
    driver = useRef(makeDriver()).current;
  const url = import.meta.env.VITE_HERO_MODEL;
  useLayoutEffect(() => {
    const el = node.current!,
      mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion:no-preference) and (pointer:fine)", () => {
      const move = (x: number, y: number) =>
        gsap.to(driver, {
          x,
          y,
          duration: 0.85,
          overwrite: "auto",
          ease: "power3.out",
          onUpdate() {
            gsap.set(el, {
              xPercent: -driver.x * 0.85,
              yPercent: -driver.y * 0.65,
            });
            if (driver.active) driver.draw?.();
          },
        });
      const parent = el.closest(".frame")!;
      function pointer(e: Event) {
        const rect = parent.getBoundingClientRect();
        move(
          (((e as PointerEvent).clientX - rect.left) / rect.width) * 2 - 1,
          (((e as PointerEvent).clientY - rect.top) / rect.height) * 2 - 1,
        );
      }
      const reset = () => {
        move(0, 0);
      };
      parent.addEventListener("pointermove", pointer);
      parent.addEventListener("pointerleave", reset);
      const trigger = ScrollTrigger.create({
        trigger: parent,
        start: "top top",
        end: "bottom top",
        onUpdate: (s) => {
          driver.progress = s.progress;
          if (driver.active) driver.draw?.();
        },
      });
      return () => {
        trigger.kill();
        gsap.killTweensOf(driver);
        parent.removeEventListener("pointermove", pointer);
        parent.removeEventListener("pointerleave", reset);
        gsap.set(el, { clearProps: "transform" });
      };
    });
    return () => mm.revert();
  }, [driver]);
  return (
    <div ref={node} className="heroMedia">
      {children}
      {first && url && <Model driver={driver} url={url} />}
    </div>
  );
}
const stages = ["Outline", "Structure", "Materials", "Finished form"];
export function Vision({ children }: { children: React.ReactNode }) {
  const node = useRef<HTMLElement>(null),
    driver = useRef(makeDriver()).current;
  const [phase, change] = useState(3);
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion:no-preference)", () => {
      const el = node.current!;
      const t = gsap.fromTo(
        driver,
        { progress: 0 },
        {
          progress: 1,
          ease: "none",
          scrollTrigger: {
            trigger: el.querySelector(".study"),
            start: "top 82%",
            end: "bottom 72%",
            scrub: 0.28,
          },
          onUpdate() {
            const p = driver.progress;
            if (driver.active) driver.draw?.();
            change(p < 0.16 ? 0 : p < 0.45 ? 1 : p < 0.86 ? 2 : 3);
            el.style.setProperty("--built", p * 100 + "%");
          },
        },
      );
      return () => {
        t.kill();
        change(3);
        el.style.removeProperty("--built");
      };
    });
    return () => mm.revert();
  }, [driver]);
  return (
    <section ref={node} className="vision">
      <div
        className="study"
        role="img"
        aria-label="Concept model of two apartment buildings with screened balconies and a garden podium"
      >
        <img
          className="studyPoster"
          key={phase}
          loading="lazy"
          src={"./study-" + phase + ".webp"}
          alt=""
        />
        <Model driver={driver} />
      </div>
      <div className="visionCopy">
        <small>Architectural study · Concept</small>
        <h2>
          From vision
          <br />
          to reality.
        </h2>
        <p>
          Follow the design from the first outline to the finished façade, floor
          by floor.
        </p>
        <div className="progressLine" />
        <div className="phase">
          <span>0{phase + 1} / 04</span>
          {stages[phase]}
        </div>
        {children}
      </div>
    </section>
  );
}
export function editorialMotion() {
  const reveal = (selector: string, from: gsap.TweenVars) => {
    gsap.utils.toArray<HTMLElement>(selector).forEach((el) => {
      gsap.from(el, {
        duration: 0.86,
        ease: "power3.out",
        ...from,
        scrollTrigger: { trigger: el, start: "top 94%", once: true },
      });
    });
  };
  reveal(".story .mask", { clipPath: "inset(0 8% 0 0)" });
  reveal(".story h2,.contact h2", { y: 20, opacity: 0.45 });
  reveal(".portfolio .choices", { x: -14, opacity: 0.6 });
  reveal(".legacy .mask", { clipPath: "inset(6% 0 0 0)" });
  reveal("form,.foot", { y: 14, opacity: 0.65 });
  gsap.utils
    .toArray<HTMLElement>(".life>div+div")
    .forEach((el) =>
      gsap.fromTo(
        el,
        { y: 16 },
        {
          y: -12,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      ),
    );
}
