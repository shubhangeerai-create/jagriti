import { Wheat, GraduationCap, HeartPulse, Users, Hammer, Home, Landmark, HandHeart, Sparkles } from "lucide-react";

// Colour and icon for each category. Unknown (admin-created) categories get a default look.
export const catStyle = {
  agriculture: { icon: Wheat, from: "#15803d", to: "#84cc16" },
  education: { icon: GraduationCap, from: "#2563eb", to: "#06b6d4" },
  healthcare: { icon: HeartPulse, from: "#e11d48", to: "#fb7185" },
  women: { icon: Users, from: "#c026d3", to: "#f472b6" },
  employment: { icon: Hammer, from: "#ea580c", to: "#f59e0b" },
  housing: { icon: Home, from: "#0d9488", to: "#10b981" },
  finance: { icon: Landmark, from: "#7c3aed", to: "#6366f1" },
  welfare: { icon: HandHeart, from: "#b45309", to: "#F4B942" },
};
export const styleFor = (k) => catStyle[k] || { icon: Sparkles, from: "#14532D", to: "#10B981" };
