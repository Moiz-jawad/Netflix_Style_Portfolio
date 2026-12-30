"use client";
import { useEffect, useRef, useState } from "react";
import { animate } from "animejs";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";
import {
  IconBrightnessDown,
  IconBrightnessUp,
  IconCaretRightFilled,
  IconCaretUpFilled,
  IconChevronUp,
  IconMicrophone,
  IconMoon,
  IconPlayerSkipForward,
  IconPlayerTrackNext,
  IconPlayerTrackPrev,
  IconTable,
  IconVolume,
  IconVolume2,
  IconVolume3,
} from "@tabler/icons-react";
import { IconSearch } from "@tabler/icons-react";
import { IconWorld } from "@tabler/icons-react";
import { IconCommand } from "@tabler/icons-react";
import { IconCaretLeftFilled } from "@tabler/icons-react";
import { IconCaretDownFilled } from "@tabler/icons-react";


const clamp01 = (n) => Math.min(1, Math.max(0, n));
const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
/** Eased 0..1 progress of p inside [from, to]. */
const phase = (p, from, to) => easeInOut(clamp01((p - from) / (to - from)));

// Laptop units (px at camera scale 1). The world's origin is the centre of the screen.
const LID_W = 512;
const LID_H = 336;
const SCREEN_W = 496;
const SCREEN_H = 320;
const LAPTOP_H = 564; // leaning lid + keyboard, as first seen
const LEANING_LID_H = 212;
const TITLE_H = 112;
const NAV_H = 85;

const LEAN = { stiffness: 120, damping: 18 };

/** Camera path for a stage of w x h, ending with the w x screenH page 1:1 at the top left. */
function cameraFor({ w, h, screenH }) {
  const start = Math.min(1, w / 700, Math.max(0.2, (h - NAV_H - TITLE_H - 40) / LAPTOP_H));
  // Cover the whole stage; 6% extra pushes the rounded corners out of view.
  const end = Math.max(w / SCREEN_W, (2 * h - screenH) / SCREEN_H) * 1.06;
  const top = Math.max(16, (h - NAV_H - TITLE_H - LAPTOP_H * start) / 2);
  return {
    start,
    end,
    top,
    startY: top + TITLE_H + (LEANING_LID_H - LID_H / 2) * start,
    endY: screenH / 2,
    // Page size inside the screen: enlarged at first on narrow phones so it stays readable.
    pageStart: Math.max(1 / end, (0.7 * SCREEN_W) / w),
    pageEnd: 1 / end,
  };
}

/**
 * Pinned MacBook: the lid opens, then the camera zooms into its screen until the
 * screen is the page. `children` is a viewport-sized copy of the top of the next
 * section, which sits underneath and takes over on the last frame.
 * `ready` starts the keyboard light wave, once nothing covers the page.
 */
export const MacbookScroll = ({ title, badge, ready = true, children }) => {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const pageRef = useRef(null);
  const reduce = useReducedMotion();
  const [size, setSize] = useState({ w: 1280, h: 800, screenH: 800 });

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      setSize({
        w: stageRef.current.clientWidth,
        h: stageRef.current.clientHeight,
        screenH: pageRef.current.offsetHeight,
      });
    });
    observer.observe(stageRef.current);
    observer.observe(pageRef.current);
    return () => observer.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const cam = cameraFor(size);
  const progress = useTransform(scrollYProgress, (p) => (reduce ? 0 : p));

  const world = useTransform(progress, (p) => {
    const zoom = phase(p, 0.3, 0.92);
    const y = cam.startY + (cam.endY - cam.startY) * zoom;
    const scale = cam.start * (cam.end / cam.start) ** zoom;
    return `translate(${size.w / 2}px, ${y}px) scale(${scale})`;
  });
  const page = useTransform(progress, (p) => {
    const scale = cam.pageStart * (cam.pageEnd / cam.pageStart) ** phase(p, 0.3, 0.92);
    return `translate(-50%, -50%) scale(${scale})`;
  });
  const lid = useTransform(
    progress,
    (p) => `perspective(1400px) rotateX(${-60 * (1 - phase(p, 0.02, 0.36))}deg)`,
  );
  const base = useTransform(
    progress,
    (p) => `perspective(1400px) rotateX(${58 * phase(p, 0.02, 0.36)}deg)`,
  );
  const baseVisibility = useTransform(progress, (p) => (p > 0.9 ? "hidden" : "visible"));
  const titleOpacity = useTransform(progress, (p) => 1 - clamp01(p / 0.12));
  // The real section is exactly underneath at 1: hand over to it.
  const stageVisibility = useTransform(progress, (p) => (p >= 1 ? "hidden" : "visible"));

  // The laptop leans towards the mouse, and is flat again before the zoom needs exact positions.
  const leanX = useSpring(useMotionValue(0), LEAN);
  const leanY = useSpring(useMotionValue(0), LEAN);
  const presence = useTransform(progress, (p) => 1 - phase(p, 0.05, 0.32));
  const lean = useTransform([leanX, leanY, presence], ([x, y, k]) =>
    k === 0 ? "none" : `perspective(1200px) rotateX(${-8 * y * k}deg) rotateY(${14 * x * k}deg)`,
  );

  useEffect(() => {
    if (reduce) return undefined;
    const onMove = (e) => {
      if (e.pointerType !== "mouse" || presence.get() === 0) return;
      leanX.set((e.clientX / window.innerWidth) * 2 - 1);
      leanY.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce, leanX, leanY, presence]);

  return (
    <section
      ref={sectionRef}
      aria-label="Introduction"
      className={cn(
        "pointer-events-none relative z-10",
        !reduce && "-mb-[100lvh] h-[300lvh] md:h-[350lvh]",
      )}
    >
      <motion.div
        ref={stageRef}
        style={{ visibility: stageVisibility }}
        className="sticky top-0 h-lvh overflow-clip bg-[#050505]"
      >
        <motion.h2
          style={{ opacity: titleOpacity, top: cam.top }}
          className="absolute inset-x-0 px-4 text-center text-2xl font-bold text-white sm:text-3xl"
        >
          {title}
        </motion.h2>
        <motion.div style={{ transform: world }} className="absolute top-0 left-0 origin-top-left">
          <motion.div style={{ transform: lean, transformOrigin: "0px 110px" }}>
            <motion.div
              aria-hidden="true"
              style={{ opacity: presence }}
              className="absolute -top-[260px] -left-[480px] h-[760px] w-[960px] bg-[radial-gradient(closest-side,rgba(229,9,20,0.38),transparent)]"
            />
            {/* Base area */}
            <motion.div
              style={{
                transform: base,
                visibility: baseVisibility,
                left: -LID_W / 2,
                top: LID_H / 2,
              }}
              className="absolute h-[22rem] w-[32rem] origin-top overflow-hidden rounded-2xl bg-[#272729]"
            >
              {/* above keyboard bar */}
              <div className="relative h-10 w-full">
                <div className="absolute inset-x-0 mx-auto h-4 w-[80%] bg-[#050505]" />
              </div>
              <div className="relative flex">
                <div className="mx-auto h-full w-[10%] overflow-hidden">
                  <SpeakerGrid />
                </div>
                <div className="mx-auto h-full w-[80%]">
                  <Keypad ready={ready} isShown={() => presence.get() > 0} />
                </div>
                <div className="mx-auto h-full w-[10%] overflow-hidden">
                  <SpeakerGrid />
                </div>
              </div>
              <Trackpad />
              <div className="absolute inset-x-0 bottom-0 mx-auto h-2 w-20 rounded-tl-3xl rounded-tr-3xl bg-gradient-to-t from-[#272729] to-[#050505]" />
              {badge && <div className="pointer-events-auto absolute bottom-4 left-4">{badge}</div>}
            </motion.div>
            {/* Lid */}
            <motion.div
              style={{
                transform: lid,
                width: LID_W,
                height: LID_H,
                left: -LID_W / 2,
                top: -LID_H / 2,
              }}
              className="absolute origin-bottom rounded-2xl bg-[#010101] p-2 shadow-[inset_0_0_0_1.5px_#2a2a2c]"
            >
              {/* clip, not hidden: hidden would count as a scroll container for what's inside. */}
              <div className="relative h-full w-full overflow-clip rounded-lg bg-[#050505]">
                <motion.div
                  ref={pageRef}
                  aria-hidden="true"
                  inert
                  style={{ transform: page, width: size.w }}
                  className="absolute top-1/2 left-1/2 h-svh overflow-clip"
                >
                  {children}
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
};

export const Trackpad = () => {
  return (
    <div
      className="mx-auto my-1 h-32 w-[40%] rounded-xl"
      style={{
        boxShadow: "0px 0px 1px 1px #00000020 inset",
      }}
    ></div>
  );
};

// Physical keys whose name differs from the label printed on the laptop key.
const KEY_LABELS = { enter: "return", backspace: "delete", escape: "esc", " ": "" };

/** The laptop key for a pressed physical key, matched on its printed label. */
function findKey(pad, pressed) {
  const name = pressed.toLowerCase();
  const label = KEY_LABELS[name] ?? name;
  return [...pad.querySelectorAll("[data-key]")].find((key) => {
    const text = key.textContent.replace(/\s/g, "").toLowerCase();
    if (label === "") return text === "" && !key.querySelector("svg, .rounded-full");
    // Two symbols share a key ("!1"); F1-F12 are not a pair.
    return text === label || (/^[^a-z]{2}$/.test(text) && label.length === 1 && text.includes(label));
  });
}

function pressKey(key) {
  animate(key.querySelector("[data-glow]"), { opacity: [1, 0], duration: 900, ease: "out(2)" });
}

/** Sends a ring of light across the keyboard, starting at `from`. */
function ripple(pad, from) {
  const center = (el) => {
    const { left, top, width, height } = el.getBoundingClientRect();
    return [left + width / 2, top + height / 2];
  };
  const [x, y] = center(from);
  const { width } = pad.getBoundingClientRect();
  animate(pad.querySelectorAll("[data-glow]"), {
    opacity: [0, 1, 0],
    duration: 650,
    delay: (glow) => {
      const [gx, gy] = center(glow);
      return (Math.hypot(gx - x, gy - y) / width) * 1100;
    },
    ease: "inOut(2)",
  });
}

export const Keypad = ({ ready, isShown }) => {
  const padRef = useRef(null);
  const reduce = useReducedMotion();
  const isShownRef = useRef(isShown);

  useEffect(() => {
    if (!ready || reduce) return undefined;
    const pad = padRef.current;
    const wave = setTimeout(() => ripple(pad, findKey(pad, "g")), 500);
    const onKeyDown = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !isShownRef.current()) return;
      const key = findKey(pad, e.key);
      if (key) pressKey(key);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(wave);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [ready, reduce]);

  const onOver = (e) => {
    const key = e.target.closest("[data-key]");
    if (key && !reduce && !key.contains(e.relatedTarget)) pressKey(key);
  };
  const onDown = (e) => {
    const key = e.target.closest("[data-key]");
    if (key && !reduce) ripple(padRef.current, key);
  };

  return (
    <div
      ref={padRef}
      onPointerOver={onOver}
      onPointerDown={onDown}
      className="pointer-events-auto mx-1 h-full rounded-md bg-[#050505] p-1"
    >
      {/* First Row */}
      <div className="mb-[2px] flex w-full shrink-0 gap-[2px]">
        <KBtn
          className="w-10 items-end justify-start pb-[2px] pl-[4px]"
          childrenClassName="items-start"
        >
          esc
        </KBtn>
        <KBtn>
          <IconBrightnessDown className="h-[6px] w-[6px]" />
          <span className="mt-1 inline-block">F1</span>
        </KBtn>
        <KBtn>
          <IconBrightnessUp className="h-[6px] w-[6px]" />
          <span className="mt-1 inline-block">F2</span>
        </KBtn>
        <KBtn>
          <IconTable className="h-[6px] w-[6px]" />
          <span className="mt-1 inline-block">F3</span>
        </KBtn>
        <KBtn>
          <IconSearch className="h-[6px] w-[6px]" />
          <span className="mt-1 inline-block">F4</span>
        </KBtn>
        <KBtn>
          <IconMicrophone className="h-[6px] w-[6px]" />
          <span className="mt-1 inline-block">F5</span>
        </KBtn>
        <KBtn>
          <IconMoon className="h-[6px] w-[6px]" />
          <span className="mt-1 inline-block">F6</span>
        </KBtn>
        <KBtn>
          <IconPlayerTrackPrev className="h-[6px] w-[6px]" />
          <span className="mt-1 inline-block">F7</span>
        </KBtn>
        <KBtn>
          <IconPlayerSkipForward className="h-[6px] w-[6px]" />
          <span className="mt-1 inline-block">F8</span>
        </KBtn>
        <KBtn>
          <IconPlayerTrackNext className="h-[6px] w-[6px]" />
          <span className="mt-1 inline-block">F8</span>
        </KBtn>
        <KBtn>
          <IconVolume3 className="h-[6px] w-[6px]" />
          <span className="mt-1 inline-block">F10</span>
        </KBtn>
        <KBtn>
          <IconVolume2 className="h-[6px] w-[6px]" />
          <span className="mt-1 inline-block">F11</span>
        </KBtn>
        <KBtn>
          <IconVolume className="h-[6px] w-[6px]" />
          <span className="mt-1 inline-block">F12</span>
        </KBtn>
        <KBtn>
          <div className="h-4 w-4 rounded-full bg-gradient-to-b from-neutral-900 from-20% via-black via-50% to-neutral-900 to-95% p-px">
            <div className="h-full w-full rounded-full bg-black" />
          </div>
        </KBtn>
      </div>

      {/* Second row */}
      <div className="mb-[2px] flex w-full shrink-0 gap-[2px]">
        <KBtn>
          <span className="block">~</span>
          <span className="mt-1 block">`</span>
        </KBtn>
        <KBtn>
          <span className="block">!</span>
          <span className="block">1</span>
        </KBtn>
        <KBtn>
          <span className="block">@</span>
          <span className="block">2</span>
        </KBtn>
        <KBtn>
          <span className="block">#</span>
          <span className="block">3</span>
        </KBtn>
        <KBtn>
          <span className="block">$</span>
          <span className="block">4</span>
        </KBtn>
        <KBtn>
          <span className="block">%</span>
          <span className="block">5</span>
        </KBtn>
        <KBtn>
          <span className="block">^</span>
          <span className="block">6</span>
        </KBtn>
        <KBtn>
          <span className="block">&</span>
          <span className="block">7</span>
        </KBtn>
        <KBtn>
          <span className="block">*</span>
          <span className="block">8</span>
        </KBtn>
        <KBtn>
          <span className="block">(</span>
          <span className="block">9</span>
        </KBtn>
        <KBtn>
          <span className="block">)</span>
          <span className="block">0</span>
        </KBtn>
        <KBtn>
          <span className="block">&mdash;</span>
          <span className="block">_</span>
        </KBtn>
        <KBtn>
          <span className="block">+</span>
          <span className="block"> = </span>
        </KBtn>
        <KBtn
          className="w-10 items-end justify-end pr-[4px] pb-[2px]"
          childrenClassName="items-end"
        >
          delete
        </KBtn>
      </div>

      {/* Third row */}
      <div className="mb-[2px] flex w-full shrink-0 gap-[2px]">
        <KBtn
          className="w-10 items-end justify-start pb-[2px] pl-[4px]"
          childrenClassName="items-start"
        >
          tab
        </KBtn>
        <KBtn>
          <span className="block">Q</span>
        </KBtn>
        <KBtn>
          <span className="block">W</span>
        </KBtn>
        <KBtn>
          <span className="block">E</span>
        </KBtn>
        <KBtn>
          <span className="block">R</span>
        </KBtn>
        <KBtn>
          <span className="block">T</span>
        </KBtn>
        <KBtn>
          <span className="block">Y</span>
        </KBtn>
        <KBtn>
          <span className="block">U</span>
        </KBtn>
        <KBtn>
          <span className="block">I</span>
        </KBtn>
        <KBtn>
          <span className="block">O</span>
        </KBtn>
        <KBtn>
          <span className="block">P</span>
        </KBtn>
        <KBtn>
          <span className="block">{`{`}</span>
          <span className="block">{`[`}</span>
        </KBtn>
        <KBtn>
          <span className="block">{`}`}</span>
          <span className="block">{`]`}</span>
        </KBtn>
        <KBtn>
          <span className="block">{`|`}</span>
          <span className="block">{`\\`}</span>
        </KBtn>
      </div>

      {/* Fourth Row */}
      <div className="mb-[2px] flex w-full shrink-0 gap-[2px]">
        <KBtn
          className="w-[2.8rem] items-end justify-start pb-[2px] pl-[4px]"
          childrenClassName="items-start"
        >
          caps lock
        </KBtn>
        <KBtn>
          <span className="block">A</span>
        </KBtn>
        <KBtn>
          <span className="block">S</span>
        </KBtn>
        <KBtn>
          <span className="block">D</span>
        </KBtn>
        <KBtn>
          <span className="block">F</span>
        </KBtn>
        <KBtn>
          <span className="block">G</span>
        </KBtn>
        <KBtn>
          <span className="block">H</span>
        </KBtn>
        <KBtn>
          <span className="block">J</span>
        </KBtn>
        <KBtn>
          <span className="block">K</span>
        </KBtn>
        <KBtn>
          <span className="block">L</span>
        </KBtn>
        <KBtn>
          <span className="block">{`:`}</span>
          <span className="block">{`;`}</span>
        </KBtn>
        <KBtn>
          <span className="block">{`"`}</span>
          <span className="block">{`'`}</span>
        </KBtn>
        <KBtn
          className="w-[2.85rem] items-end justify-end pr-[4px] pb-[2px]"
          childrenClassName="items-end"
        >
          return
        </KBtn>
      </div>

      {/* Fifth Row */}
      <div className="mb-[2px] flex w-full shrink-0 gap-[2px]">
        <KBtn
          className="w-[3.65rem] items-end justify-start pb-[2px] pl-[4px]"
          childrenClassName="items-start"
        >
          shift
        </KBtn>
        <KBtn>
          <span className="block">Z</span>
        </KBtn>
        <KBtn>
          <span className="block">X</span>
        </KBtn>
        <KBtn>
          <span className="block">C</span>
        </KBtn>
        <KBtn>
          <span className="block">V</span>
        </KBtn>
        <KBtn>
          <span className="block">B</span>
        </KBtn>
        <KBtn>
          <span className="block">N</span>
        </KBtn>
        <KBtn>
          <span className="block">M</span>
        </KBtn>
        <KBtn>
          <span className="block">{`<`}</span>
          <span className="block">{`,`}</span>
        </KBtn>
        <KBtn>
          <span className="block">{`>`}</span>
          <span className="block">{`.`}</span>
        </KBtn>
        <KBtn>
          <span className="block">{`?`}</span>
          <span className="block">{`/`}</span>
        </KBtn>
        <KBtn
          className="w-[3.65rem] items-end justify-end pr-[4px] pb-[2px]"
          childrenClassName="items-end"
        >
          shift
        </KBtn>
      </div>

      {/* sixth Row */}
      <div className="mb-[2px] flex w-full shrink-0 gap-[2px]">
        <KBtn className="" childrenClassName="h-full justify-between py-[4px]">
          <div className="flex w-full justify-end pr-1">
            <span className="block">fn</span>
          </div>
          <div className="flex w-full justify-start pl-1">
            <IconWorld className="h-[6px] w-[6px]" />
          </div>
        </KBtn>
        <KBtn className="" childrenClassName="h-full justify-between py-[4px]">
          <div className="flex w-full justify-end pr-1">
            <IconChevronUp className="h-[6px] w-[6px]" />
          </div>
          <div className="flex w-full justify-start pl-1">
            <span className="block">control</span>
          </div>
        </KBtn>
        <KBtn className="" childrenClassName="h-full justify-between py-[4px]">
          <div className="flex w-full justify-end pr-1">
            <OptionKey className="h-[6px] w-[6px]" />
          </div>
          <div className="flex w-full justify-start pl-1">
            <span className="block">option</span>
          </div>
        </KBtn>
        <KBtn
          className="w-8"
          childrenClassName="h-full justify-between py-[4px]"
        >
          <div className="flex w-full justify-end pr-1">
            <IconCommand className="h-[6px] w-[6px]" />
          </div>
          <div className="flex w-full justify-start pl-1">
            <span className="block">command</span>
          </div>
        </KBtn>
        <KBtn className="w-[8.2rem]"></KBtn>
        <KBtn
          className="w-8"
          childrenClassName="h-full justify-between py-[4px]"
        >
          <div className="flex w-full justify-start pl-1">
            <IconCommand className="h-[6px] w-[6px]" />
          </div>
          <div className="flex w-full justify-start pl-1">
            <span className="block">command</span>
          </div>
        </KBtn>
        <KBtn className="" childrenClassName="h-full justify-between py-[4px]">
          <div className="flex w-full justify-start pl-1">
            <OptionKey className="h-[6px] w-[6px]" />
          </div>
          <div className="flex w-full justify-start pl-1">
            <span className="block">option</span>
          </div>
        </KBtn>
        <div className="mt-[2px] flex h-6 w-[4.9rem] flex-col items-center justify-end rounded-[4px] p-[0.5px]">
          <KBtn className="h-3 w-6">
            <IconCaretUpFilled className="h-[6px] w-[6px]" />
          </KBtn>
          <div className="flex">
            <KBtn className="h-3 w-6">
              <IconCaretLeftFilled className="h-[6px] w-[6px]" />
            </KBtn>
            <KBtn className="h-3 w-6">
              <IconCaretDownFilled className="h-[6px] w-[6px]" />
            </KBtn>
            <KBtn className="h-3 w-6">
              <IconCaretRightFilled className="h-[6px] w-[6px]" />
            </KBtn>
          </div>
        </div>
      </div>
    </div>
  );
};

export const KBtn = ({
  className,
  children,
  childrenClassName,
  backlit = true
}) => {
  return (
    <div
      data-key
      className={cn(
        "rounded-[4px] p-[0.5px]",
        backlit && "bg-white/[0.2] shadow-xl shadow-white",
      )}
    >
      <div
        className={cn(
          "relative flex h-6 w-6 items-center justify-center rounded-[3.5px] bg-[#0A090D]",
          className,
        )}
        style={{
          boxShadow:
            "0px -0.5px 2px 0 #0D0D0F inset, -0.5px 0px 2px 0 #0D0D0F inset",
        }}
      >
        {/* Own layer: otherwise each fading light repaints the whole keyboard every frame. */}
        <span
          data-glow
          className="will-change-[opacity] absolute inset-0 rounded-[inherit] bg-[#E50914] opacity-0 shadow-[0_0_10px_#E50914]"
        />
        <div
          className={cn(
            "relative flex w-full flex-col items-center justify-center text-[5px] text-neutral-200",
            childrenClassName,
            backlit && "text-white",
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

export const SpeakerGrid = () => {
  return (
    <div
      className="mt-2 flex h-40 gap-[2px] px-[0.5px]"
      style={{
        backgroundImage:
          "radial-gradient(circle, #08080A 0.5px, transparent 0.5px)",
        backgroundSize: "3px 3px",
      }}
    ></div>
  );
};

export const OptionKey = ({
  className
}) => {
  return (
    <svg
      fill="none"
      version="1.1"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      className={className}
    >
      <rect
        stroke="currentColor"
        strokeWidth={2}
        x="18"
        y="5"
        width="10"
        height="2"
      />
      <polygon
        stroke="currentColor"
        strokeWidth={2}
        points="10.6,5 4,5 4,7 9.4,7 18.4,27 28,27 28,25 19.6,25 "
      />
      <rect
        className="st0"
        width="32"
        height="32"
        stroke="none"
      />
    </svg>
  );
};
