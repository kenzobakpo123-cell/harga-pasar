export function MarketArt({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 520 360"
      role="img"
      aria-label="Ilustrasi pasar dengan tenda, timbangan, dan keranjang"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="8" y="8" width="504" height="344" rx="18" fill="#e9dfc9" />
      <path d="M8 120h504" stroke="#cfc3a8" strokeWidth="2" />
      <path d="M38 104h444l-22 52H60z" fill="#b4462e" />
      <path d="M60 104l22 52h40l-22-52zm98 0l22 52h40l-22-52zm98 0l22 52h40l-22-52zm98 0l22 52h40l-22-52z" fill="#f4efe3" />
      <rect x="56" y="156" width="408" height="12" fill="#1e2119" />
      <rect x="66" y="168" width="10" height="146" fill="#1e2119" />
      <rect x="444" y="168" width="10" height="146" fill="#1e2119" />

      <g stroke="#1e2119" strokeWidth="3" fill="none">
        <path d="M196 168v-24a28 28 0 0 1 56 0v24" />
        <path d="M224 144v38" />
        <path d="M202 182h44" />
        <path d="M224 182v22" />
      </g>
      <circle cx="224" cy="214" r="7" fill="#e2b13c" stroke="#1e2119" strokeWidth="3" />
      <path d="M198 214h52" stroke="#1e2119" strokeWidth="3" strokeLinecap="round" />
      <path d="M204 210l-7 12m42-12l7 12" stroke="#1e2119" strokeWidth="2" />

      <path d="M104 288l14-72h72l14 72z" fill="#c88a3e" stroke="#1e2119" strokeWidth="3" />
      <path d="M112 276h84M116 258h76M120 240h68" stroke="#1e2119" strokeWidth="2" />
      <circle cx="132" cy="228" r="13" fill="#6f8a4a" stroke="#1e2119" strokeWidth="3" />
      <circle cx="158" cy="224" r="11" fill="#b4462e" stroke="#1e2119" strokeWidth="3" />
      <circle cx="180" cy="230" r="12" fill="#e2b13c" stroke="#1e2119" strokeWidth="3" />

      <path d="M326 288l10-58h68l10 58z" fill="#e9dfc9" stroke="#1e2119" strokeWidth="3" />
      <path d="M336 230h68M342 212h56l10 18h-76z" fill="#f4efe3" stroke="#1e2119" strokeWidth="3" />
      <path d="M352 212c0-14 10-20 16-28 6 8 16 14 16 28" fill="#6f8a4a" stroke="#1e2119" strokeWidth="3" />

      <path d="M24 314h472" stroke="#1e2119" strokeWidth="3" strokeLinecap="round" />
      <path d="M44 326h38m22 0h24m22 0h46m22 0h30m22 0h58m22 0h34" stroke="#b4462e" strokeWidth="4" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
}
