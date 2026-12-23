/**
 * The `card` layout (FORMAT-SYSTEM §0, §2): the prerequisites card, E01 only, directly after the title card.
 * "Before you start: HTML, CSS, JavaScript, basic React", ≥ 48 px, on screen ≤ 6 s; the voice never reads it.
 */
import React from 'react';
import {FONT, SYS} from './tokens';
import {on} from './parts';

export const PrereqCard: React.FC<{f: number; at: number; out: number; head: string; items: string[]}> = ({f, at, out, head, items}) => {
  const o = on(f, at, 15) * (1 - on(f, out, 15));
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 990, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 56, opacity: o}}>
      <div style={{fontFamily: FONT, fontSize: 72, fontWeight: 800, color: SYS.text}}>{head}</div>
      <div style={{display: 'flex', gap: 30}}>
        {items.map((t) => (
          <div key={t} style={{fontFamily: FONT, fontSize: 56, fontWeight: 700, color: SYS.text, padding: '22px 44px', borderRadius: 22, border: '3px solid rgba(255,255,255,0.35)', background: SYS.panel}}>{t}</div>
        ))}
      </div>
    </div>
  );
};
