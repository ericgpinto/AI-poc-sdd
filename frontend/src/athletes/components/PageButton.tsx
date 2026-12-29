import { BUTTON_CLASSES } from "@/athletes/lib/buttonClasses";

interface PageButtonProps {
  label: string;
  disabled: boolean;
  onClick: () => void;
}

export function PageButton({ label, disabled, onClick }: PageButtonProps) {
  return (
    <button
      type="button"
      className={BUTTON_CLASSES.secondary}
      disabled={disabled}
      onClick={onClick}
    >
      {label}
    </button>
  );
}
