/** 직접 그린 선 아이콘 — 굵기 1.6, 16칸 기준 한 벌 */
const PATHS = {
  down: <path d="M8 2.5v11M3.5 9 8 13.5 12.5 9" />,
  out: <path d="M5 11 11.5 4.5M6 4.5h5.5V10" />,
  search: (
    <>
      <circle cx="7" cy="7" r="4.5" />
      <path d="m10.5 10.5 3.5 3.5" />
    </>
  ),
  check: <path d="m3 8.5 3.2 3.2L13 4.8" />,
  copy: (
    <>
      <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
      <path d="M10.5 5.5v-2a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2" />
    </>
  ),
  sort: <path d="M5 3v10M2.5 10.5 5 13l2.5-2.5M11 13V3M8.5 5.5 11 3l2.5 2.5" />,
  download: <path d="M8 2.5v8M4.5 7.5 8 11l3.5-3.5M3 13.5h10" />,
  close: <path d="m4 4 8 8M12 4l-8 8" />,
  prev: <path d="M13.5 8h-11M7 3.5 2.5 8 7 12.5" />,
  next: <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" />,
  layers: <path d="m8 2 6 3-6 3-6-3 6-3ZM2.5 8.5 8 11l5.5-2.5M2.5 11.5 8 14l5.5-2.5" />,
  minus: <path d="M3 8h10" />,
  plus: <path d="M3 8h10M8 3v10" />,
  mail: (
    <>
      <rect x="2" y="3.5" width="12" height="9" rx="1.5" />
      <path d="m2.5 5 5.5 4 5.5-4" />
    </>
  ),
  phone: (
    <>
      <rect x="4.5" y="1.5" width="7" height="13" rx="1.5" />
      <path d="M7.2 12h1.6" />
    </>
  ),
};

export type IconName = keyof typeof PATHS;

export default function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  );
}
