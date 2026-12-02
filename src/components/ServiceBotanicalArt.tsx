interface ServiceBotanicalArtProps {
  variant: 'custom' | 'celebrations' | 'gifting';
  label: string;
}

export function ServiceBotanicalArt({ variant, label }: ServiceBotanicalArtProps) {
  if (variant === 'custom') {
    return (
      <svg
        viewBox="0 0 360 460"
        role="img"
        aria-label={label}
        className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
      >
        <defs>
          <linearGradient id="bgStyling" x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#FBF7F3" />
            <stop offset="58%" stopColor="#EFE2D6" />
            <stop offset="100%" stopColor="#E3CEBC" />
          </linearGradient>
        </defs>
        <rect width="360" height="460" fill="url(#bgStyling)" />
        {/* Architectural wall arch & linen drapery study */}
        <path
          d="M 66 376 L 66 156 C 66 94 117 48 180 48 C 243 48 294 94 294 156 L 294 376 Z"
          fill="#E8D8CA"
          stroke="#544741"
          strokeWidth="1.2"
          strokeOpacity="0.45"
        />
        {/* Vertical pleated drapery folds */}
        <g stroke="#7D6B60" strokeWidth="1.1" opacity="0.55">
          <line x1="92" y1="108" x2="92" y2="376" />
          <line x1="112" y1="90" x2="112" y2="376" />
          <line x1="132" y1="78" x2="132" y2="376" />
        </g>
        {/* Floor line */}
        <line x1="36" y1="376" x2="324" y2="376" stroke="#211A17" strokeWidth="1.2" strokeOpacity="0.5" />
        {/* Sculptural travertine plinth table */}
        <rect x="132" y="302" width="132" height="14" rx="2" fill="#FBF7F3" stroke="#211A17" strokeWidth="1.2" strokeOpacity="0.65" />
        <rect x="156" y="316" width="22" height="60" fill="#DFC7B4" stroke="#211A17" strokeWidth="1.1" strokeOpacity="0.55" />
        <rect x="218" y="316" width="22" height="60" fill="#DFC7B4" stroke="#211A17" strokeWidth="1.1" strokeOpacity="0.55" />
        {/* Ceramic bowl & material swatches */}
        <path
          d="M 176 286 C 176 298 220 298 220 286 Z"
          fill="#B77E5C"
          stroke="#211A17"
          strokeWidth="1.1"
          strokeOpacity="0.65"
        />
        <rect x="148" y="294" width="22" height="8" rx="1" fill="#E9D9CE" stroke="#544741" strokeWidth="1" />
        {/* Framed wall artwork */}
        <rect x="184" y="132" width="74" height="96" fill="#FBF7F3" stroke="#544741" strokeWidth="1.2" />
        <path
          d="M 200 212 C 206 184 222 162 242 154 C 238 182 232 204 200 212 Z"
          fill="#C9A186"
          opacity="0.7"
        />
      </svg>
    );
  }

  if (variant === 'celebrations') {
    return (
      <svg
        viewBox="0 0 360 460"
        role="img"
        aria-label={label}
        className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
      >
        <defs>
          <linearGradient id="bgArch" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F8F1EA" />
            <stop offset="55%" stopColor="#EADBD0" />
            <stop offset="100%" stopColor="#DFC6B4" />
          </linearGradient>
        </defs>
        <rect width="360" height="460" fill="url(#bgArch)" />
        {/* Pendant cord and dome shade */}
        <line x1="180" y1="0" x2="180" y2="112" stroke="#544741" strokeWidth="1.5" />
        <path
          d="M 122 154 C 122 118 238 118 238 154 Z"
          fill="#FBF7F3"
          stroke="#211A17"
          strokeWidth="1.3"
          strokeOpacity="0.65"
        />
        <ellipse cx="180" cy="154" rx="58" ry="8" fill="#E5C9B5" stroke="#544741" strokeWidth="1" />
        {/* Architectural wall niche */}
        <path
          d="M 88 296 L 88 214 C 88 182 116 164 148 164 C 180 164 208 182 208 214 L 208 296"
          fill="none"
          stroke="#544741"
          strokeWidth="1.15"
          strokeOpacity="0.45"
        />
        {/* Low timber credenza */}
        <rect
          x="64"
          y="296"
          width="232"
          height="58"
          rx="3"
          fill="#DFC5B0"
          stroke="#211A17"
          strokeWidth="1.3"
          strokeOpacity="0.65"
        />
        <line x1="142" y1="296" x2="142" y2="354" stroke="#544741" strokeWidth="1.1" />
        <line x1="218" y1="296" x2="218" y2="354" stroke="#544741" strokeWidth="1.1" />
        <line x1="88" y1="354" x2="88" y2="386" stroke="#211A17" strokeWidth="1.8" strokeOpacity="0.65" />
        <line x1="272" y1="354" x2="272" y2="386" stroke="#211A17" strokeWidth="1.8" strokeOpacity="0.65" />
        {/* Alabaster table object */}
        <circle cx="248" cy="276" r="18" fill="#FBF7F3" stroke="#544741" strokeWidth="1.2" />
        {/* Floor line */}
        <line x1="36" y1="386" x2="324" y2="386" stroke="#211A17" strokeWidth="1.1" strokeOpacity="0.45" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 360 460"
      role="img"
      aria-label={label}
      className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
    >
      <defs>
        <linearGradient id="bgObjects" x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#FBF7F3" />
          <stop offset="60%" stopColor="#ECE0D5" />
          <stop offset="100%" stopColor="#E1C9B7" />
        </linearGradient>
      </defs>
      <rect width="360" height="460" fill="url(#bgObjects)" />
      {/* Floor plinth */}
      <rect x="52" y="368" width="256" height="92" fill="#E3CEBE" stroke="#544741" strokeWidth="1" strokeOpacity="0.35" />
      {/* Solid oak stool */}
      <path
        d="M 96 292 Q 160 300 224 292 L 220 306 Q 160 314 100 306 Z"
        fill="#C99D7E"
        stroke="#211A17"
        strokeWidth="1.25"
        strokeOpacity="0.65"
      />
      <line x1="116" y1="306" x2="108" y2="368" stroke="#211A17" strokeWidth="2.2" strokeOpacity="0.65" strokeLinecap="round" />
      <line x1="204" y1="306" x2="212" y2="368" stroke="#211A17" strokeWidth="2.2" strokeOpacity="0.65" strokeLinecap="round" />
      {/* Pleated lamp resting on stool */}
      <path
        d="M 142 246 C 142 232 178 232 178 246 L 182 288 C 182 293 138 293 138 288 Z"
        fill="#DFC6B2"
        stroke="#211A17"
        strokeWidth="1.2"
        strokeOpacity="0.65"
      />
      <path
        d="M 118 232 L 136 168 L 184 168 L 202 232 Z"
        fill="#FBF7F3"
        stroke="#211A17"
        strokeWidth="1.25"
        strokeOpacity="0.65"
      />
      {/* Shade pleats */}
      <g stroke="#8E7566" strokeWidth="0.9" opacity="0.65">
        <line x1="146" y1="168" x2="136" y2="232" />
        <line x1="160" y1="168" x2="160" y2="232" />
        <line x1="174" y1="168" x2="184" y2="232" />
      </g>
      {/* Stoneware carafe beside stool */}
      <path
        d="M 244 294 L 266 294 L 264 316 C 278 326 280 350 268 368 L 242 368 C 230 350 232 326 246 316 Z"
        fill="#FBF7F3"
        stroke="#211A17"
        strokeWidth="1.2"
        strokeOpacity="0.65"
      />
    </svg>
  );
}
