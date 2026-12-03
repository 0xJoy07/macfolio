"use client";
import "./app-icons.css";
import { useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from "framer-motion";
export const icons: Record<string, string> = {
  Finder: "finder",
  Launchpad: "launchpad",
  Safari: "safari",
  Calendar: "calendar",
  Messages: "messages",
  Mail: "mail",
  About: "avatar",
  Timeline: "calendar",
  Résumé: "folder",
  Terminal: "terminal",
  Settings: "settings",
  Research: "folder",
};
export const dockApps = ["Finder", "Launchpad", "Safari", "Messages", "Mail", "Calendar", "Terminal", "Settings"];
function Item({
  name,
  x,
  open,
  running,
  magnify,
}: {
  name: string;
  x: MotionValue<number>;
  open: (n: string) => void;
  running: boolean;
  magnify: boolean;
}) {
  const ref = useRef<HTMLButtonElement>(null),
    [focus, setFocus] = useState(false);
  const reduce = useReducedMotion();
  const distance = useTransform(x, (v) => {
    const b = ref.current?.getBoundingClientRect();
    return b ? v - b.left - b.width / 2 : 1000;
  });
  const target = useTransform(
    distance,
    [-110, 0, 110],
    [1, reduce || !magnify ? 1 : 1.52, 1],
  );
  const scale = useSpring(target, { stiffness: 320, damping: 26, mass: 0.45 });
  const marginInline = useTransform(scale, (s) => (s - 1) * 21);
  return (
    <motion.button
      style={{ marginInline }}
      ref={ref}
      data-app={name}
      className="dockItem"
      aria-label={name}
      onClick={() => open(name)}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
    >
      <motion.span
        className="dockImage"
        style={{ scale, transformOrigin: "50% 92%" }}
      >
        <img src={"/media/" + icons[name] + ".webp"} alt="" />
      </motion.span>
      <span className={"dockTip " + (focus ? "shown" : "")}>{name}</span>
      {running && <i />}
    </motion.button>
  );
}
export function Dock({
  open,
  running,
  magnify = true,
}: {
  open: (n: string) => void;
  running: string[];
  magnify?: boolean;
}) {
  const x = useMotionValue(-1000);
  return (
    <motion.nav
      aria-label="Application dock"
      className="dock"
      initial={{ opacity: 0, y: 48 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 90 }}
      onPointerMove={(e) =>
        x.set(e.pointerType === "touch" ? -1000 : e.clientX)
      }
      onPointerLeave={() => x.set(-1000)}
    >
      {[...new Set([...dockApps, ...running])].map((name) => (
        <Item
          key={name}
          name={name}
          x={x}
          open={open}
          magnify={magnify}
          running={running.includes(name)}
        />
      ))}
    </motion.nav>
  );
}
