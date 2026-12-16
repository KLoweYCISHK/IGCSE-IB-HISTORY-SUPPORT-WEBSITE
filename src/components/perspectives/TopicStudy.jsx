import React, { useEffect, useState } from 'react';
import { headline } from '@/lib/perspectiveTopics';
import { useProgress } from '@/lib/progress';
import PerspectiveCard, { SchoolTag } from './PerspectiveCard';
import EvidencePanel from './EvidencePanel';
import AnswerBuilder from './AnswerBuilder';

// One topic at a time: learn the perspectives, test them with your own evidence, then build an answer.
export default function TopicStudy({ unit, topic, items, builderItems, query, canManage, onEdit, onDelete, compare, onCompare, planToOpen, onPlanOpened }) {
  const { notes } = useProgress();
  const [selectedId, setSelectedId] = useState(items[0]?.id || null);

  useEffect(() => {
    if (!items.some((i) => i.id === selectedId)) setSelectedId(items[0]?.id || null);
  }, [items, selectedId]);

  const selected = items.find((i) => i.id === selectedId);

  return (
    <div className="space-y-10">
      <section className="space-y-5" aria-labelledby="learn-perspectives">
        <div className="space-y-2">
          <p className="chrono-eyebrow text-[#1D4ED8]">Step 1</p>
          <h3 id="learn-perspectives" className="font-display text-2xl md:text-3xl">Learn the perspectives</h3>
          <p className="max-w-2xl text-foreground/70">Choose a perspective to read it, then add your own evidence that supports or challenges it.</p>
        </div>

        {items.length === 0 ? (
          <p className="text-foreground/60">No perspectives found for {topic}. Be the first to add one.</p>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {items.map((item) => {
                const n = notes?.[item.id];
                const count = (n?.sup?.length || 0) + (n?.ch?.length || 0);
                const on = item.id === selectedId;
                return (
                  <button key={item.id} onClick={() => setSelectedId(item.id)} aria-pressed={on}
                    className={`text-left flex flex-col gap-3 rounded-lg border-2 p-4 min-h-[150px] transition-colors ${on ? 'border-[#1D4ED8] bg-card' : 'border-border bg-[#F3F5F9] hover:border-[#1D4ED8]/50'}`}>
                    <SchoolTag item={item} />
                    <span className="font-display text-[17px] leading-snug">{headline(item)}</span>
                    <span className="mt-auto text-xs text-foreground/60">
                      {count ? `${n.sup.length} for · ${n.ch.length} against` : 'Add your evidence'}
                    </span>
                  </button>
                );
              })}
            </div>

            {selected && (
              <div className="grid lg:grid-cols-2 gap-6 items-start">
                <PerspectiveCard
                  item={selected}
                  query={query}
                  canManage={canManage(selected)}
                  onEdit={() => onEdit(selected)}
                  onDelete={() => onDelete(selected)}
                  comparing={compare.some((c) => c.id === selected.id)}
                  onCompare={() => onCompare(selected)}
                />
                <EvidencePanel key={selected.id} item={selected} />
              </div>
            )}
          </>
        )}
      </section>

      <AnswerBuilder unit={unit} topic={topic} items={builderItems} planToOpen={planToOpen} onPlanOpened={onPlanOpened} />
    </div>
  );
}
