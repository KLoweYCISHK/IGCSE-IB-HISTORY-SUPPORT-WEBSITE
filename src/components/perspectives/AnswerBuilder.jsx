import React, { useEffect, useMemo, useState } from 'react';
import { Copy, Check, Lightbulb, Save, FilePlus2, AlertTriangle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { schoolOf, headline, EXAMPLE_QUESTIONS } from '@/lib/perspectiveTopics';
import { savePlan, useProgress } from '@/lib/progress';
import { SchoolTag, VerdictBadge } from './PerspectiveCard';
import SavedPlans from './SavedPlans';

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function SideButton({ on, onClick, colour, children }) {
  const base = colour === 'blue' ? 'border-[#1D4ED8] text-[#1D4ED8]' : 'border-[#C2410C] text-[#C2410C]';
  const active = colour === 'blue' ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white' : 'bg-[#C2410C] border-[#C2410C] text-white';
  return (
    <button onClick={onClick} aria-pressed={on}
      className={`min-h-[40px] rounded-md border px-3 text-sm font-semibold ${on ? active : `bg-background ${base}`}`}>
      {children}
    </button>
  );
}

// Students type any question, then set which perspectives argue for and against it.
export default function AnswerBuilder({ unit, topic, items, planToOpen, onPlanOpened }) {
  const { notes } = useProgress();
  const [planId, setPlanId] = useState(null);
  const [question, setQuestion] = useState('');
  const [sides, setSides] = useState({});
  const [judgement, setJudgement] = useState('');
  const [status, setStatus] = useState(null);
  const example = EXAMPLE_QUESTIONS[topic];

  const reset = () => { setPlanId(null); setQuestion(''); setSides({}); setJudgement(''); setStatus(null); };

  useEffect(() => { reset(); }, [topic]);

  useEffect(() => {
    if (!planToOpen) return;
    setPlanId(planToOpen.id);
    setQuestion(planToOpen.question || '');
    setSides(planToOpen.sides || {});
    setJudgement(planToOpen.judgement || '');
    setStatus(null);
    onPlanOpened?.();
  }, [planToOpen, onPlanOpened]);

  const useExample = () => {
    const next = {};
    items.forEach((i) => { const side = example.sides[schoolOf(i)]; if (side) next[i.id] = side; });
    setPlanId(null); setQuestion(example.question); setSides(next); setJudgement(''); setStatus(null);
  };

  const setSide = (id, side) => setSides((s) => {
    const next = { ...s };
    if (!side || next[id] === side) delete next[id]; else next[id] = side;
    return next;
  });

  // each chosen perspective brings its argument, verdict and the student's own saved evidence
  const argument = (item) => {
    const n = notes?.[item.id];
    return { item, sup: n?.sup || [], ch: n?.ch || [] };
  };
  const forArgs = useMemo(() => items.filter((i) => sides[i.id] === 'for').map(argument), [items, sides, notes]); // eslint-disable-line react-hooks/exhaustive-deps
  const againstArgs = useMemo(() => items.filter((i) => sides[i.id] === 'against').map(argument), [items, sides, notes]); // eslint-disable-line react-hooks/exhaustive-deps

  // all chosen perspectives reach the same verdict: the plan has no counter-argument yet
  const chosen = [...forArgs, ...againstArgs];
  const verdicts = new Set(chosen.map(({ item }) => (item.verdict || '').trim().toLowerCase()));
  const oneSided = chosen.length > 0 && verdicts.size === 1 && !verdicts.has('');

  const planText = () => {
    const block = (title, list) => [
      title,
      ...(list.length ? list.map(({ item, sup, ch }) => [
        `- ${item.verdict ? `${item.verdict} (${schoolOf(item) || 'school not set'})` : `${schoolOf(item) || 'Unknown'} view`}: ${item.argument || headline(item)}`,
        `  Evidence that supports: ${sup.length ? sup.join('; ') : '(add evidence)'}`,
        `  Evidence that challenges: ${ch.length ? ch.join('; ') : '(add evidence)'}`,
      ].join('\n')) : ['- (none chosen)']),
    ].join('\n');
    return [
      `Question: ${question || '(no question yet)'}`,
      '',
      block('Arguments for', forArgs),
      '',
      block('Arguments against', againstArgs),
      '',
      `My judgement: ${judgement || '(not written yet)'}`,
    ].join('\n');
  };

  const copy = async () => {
    try { await navigator.clipboard.writeText(planText()); setStatus('copied'); } catch { setStatus('nocopy'); }
  };
  const save = () => {
    if (!question.trim()) { setStatus('noquestion'); return; }
    const id = planId || newId();
    savePlan({ id, unit, topic, question: question.trim(), sides, judgement });
    setPlanId(id);
    setStatus('saved');
  };

  const column = (title, list, tint, colour, empty) => (
    <div className={`rounded-lg ${tint} p-5 space-y-3`}>
      <p className={`text-xs font-bold uppercase tracking-[0.08em] ${colour}`}>{title}</p>
      {list.length === 0 && <p className="text-sm text-foreground/60">{empty}</p>}
      {list.map(({ item, sup, ch }) => (
        <div key={item.id} className="rounded-md bg-background p-4 space-y-2 text-sm leading-relaxed">
          <div className="flex flex-wrap items-center gap-2"><VerdictBadge item={item} /><SchoolTag item={item} /></div>
          <p className="font-semibold">{item.argument || headline(item)}</p>
          <p><span className="font-semibold text-[#1D4ED8]">Evidence that supports:</span>{' '}
            {sup.length ? sup.join('; ') : <span className="text-foreground/60">Open the card in Step 1 to add some.</span>}
          </p>
          <p><span className="font-semibold text-[#C2410C]">Evidence that challenges:</span>{' '}
            {ch.length ? ch.join('; ') : <span className="text-foreground/60">Open the card in Step 1 to add some.</span>}
          </p>
        </div>
      ))}
    </div>
  );

  return (
    <section className="border border-border rounded-sm bg-card p-6 md:p-8 space-y-6" aria-labelledby="build-answer">
      <div className="space-y-2">
        <p className="chrono-eyebrow text-[#1D4ED8]">Step 2</p>
        <h3 id="build-answer" className="font-display text-2xl md:text-3xl">Build an answer</h3>
        <p className="max-w-2xl text-foreground/70">Type any question on {topic}, then choose which perspectives argue for and against it. Your evidence from Step 1 is pulled in.</p>
      </div>

      {example && (
        <div className="flex flex-wrap items-start gap-3 rounded-lg border border-dashed border-[#1D4ED8]/40 bg-blue-50/60 p-4">
          <Lightbulb className="w-5 h-5 text-[#1D4ED8] shrink-0 mt-0.5" />
          <div className="flex-1 min-w-[220px] space-y-1">
            <p className="text-sm font-semibold">Example: {example.question}</p>
            <p className="text-sm text-foreground/70">{example.tip}</p>
          </div>
          <button onClick={useExample} className="min-h-[40px] rounded-md bg-[#1D4ED8] px-4 text-sm font-semibold text-white">Try this example</button>
        </div>
      )}

      <div className="space-y-2">
        <label htmlFor={`q-${topic}`} className="text-sm font-semibold">Your question</label>
        <Input id={`q-${topic}`} value={question} onChange={(e) => { setQuestion(e.target.value); setStatus(null); }}
          placeholder={`Type a question about ${topic}`} className="h-12 text-base bg-background" />
      </div>

      <div className="space-y-2">
        <p className="text-sm font-semibold">Where does each perspective sit on this question?</p>
        {items.length === 0 && <p className="text-sm text-foreground/60">No perspectives on this topic yet.</p>}
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center gap-3 rounded-md border border-border bg-background px-4 py-3">
              <VerdictBadge item={item} />
              <SchoolTag item={item} />
              <span className="flex-1 min-w-[200px] text-sm leading-snug">{item.argument || headline(item)}</span>
              <div className="flex gap-1.5">
                <SideButton colour="blue" on={sides[item.id] === 'for'} onClick={() => setSide(item.id, 'for')}>For</SideButton>
                <SideButton colour="orange" on={sides[item.id] === 'against'} onClick={() => setSide(item.id, 'against')}>Against</SideButton>
                <button onClick={() => setSide(item.id, null)} aria-pressed={!sides[item.id]}
                  className={`min-h-[40px] rounded-md border px-3 text-sm ${!sides[item.id] ? 'border-foreground/40 bg-foreground/5 font-semibold' : 'border-border bg-background text-foreground/60'}`}>
                  Not used
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {oneSided && (
        <p role="status" className="flex items-center gap-2 rounded-lg border border-[#C2410C]/40 bg-orange-50 px-4 py-3 text-sm font-semibold text-[#9A3412]">
          <AlertTriangle className="w-4 h-4 shrink-0" /> Add a perspective that challenges this view.
        </p>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {column('Arguments for', forArgs, 'bg-blue-50', 'text-[#1D4ED8]', 'Choose a perspective that argues for.')}
        {column('Arguments against', againstArgs, 'bg-orange-50', 'text-[#C2410C]', 'Choose a perspective that argues against.')}
      </div>

      <div className="space-y-2">
        <label htmlFor={`jd-${topic}`} className="text-sm font-semibold">My judgement</label>
        <Textarea id={`jd-${topic}`} rows={3} value={judgement} onChange={(e) => { setJudgement(e.target.value); setStatus(null); }}
          placeholder="Which side is more convincing overall, and why?" className="bg-background" />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button onClick={save} className="inline-flex items-center gap-1.5 min-h-[44px] rounded-md bg-[#111827] px-4 text-sm font-semibold text-white">
          <Save className="w-4 h-4" /> {planId ? 'Update my plan' : 'Save my plan'}
        </button>
        <button onClick={copy} className="inline-flex items-center gap-1.5 min-h-[44px] rounded-md border border-border bg-background px-4 text-sm font-semibold">
          {status === 'copied' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} Copy plan
        </button>
        {(planId || question) && (
          <button onClick={reset} className="inline-flex items-center gap-1.5 min-h-[44px] rounded-md border border-border bg-background px-4 text-sm font-semibold">
            <FilePlus2 className="w-4 h-4" /> New question
          </button>
        )}
        <p aria-live="polite" className="text-sm font-semibold">
          {status === 'saved' && 'Saved on this device.'}
          {status === 'copied' && 'Copied. Paste it into your notes or a task.'}
          {status === 'nocopy' && 'Copying is blocked in this browser.'}
          {status === 'noquestion' && 'Type your question first.'}
        </p>
      </div>

      <SavedPlans unit={unit} topic={topic} activeId={planId}
        onOpen={(plan) => { setPlanId(plan.id); setQuestion(plan.question); setSides(plan.sides || {}); setJudgement(plan.judgement || ''); setStatus(null); }}
        onDeleted={(id) => { if (id === planId) reset(); }} />
    </section>
  );
}
