import type { Ref } from "react";
import { BUTTON_CLASSES } from "@/athletes/lib/buttonClasses";

interface PageButtonProps {
  label: string;
  disabled: boolean;
  ref?: Ref<HTMLButtonElement>;
  onClick: () => void;
}

export function PageButton(props: PageButtonProps) {
  const { label, disabled, ref, onClick } = props;
  return (
    <button
      ref={ref}
      type="button"
      className={BUTTON_CLASSES.secondary}
      disabled={disabled}
      onClick={onClick}
    >
      {label}
    </button>
  );
}
