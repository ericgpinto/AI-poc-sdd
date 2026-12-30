export function AthleteAvatar() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className="size-10 shrink-0">
      <circle cx="20" cy="20" r="20" className="fill-avatar" />
      <circle cx="20" cy="15.5" r="6.5" className="fill-avatar-figure" />
      <path
        d="M8.5 33c1.6-6 6.1-9 11.5-9s9.9 3 11.5 9a19.9 19.9 0 0 1-23 0Z"
        className="fill-avatar-figure"
      />
    </svg>
  );
}
