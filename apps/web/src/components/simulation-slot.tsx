"use client";

import type { LessonViewProps } from "@htw/simulation-engine";
import dynamic from "next/dynamic";
import { Component, createContext, useContext, type ReactNode } from "react";
import { simulationRegistry } from "../simulations/registry";

const Language = createContext<LessonViewProps["locale"]>("vi");

function Skeleton() {
  const locale = useContext(Language);
  return <div role="status" className="grid min-h-64 place-items-center rounded-xl bg-tint motion-safe:animate-pulse">
    {locale === "vi" ? "Đang tải mô phỏng…" : "Loading simulation…"}
  </div>;
}

const views = Object.fromEntries(Object.entries(simulationRegistry).map(([id, loader]) => [
  id, dynamic<LessonViewProps>(loader, {
    ssr: false,
    loading: () => <Skeleton />,
  }),
]));

class ViewBoundary extends Component<{ fallback: ReactNode; children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export function SimulationSlot({ id, description, ...props }: LessonViewProps & { id: string; description?: string }) {
  const View = Object.hasOwn(views, id) ? views[id] : undefined;
  const fallback = <div role="alert" className="space-y-2 rounded-xl bg-tint p-4">
    <p className="font-semibold">{props.locale === "vi"
      ? "Không thể tải mô phỏng. Bạn vẫn có thể đọc lý thuyết và làm bài tập."
      : "Simulation unavailable. You can still read the theory and take the quiz."}</p>
    {description && <p>{description}</p>}
  </div>;
  return View ? <Language.Provider value={props.locale}>
    <ViewBoundary key={id} fallback={fallback}><View {...props} /></ViewBoundary>
  </Language.Provider> : fallback;
}
