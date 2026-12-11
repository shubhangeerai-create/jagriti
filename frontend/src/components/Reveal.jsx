import { motion } from "framer-motion";

// Fades and slides content in when it scrolls into view. Use delay to stagger items.
export default function Reveal({ children, delay = 0, y = 24, className = "" }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.55, delay, ease: "easeOut" }}>
      {children}
    </motion.div>
  );
}
