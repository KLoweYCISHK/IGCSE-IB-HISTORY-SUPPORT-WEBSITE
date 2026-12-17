import React, { useEffect, useState } from 'react';
import { ArrowUp, ArrowDown, Trash2, Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { editDb } from '@/api/editor';
import { saveQuestions } from '@/lib/topicQuestions';

// Editors only: add, rename, reorder and remove one topic's question headings.
// Renaming a question moves its cards with it; removing one sends its cards to "Other perspectives".
export default function QuestionsEditor({ open, onOpenChange, unit, topic, metaId, list, items, onSaved }) {
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (open) setRows(list.map((q) => ({ orig: q, text: q }))); }, [open, list]);

  const cardsOn = (q) => items.filter((i) => i.topic === topic && i.question === q);
  const edit = (i, text) => setRows((r) => r.map((row, j) => (j === i ? { ...row, text } : row)));
  const move = (i, d) => setRows((r) => {
    const n = [...r]; const j = i + d;
    if (j < 0 || j >= n.length) return r;
    [n[i], n[j]] = [n[j], n[i]];
    return n;
  });
  const remove = (i) => {
    const row = rows[i];
    const n = row.orig ? cardsOn(row.orig).length : 0;
    if (n && !window.confirm(`${n} card${n === 1 ? '' : 's'} sit under "${row.orig}". Remove the question? They will move to "Other perspectives".`)) return;
    setRows((r) => r.filter((_, j) => j !== i));
  };

  const save = async () => {
    setBusy(true);
    try {
      const kept = rows.filter((r) => r.text.trim());
      await saveQuestions(unit, topic, metaId, kept.map((r) => r.text));
      const updates = [];
      for (const r of kept) {
        if (r.orig && r.text.trim() !== r.orig) cardsOn(r.orig).forEach((c) => updates.push({ id: c.id, question: r.text.trim() }));
      }
      const keptOrig = new Set(kept.map((r) => r.orig).filter(Boolean));
      list.filter((q) => !keptOrig.has(q)).forEach((q) => cardsOn(q).forEach((c) => updates.push({ id: c.id, question: '' })));
      if (updates.length) await editDb.Perspective.bulkUpdate(updates);
      onSaved();
      onOpenChange(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Questions for {topic}</DialogTitle>
          <DialogDescription>Cards are grouped under these headings, in this order. Students can filter by them.</DialogDescription>
        </DialogHeader>

        <ol className="space-y-2">
          {rows.map((row, i) => (
            <li key={i} className="flex items-center gap-2">
              <span className="w-6 text-sm font-semibold text-foreground/50">{i + 1}</span>
              <Input value={row.text} onChange={(e) => edit(i, e.target.value)} placeholder="e.g. Why did he reform?" aria-label={`Question ${i + 1}`} />
              {row.orig && <span className="shrink-0 text-xs text-foreground/55 w-14 text-right">{cardsOn(row.orig).length} cards</span>}
              <button onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" className="p-2 rounded hover:bg-muted disabled:opacity-30"><ArrowUp className="w-4 h-4" /></button>
              <button onClick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label="Move down" className="p-2 rounded hover:bg-muted disabled:opacity-30"><ArrowDown className="w-4 h-4" /></button>
              <button onClick={() => remove(i)} aria-label="Remove question" className="p-2 rounded hover:text-destructive"><Trash2 className="w-4 h-4" /></button>
            </li>
          ))}
        </ol>

        <button onClick={() => setRows((r) => [...r, { orig: null, text: '' }])}
          className="inline-flex items-center gap-1.5 self-start min-h-[40px] rounded-md border border-border px-4 text-sm font-semibold hover:border-[#1D4ED8]">
          <Plus className="w-4 h-4" /> Add a question
        </button>

        <div className="flex justify-end gap-2 pt-2">
          <button onClick={() => onOpenChange(false)} className="min-h-[40px] rounded-md px-4 text-sm font-semibold hover:bg-muted">Cancel</button>
          <button onClick={save} disabled={busy} className="min-h-[40px] rounded-md bg-[#1D4ED8] px-5 text-sm font-semibold text-white disabled:opacity-60">
            {busy ? 'Saving…' : 'Save questions'}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
