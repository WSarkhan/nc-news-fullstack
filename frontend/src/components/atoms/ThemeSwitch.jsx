import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/atoms/ui/button";
import { useTheme } from "@/hooks/useTheme";

export function ThemeSwitch() {
  const { isDark, toggleTheme } = useTheme();
  return (
    <Button
      variant="ghost"
      size="icon"
      role="switch"
      aria-label="Dark mode"
      aria-checked={isDark}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggleTheme}
    >
      {isDark ? <Sun /> : <Moon />}
    </Button>
  );
}
