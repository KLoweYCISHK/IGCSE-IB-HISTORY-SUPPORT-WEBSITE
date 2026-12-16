import React from 'react';
import { Trash2, FolderOpen } from 'lucide-react';
import { deletePlan, useProgress } from '@/lib/progress';

// A student's saved answer plans, for one topic or (without topic) a whole unit.
export default function SavedPlans({ unit, topic, activeId, onOpen, onDeleted }) {
  const { plans } = useProgress();
  const list = Object.values(plans || {})
    .filter((p) => p.unit === unit && (!topic || p.topic === topic))
    .sort((a, b) => (b.updated || 0) - (a.updated || 0));
  if (list.length === 0) return null;

  return (
    <div className="space-y-2 border-t border-border pt-5">
      <p className="chrono-eyebrow">My saved plans{topic ? ` · ${topic}` : ''}</p>
      <ul className="space-y-2">
        {list.map((p) => {
          const n = Object.values(p.sides || {});
          return (
            <li key={p.id} className={`flex flex-wrap items-center gap-3 rounded-md border px-4 py-3 ${p.id === activeId ? 'border-[#1D4ED8] bg-blue-50/60' : 'border-border bg-background'}`}>
              <div className="flex-1 min-w-[200px]">
                <p className="text-sm font-semibold">{p.question}</p>
                <p className="text-xs text-foreground/60">
                  {!topic && `${p.topic} · `}{n.filter((s) => s === 'for').length} for · {n.filter((s) => s === 'against').length} against
                </p>
              </div>
              <button onClick={() => onOpen(p)} className="inline-flex items-center gap-1.5 min-h-[40px] rounded-md border border-border bg-background px-3 text-sm font-semibold hover:border-[#1D4ED8]">
                <FolderOpen className="w-4 h-4" /> Open
              </button>
              <button onClick={() => { deletePlan(p.id); onDeleted?.(p.id); }} aria-label={`Delete plan: ${p.question}`} className="p-2 rounded text-foreground/50 hover:text-destructive">
                <Trash2 className="w-4 h-4" />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
