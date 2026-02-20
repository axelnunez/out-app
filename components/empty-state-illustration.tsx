"use client";

type IllustrationType = "locked" | "empty-circle" | "seedling" | "headphones" | "wave";

export function EmptyStateIllustration({
  type,
  size = 80,
}: {
  type: IllustrationType;
  size?: number;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className="text-muted"
      xmlns="http://www.w3.org/2000/svg"
    >
      {type === "locked" && (
        <g opacity="0.5">
          {/* panda head */}
          <circle cx="50" cy="36" r="22" fill="currentColor" opacity="0.15" />
          <circle cx="37" cy="26" r="10" fill="currentColor" opacity="0.12" />
          <circle cx="63" cy="26" r="10" fill="currentColor" opacity="0.12" />
          <ellipse cx="42" cy="35" rx="7" ry="6" fill="currentColor" opacity="0.2" />
          <ellipse cx="58" cy="35" rx="7" ry="6" fill="currentColor" opacity="0.2" />
          <circle cx="42" cy="35" r="3" fill="currentColor" opacity="0.4" />
          <circle cx="58" cy="35" r="3" fill="currentColor" opacity="0.4" />
          <ellipse cx="50" cy="41" rx="2.5" ry="1.8" fill="currentColor" opacity="0.3" />
          {/* padlock */}
          <rect x="40" y="66" width="20" height="16" rx="3" fill="currentColor" opacity="0.2" />
          <path d="M44,66 V60 Q44,54 50,54 Q56,54 56,60 V66" stroke="currentColor" strokeWidth="2.5" fill="none" opacity="0.25" />
          <circle cx="50" cy="74" r="2" fill="currentColor" opacity="0.3" />
        </g>
      )}

      {type === "empty-circle" && (
        <g opacity="0.5">
          {/* left panda head */}
          <circle cx="25" cy="45" r="16" fill="currentColor" opacity="0.12" />
          <circle cx="16" cy="37" r="7" fill="currentColor" opacity="0.1" />
          <circle cx="34" cy="37" r="7" fill="currentColor" opacity="0.1" />
          <circle cx="21" cy="44" r="2" fill="currentColor" opacity="0.3" />
          <circle cx="29" cy="44" r="2" fill="currentColor" opacity="0.3" />
          {/* plus sign */}
          <text x="50" y="52" textAnchor="middle" fontSize="20" fill="var(--color-accent)" opacity="0.5" fontWeight="300">+</text>
          {/* right panda head */}
          <circle cx="75" cy="45" r="16" fill="currentColor" opacity="0.12" />
          <circle cx="66" cy="37" r="7" fill="currentColor" opacity="0.1" />
          <circle cx="84" cy="37" r="7" fill="currentColor" opacity="0.1" />
          <circle cx="71" cy="44" r="2" fill="currentColor" opacity="0.3" />
          <circle cx="79" cy="44" r="2" fill="currentColor" opacity="0.3" />
        </g>
      )}

      {type === "seedling" && (
        <g opacity="0.5">
          {/* panda head looking down */}
          <circle cx="50" cy="30" r="20" fill="currentColor" opacity="0.15" />
          <circle cx="38" cy="22" r="9" fill="currentColor" opacity="0.12" />
          <circle cx="62" cy="22" r="9" fill="currentColor" opacity="0.12" />
          <ellipse cx="44" cy="32" rx="5" ry="3" fill="currentColor" opacity="0.2" />
          <ellipse cx="56" cy="32" rx="5" ry="3" fill="currentColor" opacity="0.2" />
          <circle cx="44" cy="33" r="2.5" fill="currentColor" opacity="0.35" />
          <circle cx="56" cy="33" r="2.5" fill="currentColor" opacity="0.35" />
          <ellipse cx="50" cy="38" rx="2" ry="1.5" fill="currentColor" opacity="0.3" />
          {/* seedling */}
          <line x1="50" y1="82" x2="50" y2="68" stroke="var(--color-green)" strokeWidth="2" opacity="0.5" />
          <ellipse cx="44" cy="66" rx="6" ry="4" fill="var(--color-green)" opacity="0.3" transform="rotate(-20 44 66)" />
          <ellipse cx="56" cy="68" rx="5" ry="3.5" fill="var(--color-green)" opacity="0.3" transform="rotate(20 56 68)" />
          <ellipse cx="50" cy="84" rx="14" ry="3" fill="currentColor" opacity="0.1" />
        </g>
      )}

      {type === "headphones" && (
        <g opacity="0.5">
          {/* panda head */}
          <circle cx="50" cy="45" r="22" fill="currentColor" opacity="0.15" />
          <circle cx="37" cy="35" r="10" fill="currentColor" opacity="0.12" />
          <circle cx="63" cy="35" r="10" fill="currentColor" opacity="0.12" />
          <ellipse cx="42" cy="44" rx="6" ry="5" fill="currentColor" opacity="0.2" />
          <ellipse cx="58" cy="44" rx="6" ry="5" fill="currentColor" opacity="0.2" />
          <circle cx="42" cy="44" r="3" fill="currentColor" opacity="0.4" />
          <circle cx="58" cy="44" r="3" fill="currentColor" opacity="0.4" />
          <ellipse cx="50" cy="51" rx="2" ry="1.5" fill="currentColor" opacity="0.3" />
          <path d="M46,54 Q50,58 54,54" stroke="currentColor" strokeWidth="1.2" fill="none" opacity="0.25" />
          {/* headphones */}
          <path d="M26,42 Q26,22 50,22 Q74,22 74,42" stroke="var(--color-accent)" strokeWidth="3" fill="none" opacity="0.4" />
          <rect x="22" y="38" width="8" height="14" rx="4" fill="var(--color-accent)" opacity="0.35" />
          <rect x="70" y="38" width="8" height="14" rx="4" fill="var(--color-accent)" opacity="0.35" />
          {/* music notes */}
          <text x="80" y="28" fontSize="10" fill="var(--color-accent)" opacity="0.4">&#9834;</text>
          <text x="86" y="20" fontSize="8" fill="var(--color-accent)" opacity="0.3">&#9835;</text>
        </g>
      )}

      {type === "wave" && (
        <g opacity="0.5">
          {/* panda head */}
          <circle cx="50" cy="40" r="22" fill="currentColor" opacity="0.15" />
          <circle cx="37" cy="30" r="10" fill="currentColor" opacity="0.12" />
          <circle cx="63" cy="30" r="10" fill="currentColor" opacity="0.12" />
          <ellipse cx="42" cy="39" rx="6" ry="5.5" fill="currentColor" opacity="0.2" />
          <ellipse cx="58" cy="39" rx="6" ry="5.5" fill="currentColor" opacity="0.2" />
          <circle cx="42" cy="39" r="3" fill="currentColor" opacity="0.4" />
          <circle cx="58" cy="39" r="3" fill="currentColor" opacity="0.4" />
          <path d="M44,48 Q50,54 56,48" stroke="currentColor" strokeWidth="1.2" fill="none" opacity="0.3" />
          {/* waving arm */}
          <ellipse cx="74" cy="58" rx="7" ry="5" fill="currentColor" opacity="0.2" transform="rotate(-30 74 58)" />
          {/* body */}
          <ellipse cx="50" cy="72" rx="14" ry="10" fill="currentColor" opacity="0.1" />
        </g>
      )}
    </svg>
  );
}
