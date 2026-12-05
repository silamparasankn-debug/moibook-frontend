import { Button } from "@/common/ui/button";
import { useTheme } from "@/common/contexts";
import { MoonIcon, SunIcon } from "@/icons";

export default function ThemeToggler() {
  const { toggleTheme } = useTheme();

  return (
    <Button onClick={toggleTheme} className="size-14 rounded-full">
      <MoonIcon className="block dark:hidden" />
      <SunIcon className="hidden dark:block" />
    </Button>
  );
}
