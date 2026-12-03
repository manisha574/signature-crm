import type { IconName } from "../lib/mock-data";

type IconProps = {
  name: IconName | "menu" | "bell" | "chevron" | "building";
  className?: string;
};

const common = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function Icon({ name, className = "h-5 w-5" }: IconProps) {
  const svgProps = {
    ...common,
    className,
    viewBox: "0 0 24 24",
    "aria-hidden": true as const,
    focusable: false as const,
  };

  switch (name) {
    case "building":
      return <svg {...svgProps}><path d="M3 21h18M5 21V9l7-6 7 6v12M9 21v-5h6v5M8 10h.01M12 8h.01M16 10h.01M12 12h.01" /></svg>;
    case "activity":
      return <svg {...svgProps}><path d="M3 12h4l3-8 4 16 3-8h4" /></svg>;
    case "hourglass":
      return <svg {...svgProps}><path d="M6 3h12M6 21h12M7 3c0 5 5 5 5 9s-5 4-5 9m10-18c0 5-5 5-5 9s5 4 5 9M9 7h6M9 17h6" /></svg>;
    case "checkCircle":
      return <svg {...svgProps}><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16.5 9" /></svg>;
    case "home":
      return <svg {...svgProps}><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" /></svg>;
    case "customers":
      return <svg {...svgProps}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
    case "investors":
      return <svg {...svgProps}><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v5c0 1.66 3.58 3 8 3 .8 0 1.57-.05 2.3-.15M4 10v5c0 1.66 3.58 3 8 3 .8 0 1.57-.05 2.3-.15M4 15v4c0 1.66 3.58 3 8 3 1.3 0 2.52-.16 3.58-.44M20 8v7M16 10.5c1.13-.3 2.52-.5 4-.5" /></svg>;
    case "bookings":
      return <svg {...svgProps}><rect x="3" y="4.5" width="18" height="17" rx="2" /><path d="M16 2.5v4M8 2.5v4M3 9h18M12 12v6M9 15h6" /></svg>;
    case "sales":
      return <svg {...svgProps}><text x="5.5" y="19" fill="currentColor" stroke="none" fontSize="19" fontWeight="600">₹</text></svg>;
    case "layers":
      return <svg {...svgProps}><path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5" /></svg>;
    case "userPlus":
      return <svg {...svgProps}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM19 8v6M16 11h6" /></svg>;
    case "award":
      return <svg {...svgProps}><circle cx="12" cy="9" r="6" /><path d="m8.5 13.8-1 7 4.5-2.5 4.5 2.5-1-7M10 9l1.3 1.3L14.5 7" /></svg>;
    case "lightning":
      return <svg {...svgProps}><path d="M13 2 4 14h6l-1 8 11-14h-6l-1-6Z" /></svg>;
    case "list":
      return <svg {...svgProps}><rect x="3.5" y="3" width="17" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5M6 8h.01M6 12h.01M6 16h.01" /></svg>;
    case "coins":
      return <svg {...svgProps}><ellipse cx="9" cy="6" rx="6" ry="2.5" /><path d="M3 6v4c0 1.4 2.7 2.5 6 2.5M3 10v4c0 1.4 2.7 2.5 6 2.5M15 10.5c3.3 0 6-1.1 6-2.5s-2.7-2.5-6-2.5-6 1.1-6 2.5v11c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-11M9 13c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5M9 17c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5" /></svg>;
    case "team":
      return <svg {...svgProps}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
    case "reports":
      return <svg {...svgProps}><path d="M4 20V11h4v9M10 20V5h4v15M16 20V8h4v12M2 20h20" /></svg>;
    case "hierarchy":
      return <svg {...svgProps}><rect x="9" y="3" width="6" height="5" rx="1" /><rect x="2" y="16" width="6" height="5" rx="1" /><rect x="16" y="16" width="6" height="5" rx="1" /><path d="M12 8v4m-7 4v-4h14v4" /></svg>;
    case "project":
      return <svg {...svgProps}><path d="M3 21h18M5 21V7l7-4 7 4v14M9 9h.01M15 9h.01M9 13h.01M15 13h.01M10 21v-4h4v4" /></svg>;
    case "approval":
      return <svg {...svgProps}><circle cx="9" cy="8" r="5" /><path d="M2 21v-2a7 7 0 0 1 12-4.9M15 19l2 2 5-5" /></svg>;
    case "clock":
      return <svg {...svgProps}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
    case "check":
      return <svg {...svgProps}><path d="m5 12 4 4L19 6" /></svg>;
    case "close":
      return <svg {...svgProps}><circle cx="12" cy="12" r="9" /><path d="m9 9 6 6m0-6-6 6" /></svg>;
    case "arrowRight":
      return <svg {...svgProps}><path d="M4 12h16m-7-7 7 7-7 7" /></svg>;
    case "trend":
      return <svg {...svgProps}><path d="m3 17 6-6 4 4 8-9M14 6h7v7" /></svg>;
    case "payments":
      return <svg {...svgProps}><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v5c0 1.66 3.58 3 8 3M4 10v5c0 1.66 2.55 2.75 5.5 2.96M20 8v4M16 10.5c1.13-.3 2.52-.5 4-.5M16 16h6M19 13v6" /></svg>;
    case "commission":
      return <svg {...svgProps}><path d="M19 5 5 19M8 5H5v3M16 19h3v-3M3 12a9 9 0 0 1 15.36-6.36M21 12a9 9 0 0 1-15.36 6.36" /><circle cx="8" cy="8" r="1" /><circle cx="16" cy="16" r="1" /></svg>;
    case "targets":
      return <svg {...svgProps}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /><path d="m21 3-7 7" /></svg>;
    case "settings":
      return <svg {...svgProps}><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" /><path d="m19.4 15 .1.1a1.8 1.8 0 1 1-2.5 2.5l-.1-.1a1.8 1.8 0 0 0-3 .9v.2a1.8 1.8 0 1 1-3.6 0v-.2a1.8 1.8 0 0 0-3-.9l-.1.1a1.8 1.8 0 1 1-2.5-2.5l.1-.1a1.8 1.8 0 0 0-.9-3h-.2a1.8 1.8 0 1 1 0-3.6h.2a1.8 1.8 0 0 0 .9-3l-.1-.1a1.8 1.8 0 1 1 2.5-2.5l.1.1a1.8 1.8 0 0 0 3-.9v-.2a1.8 1.8 0 1 1 3.6 0v.2a1.8 1.8 0 0 0 3 .9l.1-.1a1.8 1.8 0 1 1 2.5 2.5l-.1.1a1.8 1.8 0 0 0 .9 3h.2a1.8 1.8 0 1 1 0 3.6h-.2a1.8 1.8 0 0 0-.9 3Z" /></svg>;
    case "logout":
      return <svg {...svgProps}><path d="m8 7-5 5 5 5M3 12h12M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></svg>;
    case "menu":
      return <svg {...svgProps}><path d="M4 6h16M4 12h16M4 18h16" /></svg>;
    case "bell":
      return <svg {...svgProps}><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></svg>;
    case "chevron":
      return <svg {...svgProps}><path d="m6 9 6 6 6-6" /></svg>;
  }
}
