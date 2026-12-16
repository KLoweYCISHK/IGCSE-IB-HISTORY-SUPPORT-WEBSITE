import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { schoolOf } from '@/lib/perspectiveTopics';
import { setNote, useProgress } from '@/lib/progress';

const EMPTY_NOTE = { sup: [], ch: [], eval: '' };

// A student's own evidence for and against one perspective. Saved on this device only.
export default function EvidencePanel({ item }) {
  const { notes } = useProgress();
  const note = notes?.[item.id] || EMPTY_NOTE;
  const [draft, setDraft] = useState('');
  const school = schoolOf(item);

  const add = (key) => {
    const t = draft.trim();
    if (!t) return;
    setNote(item.id, { ...note, [key]: [...note[key], t] });
    setDraft('');
  };
  const remove = (key, i) => setNote(item.id, { ...note, [key]: note[key].filter((_, j) => j !== i) });

  const column = (key, label, tint, colour) => (
    <div className={`rounded-lg ${tint} p-4 space-y-2`}>
      <p className={`text-sm font-bold ${colour}`}>{label} ({note[key].length})</p>
      {note[key].length === 0 && <p className="text-sm text-foreground/60">Nothing yet.</p>}
      <ul className="space-y-2">
        {note[key].map((t, i) => (
          <li key={`${i}-${t}`} className="flex items-start gap-2 rounded-md bg-background px-3 py-2 text-sm leading-snug">
            <span className="flex-1">{t}</span>
            <button onClick={() => remove(key, i)} aria-label="Remove this evidence" className="shrink-0 p-1 rounded text-foreground/50 hover:text-destructive">
              <X className="w-3.5 h-3.5" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div className="border border-border rounded-sm bg-card p-6 space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="font-display text-xl">My evidence{school ? ` on the ${school.toLowerCase()} view` : ''}</h4>
        <span className="text-xs text-foreground/60">Saved on this device only</span>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        {column('sup', 'Supports it', 'bg-blue-50', 'text-[#1D4ED8]')}
        {column('ch', 'Challenges it', 'bg-orange-50', 'text-[#C2410C]')}
      </div>

      <div className="space-y-2">
        <label htmlFor={`ev-${item.id}`} className="text-sm font-semibold">Add a piece of evidence</label>
        <Input id={`ev-${item.id}`} value={draft} onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add('sup'); } }}
          placeholder="e.g. a fact, date or statistic you have learned" className="h-11 bg-background" />
        <div className="flex flex-wrap gap-2">
          <button onClick={() => add('sup')} disabled={!draft.trim()}
            className="inline-flex items-center gap-1.5 min-h-[44px] rounded-md bg-[#1D4ED8] px-4 text-sm font-semibold text-white disabled:opacity-50">
            <Plus className="w-4 h-4" /> Supports it
          </button>
          <button onClick={() => add('ch')} disabled={!draft.trim()}
            className="inline-flex items-center gap-1.5 min-h-[44px] rounded-md bg-[#C2410C] px-4 text-sm font-semibold text-white disabled:opacity-50">
            <Plus className="w-4 h-4" /> Challenges it
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor={`evl-${item.id}`} className="text-sm font-semibold">Evaluation: how convincing is this view?</label>
        <Textarea id={`evl-${item.id}`} rows={3} value={note.eval}
          onChange={(e) => setNote(item.id, { ...note, eval: e.target.value })}
          placeholder="Weigh your evidence. Which side is stronger, and why?" className="bg-background" />
      </div>
    </div>
  );
}
