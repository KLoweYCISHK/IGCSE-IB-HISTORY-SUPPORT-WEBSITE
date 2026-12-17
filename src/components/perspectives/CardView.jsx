import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Star, PenLine, Columns2, Pencil, Trash2, ArrowRight, ExternalLink } from 'lucide-react';
import { historianName, cardName } from '@/lib/perspectiveTopics';
import { toggle, useProgress } from '@/lib/progress';
import { SchoolTag, TypeTag, VerdictBadge, EssayStarters } from './PerspectiveCard';
import EvidencePanel from './EvidencePanel';

function Row({ label, children }) {
  return (
    <div className="grid sm:grid-cols-[150px_1fr] gap-1 sm:gap-4 py-2.5 border-b border-border last:border-0">
      <dt className="text-xs font-bold uppercase tracking-[0.08em] text-foreground/60 sm:pt-0.5">{label}</dt>
      <dd className="leading-relaxed">{children}</dd>
    </div>
  );
}

// The open card: the card's own details (read-only), then the student's evidence (saved on this device).
export default function CardView({ item, items, open, onOpenChange, onOpenCard, canManage, onEdit, onDelete, comparing, onCompare }) {
  const { saved } = useProgress();
  const [starters, setStarters] = useState(false);
  if (!item) return null;
  const isSaved = !!saved[item.id];
  const rival = item.challengedBy ? items.find((i) => i.id === item.challengedBy) : null;

  return (
    <Dialog open={open} onOpenChange={(o) => { setStarters(false); onOpenChange(o); }}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <VerdictBadge item={item} />
            <SchoolTag item={item} />
            <TypeTag item={item} />
          </div>
          <DialogTitle className="font-display text-2xl md:text-3xl leading-snug pt-2">{cardName(item)}</DialogTitle>
          <DialogDescription>{item.topic}</DialogDescription>
        </DialogHeader>

        <dl className="rounded-lg border border-border bg-[#F3F5F9] px-5 py-1">
          {item.question && <Row label="Question">{item.question}</Row>}
          <Row label="Argument">{item.argument}</Row>
          {historianName(item) && <Row label="Historian">{historianName(item)}</Row>}
          {item.reasoning && <Row label="Their reasoning">{item.reasoning}</Row>}
          {item.verdict && <Row label="Verdict">{item.verdict}</Row>}
          {rival && (
            <Row label="Challenged by">
              <button onClick={() => onOpenCard(rival.id)} className="inline-flex items-center gap-1.5 font-semibold text-[#1D4ED8] hover:underline text-left">
                {cardName(rival)} <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </Row>
          )}
          {(item.source_url || item.source_text) && (
            <Row label="Source">
              {item.source_text && <span className="block text-sm">{item.source_text}</span>}
              {item.source_url && (
                <a href={item.source_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8]">
                  Open source <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </Row>
          )}
        </dl>

        <div className="flex flex-wrap gap-2">
          <button onClick={() => toggle('saved', item.id)} aria-pressed={isSaved}
            className={`inline-flex items-center gap-1.5 min-h-[40px] rounded-full border px-4 text-sm font-semibold ${isSaved ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white' : 'border-border text-[#1D4ED8] hover:bg-[#1D4ED8]/10'}`}>
            <Star className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} /> {isSaved ? 'In my essay toolkit' : 'Save to my essay toolkit'}
          </button>
          <button onClick={() => setStarters((s) => !s)} aria-expanded={starters}
            className="inline-flex items-center gap-1.5 min-h-[40px] rounded-full bg-[#1D4ED8]/10 px-4 text-sm font-semibold text-[#1E40AF] hover:bg-[#1D4ED8]/20">
            <PenLine className="w-4 h-4" /> Use it in an essay
          </button>
          <button onClick={onCompare} aria-pressed={!!comparing}
            className={`inline-flex items-center gap-1.5 min-h-[40px] rounded-full border px-4 text-sm font-semibold ${comparing ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white' : 'border-border text-foreground/70 hover:border-[#1D4ED8]'}`}>
            <Columns2 className="w-4 h-4" /> {comparing ? 'Comparing' : 'Compare'}
          </button>
          {canManage && (
            <>
              <button onClick={onEdit} className="inline-flex items-center gap-1.5 min-h-[40px] rounded-full border border-border px-4 text-sm font-semibold hover:border-[#1D4ED8]">
                <Pencil className="w-4 h-4" /> Edit
              </button>
              <button onClick={onDelete} className="inline-flex items-center gap-1.5 min-h-[40px] rounded-full border border-border px-4 text-sm font-semibold hover:text-destructive">
                <Trash2 className="w-4 h-4" /> Delete
              </button>
            </>
          )}
        </div>
        {starters && <EssayStarters item={item} />}

        <div className="border-t border-border pt-5">
          <EvidencePanel key={item.id} item={item} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
