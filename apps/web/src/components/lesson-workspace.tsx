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
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(11rem,0.8fr)_minmax(0,2fr)_minmax(16rem,1.2fr)] xl:grid-cols-[minmax(13rem,0.8fr)_minmax(0,2fr)_minmax(19rem,1.2fr)]">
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
            <TabsList aria-label={panelsLabel}>
              {tabs.map((tab) => <TabsTrigger key={tab.id} value={tab.id}>{tab.label}</TabsTrigger>)}
            </TabsList>
            {tabs.map((tab) => <TabsContent key={tab.id} value={tab.id}>{tab.content}</TabsContent>)}
          </Tabs>
        </Card>
      </aside>
    </div>
  );
}
