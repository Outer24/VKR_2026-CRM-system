const SVG_PROPS = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

const ICONS = {
  home: (
    <svg {...SVG_PROPS}>
      <path d="M3 10.5 12 4l9 6.5V19a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-8.5Z" />
    </svg>
  ),
  users: (
    <svg {...SVG_PROPS}>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c0-3.5 3.1-6 7-6s7 2.5 7 6" />
    </svg>
  ),
  file: (
    <svg {...SVG_PROPS}>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
      <path d="M14 3v5h5" />
    </svg>
  ),
  folder: (
    <svg {...SVG_PROPS}>
      <path d="M3 7a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
    </svg>
  ),
  card: (
    <svg {...SVG_PROPS}>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <path d="M3 10h18" />
    </svg>
  ),
  chart: (
    <svg {...SVG_PROPS}>
      <path d="M4 19V5" />
      <path d="M4 19h16" />
      <path d="M8 15V11" />
      <path d="M12 15V8" />
      <path d="M16 15v-5" />
    </svg>
  ),
  bell: (
    <svg {...SVG_PROPS}>
      <path d="M18 16H6l1.2-1.6A2 2 0 0 0 8 13V9a4 4 0 1 1 8 0v4c0 .5.2 1 .8 1.4L18 16Z" />
      <path d="M10 19a2 2 0 0 0 4 0" />
    </svg>
  ),
  book: (
    <svg {...SVG_PROPS}>
      <path d="M5 4h9a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4Z" />
      <path d="M8 4h9a3 3 0 0 1 3 3v13" />
    </svg>
  ),
  settings: (
    <svg {...SVG_PROPS}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v2M12 20v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2 12h2M20 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" />
    </svg>
  ),
};

export function SidebarIcon({ name }) {
  return ICONS[name] ?? ICONS.file;
}
