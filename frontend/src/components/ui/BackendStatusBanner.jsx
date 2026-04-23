import { AnimatePresence, motion } from "framer-motion";
import { useBackendStatus } from "../../context/BackendStatusContext";

export default function BackendStatusBanner() {
  const { isDown } = useBackendStatus();

  return (
    <AnimatePresence>
      {isDown && (
        <motion.div
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -40, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="sticky top-0 z-[60] w-full bg-red-500/10 border-b border-red-500/30 text-red-300 text-[11px] tracking-[0.2em] uppercase text-center py-2 backdrop-blur"
        >
          Backend offline · Showing demo data only
        </motion.div>
      )}
    </AnimatePresence>
  );
}
