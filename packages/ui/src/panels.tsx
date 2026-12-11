"use client";

import { Dialog, Tabs as PrimitiveTabs } from "radix-ui";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { cn, IconButton } from "./primitives";

export const Tabs = PrimitiveTabs.Root;

export function TabsList({ className, ...props }: ComponentProps<typeof PrimitiveTabs.List>) {
  return <PrimitiveTabs.List {...props} className={cn("flex flex-wrap gap-1 rounded-xl bg-tint p-1", className)} />;
}

export function TabsTrigger({ className, ...props }: ComponentProps<typeof PrimitiveTabs.Trigger>) {
  return <PrimitiveTabs.Trigger {...props} className={cn("min-h-11 flex-auto rounded-lg px-3 font-semibold text-muted hover:text-ink data-[state=active]:bg-surface data-[state=active]:text-ink data-[state=active]:shadow-sm", className)} />;
}

export function TabsContent({ className, ...props }: ComponentProps<typeof PrimitiveTabs.Content>) {
  return <PrimitiveTabs.Content {...props} className={cn("mt-4 rounded-lg", className)} />;
}

export function Drawer({
  trigger, title, closeLabel, children,
}: { trigger: ReactElement; title: string; closeLabel: string; children: ReactNode }) {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50" />
        <Dialog.Content aria-describedby={undefined} className="fixed inset-y-0 left-0 z-50 w-[min(24rem,90vw)] overflow-y-auto border-r border-line bg-surface p-5 text-ink shadow-xl">
          <div className="mb-5 flex items-center justify-between gap-3">
            <Dialog.Title className="text-xl font-bold">{title}</Dialog.Title>
            <Dialog.Close asChild>
              <IconButton label={closeLabel}><span aria-hidden="true">×</span></IconButton>
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
