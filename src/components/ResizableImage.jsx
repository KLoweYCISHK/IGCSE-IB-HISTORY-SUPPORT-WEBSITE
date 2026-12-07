import React, { useEffect, useState } from 'react';
import { Image } from '@/components/ui/image';

const Handle = ({ side, onPointerDown }) => (
  <button
    type="button"
    aria-label="Drag to resize the image"
    title="Drag to resize"
    onPointerDown={(e) => onPointerDown(e, side)}
    className={`absolute top-1/2 z-10 h-12 w-3 -translate-y-1/2 cursor-ew-resize touch-none rounded-full border-2 border-white bg-[#1D4ED8] shadow-md ${side === 'left' ? '-left-1.5' : '-right-1.5'}`}
  />
);

/**
 * Renders a content image at a free-form width (percentage of its container)
 * while preserving the image's natural aspect ratio — so wide tables and
 * diagrams never get squished or letterboxed by a fixed pixel height.
 *
 * In edit mode pass `handles` (['left', 'right'] or one of them) and
 * `onHandlePointerDown(event, side)` to show drag handles on the image's edges.
 */
export default function ResizableImage({ src, alt = '', caption, widthPct = 100, handles = [], onHandlePointerDown, badge }) {
  const [ratio, setRatio] = useState(null);

  useEffect(() => { setRatio(null); }, [src]);

  const width = Math.min(100, Math.max(5, Number(widthPct) || 100));
  const editable = handles.length > 0 && onHandlePointerDown;

  return (
    <figure
      className={`glassine relative mx-auto rounded-sm border ${editable ? 'border-[#1D4ED8]/60 outline-dashed outline-1 outline-offset-4 outline-[#1D4ED8]/30' : 'border-border'}`}
      style={{ width: `${width}%` }}
    >
      <div style={{ aspectRatio: ratio }} className="w-full overflow-hidden rounded-sm">
        <Image
          src={src}
          alt={alt}
          className="w-full h-full"
          fittingType="fit"
          onLoad={(e) => {
            const t = e.currentTarget;
            if (t?.naturalWidth && t?.naturalHeight) {
              setRatio(`${t.naturalWidth} / ${t.naturalHeight}`);
            }
          }}
        />
      </div>
      {editable && handles.map((side) => <Handle key={side} side={side} onPointerDown={onHandlePointerDown} />)}
      {editable && badge && (
        <span className="pointer-events-none absolute left-2 top-2 rounded bg-[#1D4ED8] px-1.5 py-0.5 font-mono text-[11px] text-white shadow">{badge}</span>
      )}
      {caption && (
        <figcaption className="mt-2 font-mono text-xs text-muted-foreground text-center">{caption}</figcaption>
      )}
    </figure>
  );
}
