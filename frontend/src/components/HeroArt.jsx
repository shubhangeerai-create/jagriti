// Village scene drawn in code (no image files). Animated with CSS classes from index.css.
export default function HeroArt() {
  return (
    <svg viewBox="0 0 600 440" className="h-full w-full" role="img" aria-label="Sunrise over green fields, a village house, trees and wheat">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE3A8" /><stop offset=".55" stopColor="#FDF3D8" /><stop offset="1" stopColor="#D9F2E4" /></linearGradient>
        <radialGradient id="glow"><stop offset="0" stopColor="#F4B942" stopOpacity=".6" /><stop offset="1" stopColor="#F4B942" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="600" height="440" fill="url(#sky)" />
      <circle cx="440" cy="130" r="125" fill="url(#glow)" />
      <g className="anim-spin" style={{ transformOrigin: "440px 130px" }}>
        {Array.from({ length: 12 }).map((_, i) => <rect key={i} x="437" y="38" width="6" height="26" rx="3" fill="#F4B942" opacity=".55" transform={`rotate(${i * 30} 440 130)`} />)}
      </g>
      <circle cx="440" cy="130" r="58" fill="#F4B942" />

      <g className="anim-drift" fill="#fff" opacity=".92"><ellipse cx="120" cy="92" rx="46" ry="14" /><ellipse cx="150" cy="80" rx="30" ry="14" /><ellipse cx="95" cy="82" rx="26" ry="11" /></g>
      <g className="anim-drift-slow" fill="#fff" opacity=".8"><ellipse cx="300" cy="58" rx="38" ry="11" /><ellipse cx="322" cy="50" rx="24" ry="11" /></g>
      <g className="anim-fly"><path d="M300 120 q8 -9 16 0 q8 -9 16 0" stroke="#14532D" strokeWidth="2.2" fill="none" strokeLinecap="round" /><path d="M350 140 q6 -7 12 0 q6 -7 12 0" stroke="#14532D" strokeWidth="2" fill="none" strokeLinecap="round" /></g>

      <path d="M0 270 Q120 200 260 250 T520 230 T600 250 V440 H0Z" fill="#9BD8B5" />
      <path d="M0 305 Q160 245 320 292 T600 280 V440 H0Z" fill="#34B57D" />

      <g transform="translate(70 238)">
        <rect x="0" y="18" width="52" height="34" fill="#F8FAF5" /><path d="M-6 20 L26 -4 L58 20Z" fill="#B45309" />
        <rect x="20" y="30" width="12" height="22" fill="#14532D" /><rect x="6" y="26" width="10" height="9" fill="#F4B942" /><rect x="38" y="26" width="8" height="9" fill="#F4B942" />
      </g>
      <g transform="translate(520 292)"><g className="anim-sway"><rect x="-4" y="-34" width="8" height="38" fill="#7C4A1E" /><circle cx="0" cy="-48" r="26" fill="#14532D" /><circle cx="-16" cy="-38" r="16" fill="#166534" /><circle cx="17" cy="-40" r="17" fill="#15803d" /></g></g>
      <g transform="translate(190 300)"><g className="anim-sway" style={{ animationDelay: ".8s" }}><rect x="-3" y="-24" width="6" height="26" fill="#7C4A1E" /><circle cx="0" cy="-34" r="18" fill="#14532D" /><circle cx="-11" cy="-27" r="11" fill="#166534" /></g></g>

      <path d="M0 350 Q200 310 400 345 T600 330 V440 H0Z" fill="#14532D" />
      <path d="M0 395 Q220 362 420 390 T600 378 V440 H0Z" fill="#0f4423" />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${-40 + i * 150} 440 Q${60 + i * 150} 372 ${260 + i * 150} 360`} stroke="#F8FAF5" strokeOpacity=".16" strokeWidth="3" fill="none" />)}
      {Array.from({ length: 16 }).map((_, i) => (
        <g key={i} transform={`translate(${24 + i * 37} ${404 + (i % 3) * 7})`}>
          <g className="anim-sway" style={{ animationDelay: `${(i % 5) * 0.35}s` }}>
            <path d="M0 0 V-34" stroke="#F4B942" strokeWidth="2.5" strokeLinecap="round" />
            {[0, 1, 2].map((j) => <ellipse key={j} cx={j % 2 ? 4 : -4} cy={-34 + j * 7} rx="3" ry="6" fill="#F4B942" transform={`rotate(${j % 2 ? 25 : -25} ${j % 2 ? 4 : -4} ${-34 + j * 7})`} />)}
          </g>
        </g>
      ))}
    </svg>
  );
}
