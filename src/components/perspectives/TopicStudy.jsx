import React, { useMemo, useState } from 'react';
import { historianName } from '@/lib/perspectiveTopics';
import { editDb } from '@/api/editor';
import { useProgress } from '@/lib/progress';
import { SchoolTag, TypeTag, VerdictBadge } from './PerspectiveCard';
import CardView from './CardView';
import AnswerBuilder from './AnswerBuilder';
import LoadCardData from './LoadCardData';

// Edit mode: choose which question heading a card sits under.
function QuestionPicker({ item, questions, onMoved }) {
  const [busy, setBusy] = useState(false);
  const change = async (e) => {
    setBusy(true);
    try { await editDb.Perspective.update(item.id, { question: e.target.value }); onMoved(); } finally { setBusy(false); }
  };
  return (
    <label className="flex items-center gap-2 rounded-md border border-dashed border-[#1D4ED8]/60 bg-blue-50/60 px-2 py-1.5 text-xs font-semibold text-[#1D4ED8]">
      Question
      <select value={questions.includes(item.question) ? item.question : ''} onChange={change} disabled={busy}
        className="min-w-0 flex-1 rounded border border-border bg-background px-1.5 py-1 text-xs font-normal text-foreground">
        <option value="">Other perspectives</option>
        {questions.map((q) => <option key={q} value={q}>{q}</option>)}
      </select>
    </label>
  );
}

function CardFront({ item, count, onOpen, editMode, questions, onMoved }) {
  return (
    <div className="flex flex-col gap-2">
    <button onClick={onOpen}
      className="flex-1 text-left flex flex-col gap-3 rounded-lg border-2 border-border bg-card p-4 min-h-[170px] transition-colors hover:border-[#1D4ED8]">
      <VerdictBadge item={item} className="self-start" />
      <span className="font-display text-[17px] leading-snug">{item.argument}</span>
      {historianName(item) && <span className="text-sm text-foreground/70">{historianName(item)}</span>}
      <span className="mt-auto flex flex-wrap items-center gap-1.5 pt-1">
        <SchoolTag item={item} />
        <TypeTag item={item} />
      </span>
      <span className="text-xs font-semibold text-foreground/60">{count.sup} supporting · {count.ch} challenging</span>
    </button>
    {editMode && <QuestionPicker item={item} questions={questions} onMoved={onMoved} />}
    </div>
  );
}

// One topic at a time: cards grouped under the topic's questions, open a card to add evidence, then plan an essay.
export default function TopicStudy({ unit, topic, items, builderItems, questions = [], editMode, canManage, onEdit, onDelete, compare, onCompare, planToOpen, onPlanOpened, onReload }) {
  const { notes } = useProgress();
  const [openId, setOpenId] = useState(null);
  const opened = builderItems.find((i) => i.id === openId) || null;

  const groups = useMemo(() => {
    const heads = questions;
    const list = heads.map((q) => [q, items.filter((i) => i.question === q)]);
    const other = items.filter((i) => !i.question || !heads.includes(i.question));
    return [...list, [heads.length ? 'Other perspectives' : 'Perspectives', other]].filter(([, l]) => l.length);
  }, [items, questions]);

  const countOf = (item) => ({ sup: notes?.[item.id]?.sup?.length || 0, ch: notes?.[item.id]?.ch?.length || 0 });

  return (
    <div className="space-y-10">
      <section className="space-y-6" aria-labelledby="learn-perspectives">
        <div className="space-y-2">
          <p className="chrono-eyebrow text-[#1D4ED8]">Step 1</p>
          <h3 id="learn-perspectives" className="font-display text-2xl md:text-3xl">Learn the perspectives</h3>
          <p className="max-w-2xl text-foreground/70">Open a card to see the historian's reasoning, then add your own evidence that supports or challenges it.</p>
        </div>

        <LoadCardData unit={unit} topic={topic} items={builderItems} onLoaded={onReload} />

        {groups.length === 0 ? (
          <p className="text-foreground/60">No perspectives found for {topic}. Be the first to add one.</p>
        ) : groups.map(([q, list]) => (
          <div key={q} className="space-y-3">
            <h4 className="font-display text-xl md:text-2xl">{q}
              <span className="ml-3 text-sm font-semibold text-foreground/60">{list.length} card{list.length === 1 ? '' : 's'}</span>
            </h4>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {list.map((item) => <CardFront key={item.id} item={item} count={countOf(item)} onOpen={() => setOpenId(item.id)} editMode={editMode} questions={questions} onMoved={onReload} />)}
            </div>
          </div>
        ))}
      </section>

      <CardView
        item={opened}
        items={builderItems}
        open={!!opened}
        onOpenChange={(o) => !o && setOpenId(null)}
        onOpenCard={setOpenId}
        canManage={opened && canManage(opened)}
        onEdit={() => { const it = opened; setOpenId(null); onEdit(it); }}
        onDelete={() => { const it = opened; setOpenId(null); onDelete(it); }}
        comparing={opened && compare.some((c) => c.id === opened.id)}
        onCompare={() => { const it = opened; setOpenId(null); onCompare(it); }}
      />

      <AnswerBuilder unit={unit} topic={topic} items={builderItems} planToOpen={planToOpen} onPlanOpened={onPlanOpened} />
    </div>
  );
}
