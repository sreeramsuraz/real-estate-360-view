import { useEffect, useRef, useState } from "react";
import * as T from "three";
import {
  X,
  Play,
  Pause,
  ArrowUp,
  RotateCcw,
  Minus,
  Plus,
  Move3d,
} from "lucide-react";
import type { Flat } from "./data";
import { furnished } from "./home";
import { landscape } from "./estate";
import { entrance } from "./Entry";
import { Bearing } from "./Bearing";
import { point } from "./route";

type Options = {
  flat: Flat | null;
  block?: string;
  close: () => void;
  choose: (tower: string) => void;
};
type Action = (type: string, value?: number) => void;
const clamp = T.MathUtils.clamp;
const angle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
export default function Visit({ flat, block, close, choose }: Options) {
  const dial = useRef<HTMLDivElement>(null);
  const [entering, setEntering] = useState(false);
  const modal = useRef<HTMLDialogElement>(null),
    host = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState("Preparing the view…"),
    [rooms, setRooms] = useState<string[]>([]),
    [current, setCurrent] = useState(-1),
    [playing, setPlaying] = useState(false);
  const [pausedView, setPausedView] = useState(false);
  const send = useRef<Action>(() => {});
  const pick = useRef(choose);
  pick.current = choose;
  useEffect(() => {
    const dialog = modal.current!,
      el = host.current!;
    dialog.showModal();
    let disposed = false,
      frame = 0;
    const clean: (() => void)[] = [];
    const controller = new AbortController(),
      opts = { signal: controller.signal };
    async function init() {
      const renderer = new T.WebGLRenderer({
        antialias: false,
        powerPreference: "high-performance",
      });
      const canvas = renderer.domElement;
      clean.push(() => {
        renderer.dispose();
        renderer.forceContextLoss();
        canvas.remove();
      });
      const gl = renderer.getContext(),
        debug = gl.getExtension("WEBGL_debug_renderer_info");
      const software =
        debug &&
        /swiftshader|llvmpipe|basic render driver/i.test(
          gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),
        );
      renderer.shadowMap.enabled = !software;
      renderer.shadowMap.type = T.PCFShadowMap;
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = true;
      const scene = new T.Scene(),
        camera = new T.PerspectiveCamera(62, 1, 0.038, 800);
      const outside = !flat;
      const world = await landscape(scene, outside, flat?.level ?? 0, block);
      if (disposed) {
        world.dispose();
        return;
      }
      clean.push(world.dispose);
      const mirror = flat?.pos === 2 || flat?.pos === 3;
      const home = flat ? furnished(scene, flat.beds === 3, mirror) : null;
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const entry =
        home && flat
          ? entrance(scene, mirror ? home.w - home.entryX : home.entryX, flat.code, mirror)
          : null;
      if (entry) clean.push(entry.dispose);
      let entering = !!entry && !reduced,
        enterAt: number | null = null,
        lastStep = 0;
      setEntering(entering);
      entry?.swing(entering ? 0 : 1);
      if (home && software) home.fill.intensity = 3;
      if (home) clean.push(home.dispose);
      const nav = home?.nav,
        stops = nav?.stops ?? [];
      setRooms(stops.map((r) => r.name));
      const pos = stops[0]?.p.clone() ?? point(0, 0);
      let yaw = 0,
        pitch = outside ? 0.29 : -0.13,
        aimYaw = yaw,
        aimPitch = pitch;
      let zoom = 1,
        aimZoom = 1,
        radius = 105,
        auto = false,
        held = false,
        paused = false;
      let distance = 0,
        speed = 0,
        goal = -1,
        dwell = 0,
        guided = false,
        manualLook = false,
        dirty = true;
      let route:
        ReturnType<NonNullable<typeof nav>["path"]>[number] | undefined;
      const keys = new Set<string>(),
        velocity = point(0, 0);
      function finishEntry() {
        if (!entry || !nav) return;
        entering = false;
        setEntering(false);
        entry.swing(1);
        pos.set(stops[0].p.x, 8.3);
        aimPitch = pitch = -0.085;
        aimYaw = yaw = 0;
        dirty = true;
      }
      function travel(end: T.Vector2, index = -1) {
        if (!nav) return;
        route = nav.path(pos, end)[0];
        if (!route) {
          stop();
          return;
        }
        distance = 0;
        goal = index;
        dwell = 0;
        paused = false;
        setPausedView(false);
        manualLook = false;
        setCurrent(index);
        setPlaying(!!route);
        dirty = true;
      }
      function stop() {
        route = undefined;
        guided = false;
        dwell = 0;
        goal = -1;
        paused = false;
        setPausedView(false);
        speed = 0;
        setPlaying(false);
        setCurrent(-1);
      }
      function act(type: string, n = 0) {
        dirty = true;
        if (type === "replay" && entry) {
          stop();
          clearKeys();
          manualLook = false;
          entering = true;
          enterAt = null;
          setEntering(true);
          entry.swing(0);
          return;
        }
        if (entering) finishEntry();
        if (type === "room") {
          guided = false;
          travel(stops[n].p, n);
        }
        if (type === "walk") {
          held = !!n;
          if (held) stop();
        }
        if (type === "zoom") aimZoom = clamp(aimZoom * n, 0.65, 1.65);
        if (type === "reset") {
          aimYaw = yaw - angle(yaw);
          aimPitch = 0.29;
          aimZoom = 1;
          auto = false;
          setPlaying(false);
        }
        if (type === "toggle") {
          if (outside) {
            auto = !auto;
            setPlaying(auto);
          } else if (route || dwell > 0) {
            paused = !paused;
            setPlaying(!paused);
            setPausedView(paused);
          } else {
            guided = true;
            travel(stops[1].p, 1);
          }
        }
      }
      send.current = act;
      const resize = () => {
        const w = el.clientWidth,
          h = el.clientHeight;
        if (!w || !h) return;
        camera.aspect = w / h;
        camera.fov = outside ? 42 : clamp(75 - camera.aspect * 10, 52, 73);
        radius = Math.max(
          108,
          54 / (Math.tan((Math.PI * camera.fov) / 360) * camera.aspect) + 16,
        );
        if (outside && radius > 180) {
          camera.fov = T.MathUtils.radToDeg(
            2 * Math.atan(54 / (164 * camera.aspect)),
          );
          radius = 180;
        }
        if (outside && block)
          radius = Math.max(
            73,
            18 / (Math.tan((camera.fov * Math.PI) / 360) * camera.aspect) + 10,
          );
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(
          Math.min(
            devicePixelRatio,
            1.35,
            Math.sqrt((software ? 215000 : 1030000) / (w * h)),
          ),
        );
        renderer.setSize(w, h);
        dirty = true;
      };
      const observer = new ResizeObserver(resize);
      observer.observe(el);
      clean.push(() => observer.disconnect());
      el.appendChild(canvas);
      resize();
      const clearKeys = () => {
        held = false;
        keys.clear();
        velocity.set(0, 0);
      };
      window.addEventListener("blur", clearKeys, opts);
      document.addEventListener("visibilitychange", clearKeys, opts);
      document.addEventListener(
        "keydown",
        (e) => {
          if (
            ![
              "KeyW",
              "KeyS",
              "KeyA",
              "KeyD",
              "ArrowUp",
              "ArrowDown",
              "ArrowLeft",
              "ArrowRight",
            ].includes(e.code) ||
            e.altKey ||
            e.ctrlKey ||
            e.metaKey
          )
            return;
          e.preventDefault();
          if (entering) finishEntry();
          keys.add(e.code);
          if (outside) {
            auto = false;
            setPlaying(false);
          } else if (!["ArrowLeft", "ArrowRight"].includes(e.code)) stop();
        },
        opts,
      );
      document.addEventListener("keyup", (e) => keys.delete(e.code), opts);
      const pointers = new Map<number, T.Vector2>();
      let origin = point(0, 0),
        drag = false,
        pinch = 0;
      canvas.onpointerdown = (e) => {
        if (entering) {
          finishEntry();
          return;
        }
        canvas.setPointerCapture(e.pointerId);
        origin = point(e.clientX, e.clientY);
        pointers.set(e.pointerId, origin.clone());
        drag = pointers.size > 1;
        if (drag) {
          const [a, b] = Array.from(pointers.values());
          pinch = a.distanceTo(b);
        }
      };
      canvas.onpointermove = (e) => {
        const prev = pointers.get(e.pointerId);
        if (!prev) return;
        const here = point(e.clientX, e.clientY);
        if (!drag && here.distanceTo(origin) < 4) return;
        drag = true;
        dirty = true;
        manualLook = true;
        if (!outside && guided) stop();
        if (outside) {
          auto = false;
          setPlaying(false);
        }
        if (pointers.size > 1) {
          prev.copy(here);
          const [a, b] = Array.from(pointers.values()),
            d = a.distanceTo(b);
          if (outside && pinch > 0) act("zoom", d / pinch);
          pinch = d;
          return;
        }
        const k = 3.5 / Math.max(canvas.clientWidth, 500);
        aimYaw -= (here.x - prev.x) * k;
        aimPitch = clamp(
          aimPitch + (here.y - prev.y) * k,
          outside ? 0.08 : -1.1,
          outside ? 0.88 : 1.1,
        );
        prev.copy(here);
      };
      canvas.onpointercancel = (e) => pointers.delete(e.pointerId);
      canvas.onpointerup = (e) => {
        if (!pointers.has(e.pointerId)) return;
        pointers.delete(e.pointerId);
        if (drag || pointers.size) return;
        const r = canvas.getBoundingClientRect(),
          ray = new T.Raycaster();
        ray.setFromCamera(
          point(
            ((e.clientX - r.left) / r.width) * 2 - 1,
            1 - ((e.clientY - r.top) / r.height) * 2,
          ),
          camera,
        );
        if (outside) {
          const hit = ray.intersectObjects(world.picks, false)[0];
          if (hit) pick.current(hit.object.userData.tower);
        } else if (home && ray.ray.direction.y < -0.06) {
          const p = ray.ray.intersectPlane(
            new T.Plane(new T.Vector3(0, 1, 0), -0.02),
            new T.Vector3(),
          );
          if (p && p.x >= 0 && p.x <= home.w && p.z >= 0 && p.z <= 9.6) {
            guided = false;
            travel(point(mirror ? home.w - p.x : p.x, p.z));
          }
        }
      };
      canvas.onwheel = (e) => {
        e.preventDefault();
        if (outside) act("zoom", Math.exp(-e.deltaY * 0.001));
      };
      canvas.addEventListener(
        "webglcontextlost",
        () => {
          if (!disposed)
            setStatus("3D view interrupted. Close and reopen to try again.");
        },
        opts,
      );
      function face(v: T.Vector2) {
        if (v.lengthSq() > 0.0001)
          aimYaw += angle(Math.atan2((mirror ? 1 : -1) * v.x, -v.y) - aimYaw);
      }
      const down = (...codes: string[]) => +codes.some((k) => keys.has(k));
      let last = performance.now(),
        samples = 0,
        elapsed = 0,
        rendered = 0;
      const strideOffset = new T.Vector2();
      // Use elapsed time, including on devices which cannot draw every frame.
      const entryDuration = 3050;
      function enter(now: number) {
        if (!entry || !home) return;
        enterAt ??= now;
        const t = clamp((now - enterAt) / entryDuration, 0, 1);
        const follow = T.MathUtils.smootherstep(t, 0.31, 1);
        const approach = T.MathUtils.smootherstep(t, 0, 0.49);
        const step = Math.sin(t * 19) * Math.sin(t * Math.PI);
        entry.swing(t);
        camera.position.set(
          (mirror ? 6 : home.w - 6) +
            (mirror ? -1 : 1) * (0.16 * (1 - approach)) +
            0.011 * step,
          1.59 + 0.017 * step,
          11.19 - 0.64 * approach - 2.25 * follow,
        );
        camera.rotation.set(
          -0.085 - 0.125 * (1 - follow),
          (mirror ? -1 : 1) * 0.055 * (1 - approach),
          0,
          "YXZ",
        );
        home.fill.position.set(
          camera.position.x,
          2.34,
          camera.position.z - 0.47,
        );
        if (t >= 1) {
          finishEntry();
          if (!reduced) {
            guided = true;
            travel(stops[1].p, 1);
          }
        }
      }
      document.addEventListener(
        "visibilitychange",
        () => {
          last = performance.now();
        },
        opts,
      );

      const tick = (now: number) => {
        if (disposed) return;
        const dt = clamp((now - last) / 1000, 0, 0.17);
        if (entering) {
          enter(now);
          dirty = true;
        }
        last = now;
        const turn = down("ArrowLeft") - down("ArrowRight");
        if (turn) {
          aimYaw += turn * dt * 1.3;
          manualLook = true;
          dirty = true;
        }
        if (outside) {
          if (auto) {
            aimYaw += dt * 0.095;
            dirty = true;
          }
          const direction = down("KeyA") - down("KeyD");
          aimYaw += direction * dt * 1.3;
          aimPitch = clamp(
            aimPitch +
              (down("ArrowUp", "KeyW") - down("ArrowDown", "KeyS")) * dt * 0.48,
            0.08,
            0.88,
          );
        } else if (home && nav && !entering) {
          if (home.doors.update(pos.x, pos.y, dt)) dirty = true;
          if (route && !paused) {
            const remain = route.length - distance;
            // Turn toward the next doorway before moving out of a room.
            const headingError = manualLook ? 0 : Math.abs(angle(aimYaw - yaw));
            const stride =
              1.12 * (1 - T.MathUtils.smoothstep(headingError, 0.22, 1.48));
            speed = Math.min(
              Math.max(stride, speed - dt * 1.8),
              speed + dt * 1.15,
              Math.sqrt(Math.max(0, remain * 1.9)),
            );
            distance = Math.min(route.length, distance + speed * dt);
            pos.copy(route.at(distance));
            dirty = true;
            if (!manualLook) {
              const ahead = route.at(distance + 0.86).sub(pos);
              face(ahead);
              if (goal >= 0 && remain < 1.3) {
                const target = stops[goal].look.clone().sub(pos);
                const heading = Math.atan2(
                  (mirror ? 1 : -1) * target.x,
                  -target.y,
                );
                aimYaw +=
                  angle(heading - aimYaw) *
                  T.MathUtils.smootherstep(1 - remain / 1.3, 0, 1);
              }
              aimPitch = goal === stops.length - 1 ? -0.07 : -0.175;
            }
            if (route.length - distance < 0.003) {
              pos.copy(route.at(route.length));
              speed = 0;
              route = undefined;
              if (guided && goal + 1 < stops.length) dwell = 2.35;
              else {
                guided = false;
                setPlaying(false);
              }
            }
          } else if (dwell > 0 && !paused) {
            dwell -= dt;
            if (dwell <= 0) travel(stops[goal + 1].p, goal + 1);
          }
          const forward =
              (held ? 1 : down("KeyW", "ArrowUp")) - down("KeyS", "ArrowDown"),
            side = down("KeyD") - down("KeyA");
          const v = point(
            side * Math.cos(yaw) - forward * Math.sin(yaw),
            -forward * Math.cos(yaw) - side * Math.sin(yaw),
          )
            .normalize()
            .multiplyScalar(1.25);
          if (mirror) v.x *= -1;
          if (route) velocity.set(0, 0);
          else velocity.lerp(v, 1 - Math.exp(-dt * 9));
          if (velocity.lengthSq() > 0.0001) {
            const x = pos.x + velocity.x * dt,
              z = pos.y + velocity.y * dt;
            if (nav.clear(x, pos.y)) pos.x = x;
            if (nav.clear(pos.x, z)) pos.y = z;
            dirty = true;
          }
        }
        if (
          dirty ||
          Math.abs(yaw - aimYaw) +
            Math.abs(pitch - aimPitch) +
            Math.abs(zoom - aimZoom) >
            0.00008
        ) {
          // Dampen lens motion even after the route ends or the user lets go.
          const rate =
            1 -
            Math.exp(
              -dt * (pointers.size ? 16 : manualLook || outside ? 9 : 4.6),
            );
          yaw += clamp(
            (aimYaw - yaw) * rate,
            -dt * (!outside && !manualLook ? 1.55 : 5),
            dt * (!outside && !manualLook ? 1.55 : 5),
          );
          pitch += (aimPitch - pitch) * rate;
          zoom += (aimZoom - zoom) * rate;
          if (outside) {
            const r = radius / zoom;
            world.horizon.scale.setScalar(Math.max(1, r / 118));
            camera.position.set(
              Math.sin(yaw) * Math.cos(pitch) * r,
              21 + Math.sin(pitch) * r,
              Math.cos(yaw) * Math.cos(pitch) * r,
            );
            camera.lookAt(0, 21, 0);
          } else if (home && !entering) {
            const walking =
              reduced || paused
                ? 0
                : Math.min(1, route ? speed : velocity.length());
            lastStep += dt * walking * 10.5;
            strideOffset.lerp(
              point(
                Math.sin(lastStep * 0.5) * 0.013 * walking,
                Math.sin(lastStep) * 0.015 * walking,
              ),
              1 - Math.exp(-dt * 12),
            );
            camera.position.set(
              (mirror ? home.w - pos.x : pos.x) +
                Math.cos(yaw) * strideOffset.x,
              1.59 + strideOffset.y,
              pos.y - Math.sin(yaw) * strideOffset.x,
            );
            home.fill.position.set(camera.position.x, 2.42, camera.position.z);

            camera.rotation.set(
              pitch + strideOffset.y * 0.18,
              yaw,
              strideOffset.x * 0.32,
              "YXZ",
            );
          }
          if (dial.current)
            dial.current.style.setProperty(
              "--yaw",
              yaw + (flat && flat.pos > 2 ? Math.PI : 0) + "rad",
            );
          if (rendered && now - rendered < 240) {
            samples++;
            elapsed += now - rendered;
          }
          rendered = now;
          if (samples >= 18) {
            const ratio = renderer.getPixelRatio();
            if (elapsed / samples > 33 && ratio > 0.58)
              renderer.setPixelRatio(Math.max(0.58, ratio * 0.82));
            samples = elapsed = 0;
          }
          renderer.render(scene, camera);
          dirty = false;
        }
        frame = requestAnimationFrame(tick);
      };
      if (!entering && entry) finishEntry();
      tick(last);
      // Start timing after shader preparation so slower devices see the door open.
      enterAt = null;
      setStatus("");
    }
    init().catch((e) => {
      console.error(e);
      if (!disposed)
        setStatus("This view needs WebGL 2. Close to return to the tour.");
    });
    return () => {
      disposed = true;
      controller.abort();
      cancelAnimationFrame(frame);
      clean.reverse().forEach((f) => f());
      dialog.close();
    };
  }, []);
  return (
    <dialog
      className="av-visit"
      ref={modal}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      aria-label={flat ? "Apartment walkthrough" : "360° tower view"}
    >
      <div className="av-world" ref={host} />
      <Bearing dial={dial} />
      <div className="av-visit-head">
        <div>
          <small>THE HORIZON &nbsp; / &nbsp; CONCEPT</small>
          <strong>
            {flat
              ? flat.code + " · " + flat.beds + " BHK"
              : block
                ? "Tower " + block + " · 360°"
                : "360° tower view"}
          </strong>
        </div>
        <button onClick={close} aria-label="Close 3D view">
          <X size={20} />
        </button>
      </div>
      {status ? (
        <div className="av-preparing" role="status">
          {status}
        </div>
      ) : entering ? (
        <div className="av-controls">
          <button className="av-play" onClick={() => send.current("skip")}>
            Skip entry <ArrowUp size={15} />
          </button>
        </div>
      ) : (
        <div className="av-controls">
          <div className="av-guide">
            <Move3d size={16} />{" "}
            {flat
              ? "Drag to look · Tap the floor or use WASD"
              : block
                ? "Drag to orbit · Scroll or pinch to zoom"
                : "Drag to orbit · Select a tower"}
          </div>
          {flat && (
            <div className="av-destinations">
              {rooms.map((r, i) => (
                <button
                  key={r}
                  aria-pressed={current === i}
                  onClick={() => send.current("room", i)}
                >
                  {r}
                </button>
              ))}
            </div>
          )}
          <div className="av-controlrow">
            {flat && (
              <button
                aria-label="Replay entrance"
                title="Replay entrance"
                onClick={() => send.current("replay")}
              >
                <RotateCcw size={16} />
              </button>
            )}
            <button className="av-play" onClick={() => send.current("toggle")}>
              {playing ? <Pause size={16} /> : <Play size={16} />}
              {playing
                ? "Pause"
                : pausedView
                  ? "Resume"
                  : flat
                    ? "Guided walk"
                    : "Auto orbit"}
            </button>
            {flat ? (
              <button
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  send.current("walk", 1);
                }}
                onLostPointerCapture={() => send.current("walk", 0)}
                onPointerUp={() => send.current("walk", 0)}
                onKeyDown={(e) => {
                  if (e.key === " " || e.key === "Enter")
                    send.current("walk", 1);
                }}
                onKeyUp={() => send.current("walk", 0)}
                onBlur={() => send.current("walk", 0)}
              >
                <ArrowUp size={16} />
                Hold to walk
              </button>
            ) : (
              <>
                <button
                  aria-label="Zoom out"
                  onClick={() => send.current("zoom", 0.86)}
                >
                  <Minus size={16} />
                </button>
                <button
                  aria-label="Zoom in"
                  onClick={() => send.current("zoom", 1.16)}
                >
                  <Plus size={16} />
                </button>
                <button
                  aria-label="Reset view"
                  onClick={() => send.current("reset")}
                >
                  <RotateCcw size={16} />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
