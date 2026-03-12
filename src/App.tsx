import React from "react";
import { ChipList, ChipItem } from "./components/ChipList";

const demoItems: ChipItem[] = Array.from({ length: 13 }).map((_, index) => ({
  id: String(index + 1),
  label: `Чипс ${index + 1}`
}));

export const App: React.FC = () => {
  return (
    <main className="page">
      <section className="panel">
        <h1 className="panel__title">Список чипсов</h1>
        <ChipList items={demoItems} overflowLabel="..." />
      </section>
    </main>
  );
};

