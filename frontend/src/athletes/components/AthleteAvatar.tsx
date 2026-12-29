import avatarUrl from "@/athletes/assets/athlete-avatar.svg";

export function AthleteAvatar() {
  return (
    <img
      src={avatarUrl}
      alt=""
      aria-hidden="true"
      className="size-10 shrink-0"
    />
  );
}
