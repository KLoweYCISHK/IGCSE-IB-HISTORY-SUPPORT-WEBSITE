import React, { useEffect, useRef, useState } from 'react';
import ResizableImage from './ResizableImage';
import { KeyTermHtml } from '@/lib/glossary';
import { startWidthDrag } from '@/lib/dragWidth';

// How much of the row the picture takes in the side-by-side layouts (the old fixed split was 2:3, i.e. 40%).
export const DEFAULT_SIDE_WIDTH = 40;

/**
 * An image block. With `editable`, blue handles on the picture's edges can be
 * dragged to make it any size; `onChange` gets the new { image_width } or
 * { image_side_width } while dragging and `onCommit` once when the mouse is let go.
 */
export default function ImageBlock({ b, editable = false, onChange, onCommit }) {
  const layout = b.image_layout || 'full';
  const hasText = !!b.html && b.html.replace(/<[^>]*>/g, '').trim().length > 0;
  const side = (layout === 'left' || layout === 'right') && hasText;

  const [live, setLive] = useState(null); // width while a handle is being dragged
  const rowRef = useRef(null);
  useEffect(() => { setLive(null); }, [b.image_width, b.image_side_width]);

  const field = side ? 'image_side_width' : 'image_width';
  const saved = side ? (b.image_side_width ?? DEFAULT_SIDE_WIDTH) : (b.image_width ?? 100);
  const value = live ?? saved;

  const onHandlePointerDown = (e, edge) => {
    const container = side ? rowRef.current : e.currentTarget.closest('figure')?.parentElement;
    startWidthDrag(e, {
      container,
      from: value,
      side: edge,
      factor: side ? 1 : 2,
      min: side ? 15 : 5,
      max: side ? 85 : 100,
      onChange: (v) => { setLive(v); onChange?.({ [field]: v }); },
      onEnd: (v) => { if (v !== saved) onCommit?.({ [field]: v }); },
    });
  };

  const handles = !editable ? [] : side ? [layout === 'left' ? 'right' : 'left'] : ['left', 'right'];
  const figure = (w) => (
    <ResizableImage
      src={b.image_url}
      alt={b.caption || b.title || ''}
      caption={b.caption}
      widthPct={w}
      handles={handles}
      onHandlePointerDown={onHandlePointerDown}
      badge={`${value}%`}
    />
  );

  if (layout === 'top' && hasText) {
    return (
      <div className="space-y-8 md:space-y-10">
        {figure(value)}
        <KeyTermHtml className="prose-archive min-w-0" html={b.html} />
      </div>
    );
  }

  if (!side) return figure(value);

  const textEl = <KeyTermHtml className="prose-archive min-w-0" html={b.html} />;
  const cols = layout === 'left'
    ? `minmax(0,${value}fr) minmax(0,${100 - value}fr)`
    : `minmax(0,${100 - value}fr) minmax(0,${value}fr)`;

  return (
    <div ref={rowRef} className="grid gap-8 md:gap-10 items-start md:grid-cols-[var(--image-cols)]" style={{ '--image-cols': cols }}>
      {layout === 'left' ? <>{figure(100)}{textEl}</> : <>{textEl}{figure(100)}</>}
    </div>
  );
}
