import { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";

const ACCENT = "#f59e0b";

export default function InteractiveGrid({ cols = 22, rows = 14 }) {
  const ref = useRef(null);
  const [ripple, setRipple] = useState({ x: 0.5, y: 0.5, id: 0 });

  const triggerRipple = (e) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    setRipple((p) => ({ x, y, id: p.id + 1 }));
  };

  useEffect(() => {
    const t = setTimeout(() => setRipple({ x: 0.5, y: 0.5, id: 1 }), 150);
    return () => clearTimeout(t);
  }, []);

  const cells = [];
  for (let i = 0; i < cols * rows; i++) {
    const col = (i % cols) + 0.5;
    const row = Math.floor(i / cols) + 0.5;
    const cx = col / cols;
    const cy = row / rows;
    const dx = cx - ripple.x;
    const dy = cy - ripple.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    cells.push({ i, delay: dist * 1.1 });
  }

  return (
    <div
      ref={ref}
      onPointerDown={triggerRipple}
      aria-hidden
      className="fixed inset-0 grid cursor-crosshair"
      style={{
        zIndex: 0,
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
        gridTemplateRows: `repeat(${rows}, 1fr)`,
      }}
    >
      {cells.map(({ i, delay }) => (
        <motion.div
          key={`${i}-${ripple.id}`}
          initial={{ backgroundColor: "rgba(245,158,11,0)" }}
          animate={{
            backgroundColor: [
              "rgba(245,158,11,0)",
              `${ACCENT}55`,
              "rgba(245,158,11,0)",
            ],
          }}
          transition={{
            duration: 0.7,
            delay,
            ease: [0.22, 1, 0.36, 1],
            times: [0, 0.35, 1],
          }}
          style={{ border: "1px solid rgba(245,158,11,0.06)" }}
        />
      ))}
    </div>
  );
}
