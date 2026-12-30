export function SplitIdLogo() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="brand-mark"
    >
      <path
        d="M5 3.5H19V20.5L16 18.5L13 20.5L10 18.5L7 20.5L5 19V3.5Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 8.5H15.5M8.5 12H13.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle cx="16.5" cy="12" r="2" fill="var(--color-accent)" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  );
}
