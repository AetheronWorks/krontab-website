/* Flat vector people in the brochure style. Gentle SMIL motion (wave, breathe), off for reduced motion. */
import { C } from '../theme';
import { prefersReducedMotion } from '../analytics';

const INK = C.ink, LEG = '#3A3F4A', WHITE = '#FFFFFF', LINE = '#E3E0D8';
export const SKIN = { a: '#C68642', b: '#F1C27D', c: '#8D5524', d: '#E0AC69' };

/* One person, drawn in a 120 × 200 box. Origin is the box's top-left. */
export function Person({ x = 0, skin = SKIN.a, hair = INK, top = C.closed, wave, phone, apron, chef, tie, hijab, delay = 0 }) {
  const still = prefersReducedMotion();
  const sx = wave === 'R' ? 82 : 38;                 // shoulder of the waving arm
  const base = wave === 'R' ? 28 : -28;
  const sleeve = chef ? WHITE : top;
  return (
    <g transform={`translate(${x},0)`}>
      <g>
        {!still && <animateTransform attributeName="transform" type="translate" values="0 0;0 -2;0 0" dur="3.2s" begin={`${delay}s`} repeatCount="indefinite" />}
        {/* legs + shoes */}
        <rect x="45" y="140" width="12" height="48" fill={LEG} />
        <rect x="63" y="140" width="12" height="48" fill={LEG} />
        <rect x="40" y="185" width="19" height="8" rx="4" fill={INK} />
        <rect x="61" y="185" width="19" height="8" rx="4" fill={INK} />
        {/* static arms */}
        {wave !== 'L' && <><rect x="26" y="84" width="12" height="52" rx="6" fill={sleeve} stroke={chef ? LINE : 'none'} /><circle cx="32" cy="138" r="6" fill={skin} /></>}
        {wave !== 'R' && !phone && <><rect x="82" y="84" width="12" height="52" rx="6" fill={sleeve} stroke={chef ? LINE : 'none'} /><circle cx="88" cy="138" r="6" fill={skin} /></>}
        {/* body */}
        <rect x="34" y="78" width="52" height="68" rx="15" fill={chef ? WHITE : top} stroke={chef ? LINE : 'none'} />
        {chef && [96, 108, 120].map(y => <g key={y}><circle cx="54" cy={y} r="2" fill={LEG} /><circle cx="66" cy={y} r="2" fill={LEG} /></g>)}
        {apron && <path d="M42 104h36v40a6 6 0 0 1-6 6H48a6 6 0 0 1-6-6z" fill={INK} />}
        {tie && <path d="M56 80h8l1 30-5 7-5-7z" fill={INK} />}
        {/* phone held at the chest */}
        {phone && <>
          <rect x="82" y="84" width="12" height="34" rx="6" fill={top} />
          <rect x="56" y="98" width="14" height="24" rx="3" fill={INK} />
          <rect x="58.5" y="101" width="9" height="15" rx="1.5" fill={C.closed}>
            {!still && <animate attributeName="opacity" values="1;.45;1" dur="2.4s" repeatCount="indefinite" />}
          </rect>
          <circle cx="74" cy="116" r="6" fill={skin} />
          <rect x="70" y="112" width="20" height="10" rx="5" fill={top} />
        </>}
        {/* head */}
        <rect x="54" y="64" width="12" height="16" fill={skin} />
        {hijab
          ? <path d="M38 58a22 22 0 0 1 44 0v26H38z" fill={hijab} />
          : <circle cx="60" cy="48" r="21" fill={hair} />}
        <circle cx="60" cy="55" r={hijab ? 15 : 18} fill={skin} />
        {chef && <path d="M44 38c-6-10 6-18 12-12 2-8 14-8 16 0 8-4 16 6 6 12v6H44z" fill={WHITE} stroke={LINE} />}
        <circle cx="54" cy="54" r="1.9" fill={INK} /><circle cx="66" cy="54" r="1.9" fill={INK} />
        <path d="M54 61q6 5 12 0" stroke={INK} strokeWidth="2" strokeLinecap="round" fill="none" />
        {/* waving arm */}
        {wave && (
          <g transform={`translate(${sx},88)`}>
            <g transform={`rotate(${base})`}>
              {!still && <animateTransform attributeName="transform" type="rotate" dur="1.6s" begin={`${delay}s`} repeatCount="indefinite"
                values={wave === 'R' ? '28;12;28;40;28' : '-28;-12;-28;-40;-28'} keyTimes="0;.25;.5;.75;1" />}
              <rect x="-6" y="-50" width="12" height="54" rx="6" fill={sleeve} stroke={chef ? LINE : 'none'} />
              <circle cx="0" cy="-52" r="7" fill={skin} />
            </g>
          </g>
        )}
      </g>
    </g>
  );
}
