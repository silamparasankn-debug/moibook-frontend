import { GoogleIcon, TwitterXIcon } from "@/icons";
import { type SocialAuthProvider } from "./types";

/** Social login button config (UI config, not mock domain data). */
export const socialProviders: SocialAuthProvider[] = [
  {
    id: "google",
    name: "Google",
    icon: <GoogleIcon className="size-5" />,
  },
  {
    id: "x",
    name: "X",
    icon: <TwitterXIcon className="size-5 fill-current" />,
  },
];
