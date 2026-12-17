import React, { useState } from 'react';
import { DatabaseZap } from 'lucide-react';
import { editDb } from '@/api/editor';
import { useAdmin } from '@/lib/AdminContext';
import { ALEXANDER_CARDS } from '@/lib/alexanderCards';

const SETS = { 'Alexander II': ALEXANDER_CARDS };

const fieldsOf = ({ question, verdict, school, historian, type, argument, reasoning }) =>
  ({ question, verdict, school, historian, name: historian, type, argument, reasoning });

// Editors only: writes a topic's card set into the bank. Existing cards keep their ids (so students'
// saved evidence stays attached); new cards are created once and recognised again by seed_key.
export default function LoadCardData({ unit, topic, items, onLoaded }) {
  const { isAdmin } = useAdmin();
  const [busy, setBusy] = useState(false);
  const set = SETS[topic];
  if (!isAdmin || !set) return null;

  const findCard = (c) => items.find((i) => (c.id ? i.id === c.id : i.seed_key === c.key));
  const loaded = set.every((c) => {
    const i = findCard(c);
    return i && i.verdict === c.verdict && i.question === c.question && i.challengedBy;
  });
  if (loaded) return null;

  const load = async () => {
    if (!window.confirm(`Load the ${set.length} ${topic} cards? Existing cards are updated in place and new ones are added.`)) return;
    setBusy(true);
    try {
      const ids = {};
      for (const c of set) {
        const existing = findCard(c);
        if (existing) { ids[c.key] = existing.id; continue; }
        if (c.id) continue; // an old card was deleted; skip it rather than guess
        const made = await editDb.Perspective.create({ ...fieldsOf(c), unit, topic, seed_key: c.key, student_name: 'Miss Lowe' });
        ids[c.key] = made.id;
      }
      const updates = set.filter((c) => ids[c.key]).map((c) => {
        const old = items.find((i) => i.id === ids[c.key]);
        const keepOld = old && old.argument && old.argument !== c.argument && !old.argument_previous ? { argument_previous: old.argument } : {};
        return { id: ids[c.key], ...fieldsOf(c), ...keepOld, challengedBy: ids[c.challengedBy] || '' };
      });
      await editDb.Perspective.bulkUpdate(updates);
      onLoaded();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-dashed border-[#1D4ED8]/50 bg-blue-50/60 p-4">
      <DatabaseZap className="w-5 h-5 text-[#1D4ED8]" />
      <p className="flex-1 min-w-[220px] text-sm">Editor: the new {topic} card details (question, verdict, reasoning, type, challenged by) are ready to load.</p>
      <button onClick={load} disabled={busy} className="min-h-[40px] rounded-md bg-[#1D4ED8] px-4 text-sm font-semibold text-white disabled:opacity-60">
        {busy ? 'Loading…' : 'Load card data'}
      </button>
    </div>
  );
}
