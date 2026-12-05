import { Avatar, AvatarFallback } from "@/common/ui/avatar";
import { cn } from "@/common/utils";
import { Link } from "react-router";

const AVATAR_COLORS = [
  "bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-400",
  "bg-pink-50 text-pink-600 dark:bg-pink-500/15 dark:text-pink-400",
  "bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400",
  "bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400",
  "bg-green-50 text-green-600 dark:bg-green-500/15 dark:text-green-400",
  "bg-purple-50 text-purple-600 dark:bg-purple-500/15 dark:text-purple-400",
];

export function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function getAvatarClassName(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash + seed.charCodeAt(i) * (i + 1)) % AVATAR_COLORS.length;
  }
  return AVATAR_COLORS[hash];
}

export function AvatarCell({
  title,
  subtitle,
  seed,
  to,
}: {
  title: string;
  subtitle?: string | null;
  seed?: string;
  to?: string;
}) {
  const colorSeed = seed || title;
  const titleNode = to ? (
    <Link
      to={to}
      className="block text-sm font-medium text-brand-500 hover:underline dark:text-brand-400"
    >
      {title}
    </Link>
  ) : (
    <span className="block text-sm font-medium text-gray-800 dark:text-white/90">
      {title}
    </span>
  );

  return (
    <div className="flex items-center gap-3">
      <Avatar className="size-10">
        <AvatarFallback
          className={cn(
            "size-full text-xs font-semibold select-none",
            getAvatarClassName(colorSeed),
          )}
        >
          {getInitials(title)}
        </AvatarFallback>
      </Avatar>
      <div>
        {titleNode}
        {subtitle ? (
          <span className="block text-sm text-gray-500 dark:text-gray-400">
            {subtitle}
          </span>
        ) : null}
      </div>
    </div>
  );
}
