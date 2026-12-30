import { BUTTON_CLASSES } from "@/shared/lib/buttonClasses";
import { MoonIcon } from "@/theme/components/MoonIcon";
import { SunIcon } from "@/theme/components/SunIcon";
import { useTheme } from "@/theme/hooks/useTheme";
import { TOGGLE_THEME_LABELS } from "@/theme/lib/themeMessages";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      className={BUTTON_CLASSES.icon}
      aria-label={TOGGLE_THEME_LABELS[theme]}
      onClick={toggleTheme}
    >
      {theme === "light" ? <MoonIcon /> : <SunIcon />}
    </button>
  );
}
