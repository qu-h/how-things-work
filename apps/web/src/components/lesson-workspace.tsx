"use client";

import { Button, Card, Drawer, Tabs, TabsContent, TabsList, TabsTrigger } from "@htw/ui";
import type { ReactNode } from "react";

type LessonTab = { id: string; label: string; content: ReactNode };

export function LessonWorkspace({
  outlineLabel, closeLabel, panelsLabel, outline, simulation, tabs,
}: {
  outlineLabel: string;
  closeLabel: string;
  panelsLabel: string;
  outline: ReactNode;
  simulation: ReactNode;
  tabs: readonly [LessonTab, ...LessonTab[]];
}) {
  return (
    <div className={simulation ? "grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(11rem,0.8fr)_minmax(0,2fr)_minmax(16rem,1.2fr)] xl:grid-cols-[minmax(13rem,0.8fr)_minmax(0,2fr)_minmax(19rem,1.2fr)]"
      : "grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(12rem,1fr)_minmax(0,3fr)] lg:max-w-6xl"}>
      <div className="lg:hidden">
        <Drawer title={outlineLabel} closeLabel={closeLabel} trigger={<Button variant="outline">{outlineLabel}</Button>}>
          {outline}
        </Drawer>
      </div>
      <aside className="hidden lg:block" aria-label={outlineLabel}>
        <Card className="p-4 sm:p-4">
          <h2 className="mb-3 text-lg font-bold">{outlineLabel}</h2>
          {outline}
        </Card>
      </aside>
      {simulation}
      <aside aria-label={panelsLabel} className="min-w-0">
        <Card className="p-4 sm:p-4">
          <Tabs defaultValue={tabs[0].id} activationMode="manual">
            <TabsList aria-label={panelsLabel} className={simulation ? "grid grid-cols-2 gap-2 p-2 sm:grid-cols-4 lg:grid-cols-2" : "grid grid-cols-2 gap-2 p-2"}>
              {tabs.map((tab) => <TabsTrigger key={tab.id} value={tab.id}
                className="min-w-0 px-1 py-2 leading-snug data-[state=active]:underline underline-offset-4">
                {tab.label}
              </TabsTrigger>)}
            </TabsList>
            {tabs.map((tab) => <TabsContent key={tab.id} value={tab.id}>{tab.content}</TabsContent>)}
          </Tabs>
        </Card>
      </aside>
    </div>
  );
}
