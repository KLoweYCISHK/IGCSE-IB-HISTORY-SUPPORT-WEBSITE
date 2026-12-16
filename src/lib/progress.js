// Student progress, kept in this browser only (no accounts).
// Shape: { revised: {id: true}, saved: {id: true}, known: {id: true},
//         notes: {perspectiveId: {sup: [text], ch: [text], eval: text}},
//         plans: {planId: {id, unit, topic, question, sides: {perspectiveId: 'for'|'against'}, judgement, updated}},
//         last: {path, label, track} }
import { useSyncExternalStore } from 'react';

const KEY = 'history-support-progress-v1';
const EVENT = 'history-progress';
const EMPTY = { revised: {}, saved: {}, known: {}, notes: {}, plans: {}, last: null };

let cache = null;

function read() {
  if (cache) return cache;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    cache = { ...EMPTY, ...(raw && typeof raw === 'object' ? raw : {}) };
  } catch {
    cache = { ...EMPTY };
  }
  return cache;
}

function write(next) {
  cache = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode: keep in memory */ }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb) {
  const onStorage = (e) => { if (e.key === KEY) { cache = null; cb(); } };
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', onStorage);
  return () => { window.removeEventListener(EVENT, cb); window.removeEventListener('storage', onStorage); };
}

export function toggle(group, id) {
  const p = read();
  const set = { ...(p[group] || {}) };
  if (set[id]) delete set[id]; else set[id] = true;
  write({ ...p, [group]: set });
}

export function setFlag(group, id, on) {
  const p = read();
  const set = { ...(p[group] || {}) };
  if (on) set[id] = true; else delete set[id];
  write({ ...p, [group]: set });
}

// A student's own evidence for and against one perspective, plus their evaluation.
export function setNote(id, note) {
  const p = read();
  const notes = { ...(p.notes || {}) };
  const clean = { sup: note.sup || [], ch: note.ch || [], eval: note.eval || '' };
  if (!clean.sup.length && !clean.ch.length && !clean.eval.trim()) delete notes[id];
  else notes[id] = clean;
  write({ ...p, notes });
}

// A student's answer plan: their own question and the perspectives they set for and against it.
export function savePlan(plan) {
  const p = read();
  write({ ...p, plans: { ...(p.plans || {}), [plan.id]: { ...plan, updated: Date.now() } } });
}

export function deletePlan(id) {
  const p = read();
  const plans = { ...(p.plans || {}) };
  delete plans[id];
  write({ ...p, plans });
}

export function setLast(last) {
  const p = read();
  if (p.last?.path === last.path && p.last?.track === last.track) return;
  write({ ...p, last });
}

export function useProgress() {
  return useSyncExternalStore(subscribe, read, read);
}

// A short code students can copy to another device.
export function exportCode() {
  const { revised, saved, known, notes, plans } = read();
  const json = JSON.stringify({
    r: Object.keys(revised), s: Object.keys(saved), k: Object.keys(known),
    n: notes || {}, p: Object.values(plans || {}),
  });
  return btoa(unescape(encodeURIComponent(json)));
}

// Merges a code from another device into this one. Returns false if the code is not valid.
export function importCode(code) {
  try {
    const data = JSON.parse(decodeURIComponent(escape(atob(String(code).trim()))));
    const ids = (list) => (Array.isArray(list) ? list.filter((x) => typeof x === 'string' && x.length < 200).slice(0, 5000) : []);
    const p = read();
    const merge = (group, list) => ({ ...p[group], ...Object.fromEntries(ids(list).map((id) => [id, true])) });
    write({
      ...p,
      revised: merge('revised', data.r), saved: merge('saved', data.s), known: merge('known', data.k),
      notes: mergeNotes(p.notes || {}, data.n), plans: mergePlans(p.plans || {}, data.p),
    });
    return true;
  } catch {
    return false;
  }
}

const text = (v, max = 2000) => (typeof v === 'string' ? v.slice(0, max) : '');
const texts = (list) => (Array.isArray(list) ? list.map((x) => text(x, 600)).filter(Boolean).slice(0, 100) : []);

function mergeNotes(mine, incoming) {
  if (!incoming || typeof incoming !== 'object') return mine;
  const out = { ...mine };
  Object.entries(incoming).slice(0, 2000).forEach(([id, n]) => {
    if (typeof id !== 'string' || id.length > 200 || !n || typeof n !== 'object') return;
    const cur = out[id] || { sup: [], ch: [], eval: '' };
    out[id] = {
      sup: [...new Set([...cur.sup, ...texts(n.sup)])],
      ch: [...new Set([...cur.ch, ...texts(n.ch)])],
      eval: cur.eval || text(n.eval),
    };
  });
  return out;
}

function mergePlans(mine, incoming) {
  if (!Array.isArray(incoming)) return mine;
  const out = { ...mine };
  incoming.slice(0, 500).forEach((pl) => {
    if (!pl || typeof pl !== 'object' || typeof pl.id !== 'string' || pl.id.length > 60) return;
    const sides = {};
    if (pl.sides && typeof pl.sides === 'object') {
      Object.entries(pl.sides).slice(0, 200).forEach(([k, v]) => { if (v === 'for' || v === 'against') sides[k] = v; });
    }
    const clean = {
      id: pl.id, unit: text(pl.unit, 60), topic: text(pl.topic, 120), question: text(pl.question, 600),
      sides, judgement: text(pl.judgement), updated: Number(pl.updated) || Date.now(),
    };
    if (!out[pl.id] || (out[pl.id].updated || 0) < clean.updated) out[pl.id] = clean;
  });
  return out;
}
