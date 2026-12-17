import React, { useEffect, useState } from 'react';
import { store } from '@/api/firebaseClient';
import { editDb, getEditPassword } from '@/api/editor';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UNITS, PERSPECTIVE_TYPES, questionsFor, cardName } from '@/lib/perspectiveTopics';
import { useTopicQuestions } from '@/lib/topicQuestions';

// "  structuralist " → "Structuralist"; a typed school that matches a listed one takes the listed spelling,
// so the same school is never split into two groups.
function tidySchool(typed, listed) {
  const t = (typed || '').trim().replace(/\s+/g, ' ').replace(/\s+school$/i, '');
  if (!t) return '';
  return listed.find((s) => s.toLowerCase() === t.toLowerCase()) || t.charAt(0).toUpperCase() + t.slice(1);
}

// `schools` (optional): schools of thought already used in the bank, so ones students typed earlier appear in the list.
// `items` (optional): the unit's cards, for the question list and the "Challenged by" choice.
export default function AddPerspectiveDialog({ open, onOpenChange, unit, initial, onSaved, schools = [], items = [] }) {
  const [draft, setDraft] = useState({});
  const topicQuestions = useTopicQuestions(unit, draft.topic);
  const [saving, setSaving] = useState(false);
  const [ownSchool, setOwnSchool] = useState(false);
  useEffect(() => {
    if (!open) return;
    setDraft(initial || {});
    const listed = [...(UNITS[initial?.unit || unit]?.schools || []), ...schools];
    setOwnSchool(Boolean(initial?.school) && !listed.includes(initial.school));
  }, [open, initial]);
  const set = (k, v) => setDraft((d) => ({ ...d, [k]: v }));

  const allowUnitSelect = !unit;
  const effectiveUnit = draft.unit || unit;
  const unitSchools = UNITS[effectiveUnit]?.schools || [];
  const schoolOptions = [...unitSchools, ...schools.filter((s) => !unitSchools.includes(s))];
  const questionOptions = draft.topic ? questionsFor(draft.topic, items, topicQuestions.list) : [];
  const rivals = items.filter((i) => i.topic === draft.topic && i.id !== draft.id);

  const submit = async () => {
    setSaving(true);
    const { id, ...data } = draft;
    if (ownSchool) data.school = tidySchool(data.school, schoolOptions);
    const db = getEditPassword() ? editDb : store.entities;
    if (id) await db.Perspective.update(id, data);
    else await db.Perspective.create({ ...data, unit: effectiveUnit });
    setSaving(false);
    onOpenChange(false);
    onSaved();
  };

  // new perspectives must be evaluated; older ones can still be edited without one
  const evaluated = draft.id || (draft.evaluation || '').trim();
  const valid = draft.name && draft.topic && draft.argument && effectiveUnit && evaluated;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[88vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-3xl">{initial?.id ? 'Edit perspective' : 'Add a perspective'}</DialogTitle>
          <DialogDescription className="font-mono text-[11px] uppercase tracking-[0.2em]">
            {allowUnitSelect ? 'Choose a unit & topic' : UNITS[effectiveUnit]?.label}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {allowUnitSelect && (
            <div className="space-y-1.5">
              <p className="chrono-eyebrow">Unit</p>
              <Select value={draft.unit || ''} onValueChange={(v) => set('unit', v)}>
                <SelectTrigger><SelectValue placeholder="Choose a unit" /></SelectTrigger>
                <SelectContent>
                  {Object.keys(UNITS).map((k) => <SelectItem key={k} value={k}>{UNITS[k].label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="space-y-1.5">
            <p className="chrono-eyebrow">Which part of the unit?</p>
            <Select value={draft.topic || ''} onValueChange={(v) => set('topic', v)}>
              <SelectTrigger><SelectValue placeholder="Choose a topic" /></SelectTrigger>
              <SelectContent>
                {(UNITS[effectiveUnit]?.topics || []).map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          {questionOptions.length > 0 && (
            <div className="space-y-1.5">
              <p className="chrono-eyebrow">Question</p>
              <Select value={draft.question || 'none'} onValueChange={(v) => set('question', v === 'none' ? '' : v)}>
                <SelectTrigger><SelectValue placeholder="Choose a question" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Not sure / none</SelectItem>
                  {questionOptions.map((q) => <SelectItem key={q} value={q}>{q}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="space-y-1.5">
            <p className="chrono-eyebrow">School of thought</p>
            <Select
              value={ownSchool ? 'own' : draft.school || ''}
              onValueChange={(v) => { setOwnSchool(v === 'own'); set('school', v === 'none' || v === 'own' ? '' : v); }}
            >
              <SelectTrigger><SelectValue placeholder="Choose a school of thought" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Not sure / none</SelectItem>
                {schoolOptions.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                <SelectItem value="own">Other – type your own</SelectItem>
              </SelectContent>
            </Select>
            {ownSchool && (
              <Input autoFocus maxLength={40} value={draft.school || ''} onChange={(e) => set('school', e.target.value)} placeholder="Type the school of thought, e.g. Structuralist" />
            )}
          </div>
          <div className="space-y-1.5">
            <p className="chrono-eyebrow">The argument</p>
            <Textarea rows={3} value={draft.argument || ''} onChange={(e) => set('argument', e.target.value)} placeholder="One sentence: what does this perspective argue?" />
          </div>
          <div className="space-y-1.5">
            <p className="chrono-eyebrow">Their reasoning</p>
            <Input value={draft.reasoning || ''} onChange={(e) => set('reasoning', e.target.value)} placeholder="One line: the historian's own key evidence" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <p className="chrono-eyebrow">Verdict</p>
              <Input maxLength={24} value={draft.verdict || ''} onChange={(e) => set('verdict', e.target.value)} placeholder="1–2 words, e.g. Liberator" />
            </div>
            <div className="space-y-1.5">
              <p className="chrono-eyebrow">Type</p>
              <Select value={draft.type || 'none'} onValueChange={(v) => set('type', v === 'none' ? '' : v)}>
                <SelectTrigger><SelectValue placeholder="Historian or contemporary" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Not sure</SelectItem>
                  {PERSPECTIVE_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          {rivals.length > 0 && (
            <div className="space-y-1.5">
              <p className="chrono-eyebrow">Challenged by</p>
              <Select value={draft.challengedBy || 'none'} onValueChange={(v) => set('challengedBy', v === 'none' ? '' : v)}>
                <SelectTrigger><SelectValue placeholder="Choose the opposing card" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {rivals.map((i) => <SelectItem key={i.id} value={i.id}>{cardName(i)}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="space-y-1.5">
            <p className="chrono-eyebrow">Evaluation</p>
            <Textarea rows={4} value={draft.evaluation || ''} onChange={(e) => set('evaluation', e.target.value)} placeholder="How convincing is this perspective? What evidence supports this view? What does it leave out or play down? Who wrote it, when, and why might that shape it?" />
          </div>
          <div className="space-y-1.5">
            <p className="chrono-eyebrow">Historian</p>
            <Input value={draft.historian ?? draft.name ?? ''} onChange={(e) => setDraft((d) => ({ ...d, historian: e.target.value, name: e.target.value }))} placeholder="Name and date, e.g. Mosse (1958)" />
          </div>
          <div className="space-y-1.5">
            <p className="chrono-eyebrow">Where did you find it?</p>
            <Input value={draft.source_url || ''} onChange={(e) => set('source_url', e.target.value)} placeholder="Link (optional)" />
            <Textarea rows={2} value={draft.source_text || ''} onChange={(e) => set('source_text', e.target.value)} placeholder="…or describe the source (book, page, article)" />
          </div>
          <div className="space-y-1.5">
            <p className="chrono-eyebrow">Your name</p>
            <Input value={draft.student_name || ''} onChange={(e) => set('student_name', e.target.value)} placeholder="Added by" />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button disabled={!valid || saving} onClick={submit} className="bg-[#1D4ED8] hover:bg-[#1E40AF] text-white">
            {saving ? 'Saving…' : 'Submit perspective'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
