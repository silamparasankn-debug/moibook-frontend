import {
  BoxIcon,
  LayoutGridIcon,
  ListIcon,
  UsersIcon,
} from "@/icons";
import type { NavItem } from "./types";

/** App navigation config (not domain mock data). */
export const navItems: NavItem[] = [
  {
    icon: <LayoutGridIcon className="size-6" />,
    key: "dashboard",
    path: "/",
  },
  {
    icon: <UsersIcon className="size-6" />,
    key: "members",
    path: "/members",
  },
  {
    icon: <ListIcon className="size-6" />,
    key: "events",
    path: "/events",
  },
  {
    icon: <BoxIcon className="size-6" />,
    key: "moiTransactions",
    path: "/transactions",
  },
];

export const othersItems: NavItem[] = [];

export const supportItems: NavItem[] = [];
