/** Íconos de línea (estilo Lucide, trazados a mano). Usables en Astro y React. */
const PATHS = {
  chat: 'M21 11.5a8.4 8.4 0 0 1-9 8.4 8.6 8.6 0 0 1-3.8-.9L3 20.5l1.6-4.6A8.4 8.4 0 0 1 3.5 11.5 8.5 8.5 0 0 1 12 3a8.5 8.5 0 0 1 9 8.5Z M8.5 9.5c.3 2.6 2.4 4.8 5 5.2l1.3-1.2 2 .9-.4 1.6c-3.9.3-7.6-3.3-7.4-7.3l1.6-.4.9 2Z',
  bag: 'M6 7h12l1 13H5L6 7Z M9 7V6a3 3 0 0 1 6 0v1',
  menu: 'M4 7h16 M4 12h16 M4 17h10',
  x: 'M6 6l12 12 M18 6 6 18',
  search: 'M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14Z M20 20l-3.5-3.5',
  sliders: 'M4 7h9 M17 7h3 M15 5v4 M4 17h3 M11 17h9 M9 15v4',
  clock: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18Z M12 7v5l3 2',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  truck: 'M3 6h11v10H3z M14 10h4l3 3v3h-7 M7 19a2 2 0 1 0 0-.1 M17 19a2 2 0 1 0 0-.1',
  pay: 'M3 6h18v12H3z M3 10h18 M7 15h3',
  credit: 'M12 3v18 M16.5 7.5c-.8-1.2-2.4-2-4.5-2-2.6 0-4.5 1.3-4.5 3.2 0 4.3 9 2.3 9 6.6 0 1.9-2 3.2-4.6 3.2-2.2 0-3.9-.9-4.7-2.2',
  cash: 'M3 7h18v10H3z M12 9.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Z M6 10v4 M18 10v4',
  tag: 'M3 12V4h8l10 10-8 8L3 12Z M7.5 8a.5.5 0 1 0 0-.1',
  ruler: 'M3 16 16 3l5 5L8 21l-5-5Z M7 12l2 2 M10 9l2 2 M13 6l2 2',
  share: 'M18 8a3 3 0 1 0-2.8-4 M6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z M18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z M8.6 13.5l6.8 4 M15.4 6.5l-6.8 4',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1 M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  gift: 'M3 9h18v4H3z M5 13h14v8H5z M12 9v12 M12 9C9 9 7 8 7 6.2 7 4.5 9.3 4 12 9Z M12 9c3 0 5-1 5-2.8C17 4.5 14.7 4 12 9Z',
  arrow: 'M5 12h14 M13 6l6 6-6 6',
  plus: 'M12 5v14 M5 12h14',
  list: 'M9 6h11 M9 12h11 M9 18h11 M4 6h.01 M4 12h.01 M4 18h.01',
  send: 'M21 3 3 10.5l7 3 3 7L21 3Z M10 13.5 21 3',
  minus: 'M5 12h14',
  trash: 'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13',
  pin: 'M12 21s-7-6.2-7-11.5A7 7 0 0 1 12 2.5a7 7 0 0 1 7 7C19 14.8 12 21 12 21Z M12 7a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Z',
  camera: 'M4 8h3l2-3h6l2 3h3v12H4z M12 10a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z',
  music: 'M9 18V5l11-2v13 M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z M20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  upload: 'M12 16V4 M7 9l5-5 5 5 M4 20h16',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z',
  chevron: 'M6 9l6 6 6-6',
  zap: 'M13 2 4 14h7l-1 8 9-12h-7l1-8Z',
  shield: 'M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3Z M8.5 12l2.5 2.5 4.5-5',
  box: 'M3 7.5 12 3l9 4.5v9L12 21l-9-4.5v-9Z M3 7.5 12 12l9-4.5 M12 12v9',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M4 21c1-4 4-6 8-6s7 2 8 6',
  building: 'M4 21V5l8-2v18 M12 8h8v13 M7 8h2 M7 12h2 M7 16h2 M15 12h2 M15 16h2 M2 21h20',
  info: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18Z M12 11v6 M12 7.5v.5',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z',
  refresh: 'M20 11a8 8 0 0 0-14.6-4.5L3 9 M3 4v5h5 M4 13a8 8 0 0 0 14.6 4.5L21 15 M21 20v-5h-5',
} as const;

export type IconName = keyof typeof PATHS;

interface Props {
  name: IconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
  title?: string;
}

export default function Icon({ name, size = 20, className = '', strokeWidth = 2, title }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      focusable="false"
    >
      {title && <title>{title}</title>}
      <path d={PATHS[name]} />
    </svg>
  );
}
