import { Button } from "@/common/ui/button";
import { cn } from "@/common/utils";
import {
  CheckCircleIcon,
  InfoCircleIcon,
  OctagonAlertIcon,
  XIcon,
} from "@/icons";
import { Toast } from "@base-ui/react/toast";
import * as React from "react";

export const toastManager = Toast.createToastManager();

type ToastType = "default" | "success" | "error" | "warning" | "info" | "loading";

function ToastIcon({ type }: { type?: string }) {
  switch (type) {
    case "success":
      return <CheckCircleIcon className="size-5 text-green-500" />;
    case "error":
      return <OctagonAlertIcon className="size-5 text-red-500" />;
    case "warning":
      return <OctagonAlertIcon className="size-5 text-amber-500" />;
    case "info":
      return <InfoCircleIcon className="size-5 text-sky-500" />;
    default:
      return null;
  }
}

function ToastList() {
  const { toasts } = Toast.useToastManager();

  return toasts.map((item) => (
    <Toast.Root
      key={item.id}
      toast={item}
      className={cn(
        "pointer-events-auto relative z-50 flex w-full max-w-96 gap-3 rounded-xl border border-gray-200 bg-white p-3.5 text-gray-800 shadow-theme-lg dark:border-gray-800 dark:bg-[#1E2635] dark:text-white/90",
        "data-ending-style:opacity-0 data-ending-style:translate-y-2 data-starting-style:opacity-0 data-starting-style:translate-y-2",
        "transition-[opacity,transform] duration-200",
      )}
    >
      <ToastIcon type={item.type} />
      <Toast.Content className="flex min-w-0 flex-1 flex-col gap-0.5 pe-6">
        {item.title ? (
          <Toast.Title className="text-sm font-semibold text-gray-800 dark:text-white/90">
            {item.title}
          </Toast.Title>
        ) : null}
        {item.description ? (
          <Toast.Description className="text-sm text-gray-500 dark:text-gray-400">
            {item.description}
          </Toast.Description>
        ) : null}
      </Toast.Content>

      {item.actionProps ? (
        <Toast.Action
          render={
            <Button
              variant="outline"
              size="xs"
              className="shrink-0 self-center"
              {...item.actionProps}
            />
          }
        />
      ) : null}

      <Toast.Close
        render={
          <Button
            variant="ghost"
            size="icon-xs"
            className="absolute inset-e-2 top-2 text-gray-400 hover:text-gray-700 dark:hover:text-white"
            aria-label="Close notification"
          >
            <XIcon className="size-4" />
          </Button>
        }
      />
    </Toast.Root>
  ));
}

export function Toaster({
  className,
  ...props
}: React.ComponentProps<typeof Toast.Provider> & { className?: string }) {
  return (
    <Toast.Provider toastManager={toastManager} {...props}>
      <Toast.Portal>
        <Toast.Viewport
          className={cn(
            "pointer-events-none fixed inset-x-4 bottom-4 z-200 mx-auto flex w-auto max-w-96 flex-col-reverse gap-2 sm:inset-e-4 sm:inset-s-auto sm:mx-0",
            className,
          )}
        >
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  );
}

type ToastInput = {
  title: string;
  description?: string;
  type?: ToastType;
  timeout?: number;
};

export const toast = {
  add(options: ToastInput & { actionProps?: React.ComponentPropsWithoutRef<"button"> }) {
    return toastManager.add(options);
  },
  success(title: string, description?: string) {
    return toastManager.add({ title, description, type: "success" });
  },
  error(title: string, description?: string) {
    return toastManager.add({
      title,
      description,
      type: "error",
      priority: "high",
    });
  },
  info(title: string, description?: string) {
    return toastManager.add({ title, description, type: "info" });
  },
  warning(title: string, description?: string) {
    return toastManager.add({ title, description, type: "warning" });
  },
  close(id?: string) {
    toastManager.close(id);
  },
  promise: toastManager.promise.bind(toastManager),
};
