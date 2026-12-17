import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { setNote, useProgress } from '@/lib/progress';

const EMPTY_NOTE = { sup: [], ch: [], eval: '' };

function EvidenceBox({ item, note, field, title, verb, tint, colour, button }) {
  const [draft, setDraft] = useState('');
  const list = note[field];
  const id = `ev-${field}-${item.id}`;
  const add = () => {
    const t = draft.trim();
    if (!t) return;
    setNote(item.id, { ...note, [field]: [...list, t] });
    setDraft('');
  };
  const remove = (i) => setNote(item.id, { ...note, [field]: list.filter((_, j) => j !== i) });

  return (
    <div className={`rounded-lg ${tint} p-4 space-y-3`}>
      <p className={`text-sm font-bold ${colour}`}>{title} ({list.length})</p>
      {list.length > 0 && (
        <ul className="space-y-2">
          {list.map((t, i) => (
            <li key={`${i}-${t}`} className="flex items-start gap-2 rounded-md bg-background px-3 py-2 text-sm leading-snug">
              <span className="flex-1">{t}</span>
              <button onClick={() => remove(i)} aria-label="Remove this evidence" className="shrink-0 p-1 rounded text-foreground/50 hover:text-destructive">
                <X className="w-3.5 h-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <label htmlFor={id} className="block text-sm text-foreground/75">This {verb} the argument because…</label>
      <Textarea id={id} rows={2} value={draft} onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); add(); } }}
        placeholder={`This ${verb} the argument because…`} className="bg-background" />
      <button onClick={add} disabled={!draft.trim()}
        className={`inline-flex items-center gap-1.5 min-h-[44px] rounded-md ${button} px-4 text-sm font-semibold text-white disabled:opacity-50`}>
        <Plus className="w-4 h-4" /> Add
      </button>
    </div>
  );
}

// A student's own evidence for and against one perspective. Saved on this device only.
export default function EvidencePanel({ item }) {
  const { notes } = useProgress();
  const note = { ...EMPTY_NOTE, ...(notes?.[item.id] || {}) };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="font-display text-xl">My evidence</h4>
        <span className="text-xs text-foreground/60">Saved on this device only</span>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <EvidenceBox item={item} note={note} field="sup" title="Evidence that supports" verb="supports"
          tint="bg-blue-50" colour="text-[#1D4ED8]" button="bg-[#1D4ED8]" />
        <EvidenceBox item={item} note={note} field="ch" title="Evidence that challenges" verb="challenges"
          tint="bg-orange-50" colour="text-[#C2410C]" button="bg-[#C2410C]" />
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
