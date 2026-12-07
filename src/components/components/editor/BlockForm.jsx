import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import RichTextEditor from './RichTextEditor';
import TableEditor from './TableEditor';
import ImageUploadField from './ImageUploadField';
import FileUploadField from './FileUploadField';
import ImageBlock, { DEFAULT_SIDE_WIDTH } from '../ImageBlock';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';

// Size of an uploaded image: drag the blue handles on the preview, use the slider, or type an exact percentage.
function ImageSizeField({ draft, set }) {
  const layout = draft.image_layout || 'full';
  const hasText = !!draft.html && draft.html.replace(/<[^>]*>/g, '').trim().length > 0;
  const side = (layout === 'left' || layout === 'right') && hasText;
  const field = side ? 'image_side_width' : 'image_width';
  const value = side ? (draft.image_side_width ?? DEFAULT_SIDE_WIDTH) : (draft.image_width ?? 100);
  const [min, max] = side ? [15, 85] : [5, 100];
  const update = (v) => { const n = Number(v); if (Number.isFinite(n)) set(field, Math.round(Math.min(max, Math.max(min, n)))); };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="chrono-eyebrow">{side ? 'Image share of the row' : 'Image size'}</p>
        <label className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
          <input
            key={`${field}-${value}`}
            type="number" min={min} max={max} defaultValue={value}
            onBlur={(e) => update(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); update(e.currentTarget.value); } }}
            className="w-16 rounded border border-border bg-background px-2 py-1 text-right text-sm text-foreground"
          />
          % {side ? 'of the row' : 'of the page width'}
        </label>
      </div>
      <input type="range" min={min} max={max} step={1} value={value} onChange={(e) => update(e.target.value)} className="w-full accent-[#1D4ED8]" />
      {draft.image_url ? (
        <div className="rounded-sm border border-dashed border-border bg-secondary/30 p-4">
          <p className="mb-3 font-mono text-[11px] text-muted-foreground">Preview: drag the blue handles on the picture to make it any size.</p>
          <ImageBlock b={draft} editable onChange={(fields) => set(field, fields[field])} />
        </div>
      ) : (
        <p className="font-mono text-[11px] text-muted-foreground/70">Upload an image to see a preview you can resize. It always keeps its shape (no stretching).</p>
      )}
    </div>
  );
}

export default function BlockForm({ open, onOpenChange, initial, onSave }) {
  const [draft, setDraft] = useState(initial || {});

  useEffect(() => { if (open) setDraft(initial || {}); }, [open, initial]);

  const set = (k, v) => setDraft((d) => ({ ...d, [k]: v }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[88vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-3xl">
            {initial?.id ? 'Edit block' : `New ${draft.kind || 'text'} block`}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {draft.kind !== 'link' && (
            <div className="space-y-2">
              <p className="chrono-eyebrow">Title (optional)</p>
              <Input value={draft.title || ''} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Unit 1 — Authoritarian States" />
            </div>
          )}

          {draft.kind === 'table' && <TableEditor rows={draft.rows} onChange={(rows) => set('rows', rows)} />}

          {draft.kind === 'link' && (
            <>
              <div className="space-y-2">
                <p className="chrono-eyebrow">Button label</p>
                <Input value={draft.title || ''} onChange={(e) => set('title', e.target.value)} placeholder="e.g. EE Question generator" />
              </div>
              <div className="space-y-2">
                <p className="chrono-eyebrow">Link URL</p>
                <Input value={draft.link_url || ''} onChange={(e) => set('link_url', e.target.value)} placeholder="https://…" />
              </div>
              <div className="space-y-2">
                <p className="chrono-eyebrow">Description (optional)</p>
                <Input value={draft.caption || ''} onChange={(e) => set('caption', e.target.value)} placeholder="e.g. Use the linked question generator to help formulate your question." />
              </div>
              <div className="rounded-sm border border-dashed border-border p-3 space-y-3">
                <p className="chrono-eyebrow">School subscription login (optional)</p>
                <div className="space-y-2">
                  <p className="font-mono text-[11px] text-muted-foreground">Username</p>
                  <Input value={draft.link_username || ''} onChange={(e) => set('link_username', e.target.value)} placeholder="School login username" />
                </div>
                <div className="space-y-2">
                  <p className="font-mono text-[11px] text-muted-foreground">Password</p>
                  <Input value={draft.link_password || ''} onChange={(e) => set('link_password', e.target.value)} placeholder="School login password" />
                </div>
              </div>
            </>
          )}

          {draft.kind === 'image' && (
            <>
              <ImageUploadField value={draft.image_url} onChange={(v) => set('image_url', v)} />
              <div className="space-y-2">
                <p className="chrono-eyebrow">Placement</p>
                <Select value={draft.image_layout || 'full'} onValueChange={(v) => set('image_layout', v)}>
                  <SelectTrigger className="w-full"><SelectValue placeholder="Image on its own" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full">Image on its own</SelectItem>
                    <SelectItem value="top">Image top, text bottom</SelectItem>
                    <SelectItem value="left">Image left, text right</SelectItem>
                    <SelectItem value="right">Text left, image right</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {draft.image_layout && draft.image_layout !== 'full' && (
                <div className="space-y-2">
                  <p className="chrono-eyebrow">Text beside image</p>
                  <RichTextEditor value={draft.html} onChange={(v) => set('html', v)} />
                </div>
              )}
              <Input value={draft.caption || ''} onChange={(e) => set('caption', e.target.value)} placeholder="Caption" />
              <ImageSizeField draft={draft} set={set} />
            </>
          )}

          {draft.kind === 'file' && (
            <>
              <div className="space-y-2">
                <p className="chrono-eyebrow">Button label (optional)</p>
                <Input value={draft.title || ''} onChange={(e) => set('title', e.target.value)} placeholder="e.g. EE Proposal template" />
              </div>
              <FileUploadField
                value={draft.file_url}
                fileName={draft.file_name}
                onChange={(v) => set('file_url', v)}
                onFileNameChange={(v) => set('file_name', v)}
              />
              <div className="space-y-2">
                <p className="chrono-eyebrow">Description (optional)</p>
                <Input value={draft.caption || ''} onChange={(e) => set('caption', e.target.value)} placeholder="What students should do with this document." />
              </div>
            </>
          )}

          {(!draft.kind || draft.kind === 'text') && (
            <div className="space-y-2">
              <p className="chrono-eyebrow">Content</p>
              <RichTextEditor value={draft.html} onChange={(v) => set('html', v)} />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={() => onSave(draft)}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}