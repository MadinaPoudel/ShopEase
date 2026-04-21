import { AnimatePresence, motion } from "framer-motion";
import AppRoutes from "./routes/AppRoutes.jsx";

export default function App() {
  return (
    <motion.div
      exit={{ opacity: 0 }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-soft-gold text-charcoal font-sans"
    >
      <AnimatePresence mode="wait">
        <AppRoutes />
      </AnimatePresence>
    </motion.div>
  );
}
