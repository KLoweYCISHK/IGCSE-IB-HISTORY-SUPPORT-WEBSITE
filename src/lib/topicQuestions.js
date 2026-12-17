import { useCallback, useEffect, useState } from 'react';
import { store } from '@/api/firebaseClient';
import { editDb } from '@/api/editor';
import { TOPIC_QUESTIONS } from '@/lib/perspectiveTopics';

// Each topic's question headings are kept in PageMeta, one record per topic, as lines of text.
const pageKey = (unit, topic) => `perspective-questions:${unit}:${topic}`;
const toList = (text) => String(text || '').split('\n').map((q) => q.trim()).filter(Boolean);

export async function loadQuestions(unit, topic) {
  if (!unit || !topic || topic === 'all') return { id: null, list: [] };
  const rows = await store.entities.PageMeta.filter({ page: pageKey(unit, topic) });
  const meta = rows?.[0];
  if (meta) return { id: meta.id, list: toList(meta.questions) };
  return { id: null, list: TOPIC_QUESTIONS[topic] || [] };
}

export async function saveQuestions(unit, topic, id, list) {
  const questions = list.map((q) => q.trim()).filter(Boolean).join('\n');
  if (id) {
    await editDb.PageMeta.update(id, { questions });
    return id;
  }
  const made = await editDb.PageMeta.create({ page: pageKey(unit, topic), questions });
  return made.id;
}

export function useTopicQuestions(unit, topic) {
  const [state, setState] = useState({ id: null, list: [] });
  const reload = useCallback(async () => {
    try { setState(await loadQuestions(unit, topic)); } catch { setState({ id: null, list: TOPIC_QUESTIONS[topic] || [] }); }
  }, [unit, topic]);
  useEffect(() => { reload(); }, [reload]);
  return { ...state, reload };
}
