import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export default function SectionCursor({ sectionRef, accent = "#fbbf24" }) {
  const mx = useMotionValue(-200);
  const my = useMotionValue(-200);
  const sx = useSpring(mx, { stiffness: 420, damping: 30, mass: 0.4 });
  const sy = useSpring(my, { stiffness: 420, damping: 30, mass: 0.4 });
  const [hovering, setHovering] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const move = (e) => {
      const r = section.getBoundingClientRect();
      mx.set(e.clientX - r.left);
      my.set(e.clientY - r.top);
    };
    const enter = () => setVisible(true);
    const leave = () => setVisible(false);
    section.addEventListener("mousemove", move);
    section.addEventListener("mouseenter", enter);
    section.addEventListener("mouseleave", leave);
    const int = setInterval(() => {
      setHovering(!!section.querySelector("[data-cursor-target]:hover"));
    }, 60);
    return () => {
      section.removeEventListener("mousemove", move);
      section.removeEventListener("mouseenter", enter);
      section.removeEventListener("mouseleave", leave);
      clearInterval(int);
    };
  }, [sectionRef, mx, my]);

  return (
    <>
      <motion.div
        className="pointer-events-none absolute top-0 left-0 z-[60] hidden lg:block"
        style={{ x: sx, y: sy, opacity: visible ? 1 : 0, mixBlendMode: "plus-lighter" }}
      >
        <motion.div
          animate={{ scale: hovering ? 2.8 : 1 }}
          transition={{ type: "spring", stiffness: 360, damping: 26 }}
          className="rounded-full"
          style={{
            width: 14,
            height: 14,
            background: hovering ? "transparent" : accent,
            border: hovering ? `1.5px solid ${accent}` : "none",
            transform: "translate(-50%, -50%)",
          }}
        />
      </motion.div>
      <motion.div
        className="pointer-events-none absolute top-0 left-0 z-[60] hidden lg:block"
        style={{ x: mx, y: my, opacity: visible ? 1 : 0 }}
      >
        <div
          className="w-1 h-1 rounded-full bg-white"
          style={{ transform: "translate(-50%, -50%)" }}
        />
      </motion.div>
    </>
  );
}
