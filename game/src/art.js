// Hand-drawn inline SVG: foe silhouettes in flooded arches, card glyphs.
// Original shapes only — arches, bells, wax, waterlines.
const GLYPHS = {
  flame: '<path d="M12 2 C15 7 19 9 19 14 a7 7 0 1 1 -14 0 C5 9 9 7 12 2Z"/><path d="M12 21 a3.4 3.4 0 0 1 -3.4 -3.4 C8.6 15 11 13.6 12 11 c1 2.6 3.4 4 3.4 6.6 A3.4 3.4 0 0 1 12 21Z" fill="#fff3d6"/>',
  shield: '<path d="M12 2 20 5v6c0 5-3.4 9.4-8 11C7.4 20.4 4 16 4 11V5Z"/><path d="M12 5v14" stroke="#fff3d6" stroke-width="1.6" fill="none"/>',
  bell: '<path d="M12 3a6 6 0 0 1 6 6c0 4 1.4 5.6 2.4 7H3.6C4.6 14.6 6 13 6 9a6 6 0 0 1 6-6Z"/><circle cx="12" cy="19.4" r="2.2"/>',
  drop: '<path d="M12 2.6C15 7 18.4 10.4 18.4 14.4a6.4 6.4 0 1 1-12.8 0C5.6 10.4 9 7 12 2.6Z"/>',
  step: '<path d="M4 20h6v-5h5v-5h5" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="6" cy="8" r="2.6"/>',
  fan: '<path d="M12 21 3 8a11 11 0 0 1 18 0Z"/><path d="M12 21 7 5.6M12 21V4M12 21l5-15.4" stroke="#fff3d6" stroke-width="1.4" fill="none"/>',
  wall: '<path d="M3 21V8l4-3v3l4-3v3l4-3v3l4-3v3l2-1.4V21Z"/>',
  oil: '<path d="M9 3h6l1 4c2.4 1.4 4 3.8 4 6.6A8 8 0 1 1 4 13.6C4 10.8 5.6 8.4 8 7Z"/><ellipse cx="12" cy="15" rx="3.6" ry="2.2" fill="#fff3d6"/>',
  snuff: '<path d="M7 21 17 6l2.4 1.8L10 22Z"/><path d="M15 3c2.4 1.8 2.4 4.4 0 6.4C12.6 7.4 12.6 4.8 15 3Z"/>',
  wave: '<path d="M2 15c3-4.4 6-4.4 9 0s6 4.4 9 0v6H2Z"/><path d="M2 9c3-4.4 6-4.4 9 0s6 4.4 9 0" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
  key: '<circle cx="8" cy="8" r="5"/><path d="M11.6 11.6 21 21M17 17l3-3M14.4 14.4l2.6-2.6" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
  wick: '<path d="M8 22V11M16 22V11" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M8 3c1.8 2.4 1.8 4.6 0 7-1.8-2.4-1.8-4.6 0-7ZM16 3c1.8 2.4 1.8 4.6 0 7-1.8-2.4-1.8-4.6 0-7Z"/>',
  veil: '<path d="M12 2C7 6 4.6 10 4.6 15a7.4 7.4 0 0 0 14.8 0C19.4 10 17 6 12 2Z" opacity=".85"/><circle cx="9" cy="12" r="1.5" fill="#fff3d6"/><circle cx="15" cy="12" r="1.5" fill="#fff3d6"/>',
  choir: '<path d="M7 5a4 4 0 0 1 4 4c0 2.6.9 3.8 1.7 5H1.3C2.1 12.8 3 11.6 3 9a4 4 0 0 1 4-4ZM17 5a4 4 0 0 1 4 4c0 2.6.9 3.8 1.7 5H11.3C12.1 12.8 13 11.6 13 9a4 4 0 0 1 4-4Z"/><circle cx="7" cy="17.4" r="1.8"/><circle cx="17" cy="17.4" r="1.8"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M12 6v12M15.4 8.4c-.8-1-2-1.4-3.4-1.4-1.9 0-3.2 1-3.2 2.4 0 3.2 6.8 1.7 6.8 4.4 0 1.4-1.5 2.4-3.6 2.4-1.5 0-2.8-.6-3.6-1.6" stroke="#fff3d6" stroke-width="1.7" fill="none" stroke-linecap="round"/>',
  breath: '<path d="M3 9h9a3 3 0 1 0-3-3M2 14h13a3 3 0 1 1-3 3M4 19h6" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
  martyr: '<circle cx="12" cy="7" r="4"/><path d="M12 11v10M6 15h12" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>',
  arch: '<path d="M4 22V11a8 8 0 0 1 16 0v11h-4.6V11a3.4 3.4 0 0 0-6.8 0v11Z"/>',
  ninth: '<path d="M12 2a7.4 7.4 0 0 1 7.4 7.4c0 4.4 1.5 6.4 2.8 8.2H1.8C3.1 15.8 4.6 13.8 4.6 9.4A7.4 7.4 0 0 1 12 2Z"/><path d="M9.4 20.6a2.8 2.8 0 0 0 5.2 0Z"/>',
  shears: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.4 7.8 20 19M8.4 16.2 20 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  circle: '<circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-dasharray="3.4 2.6"/><path d="M12 7l1.6 3.4L17 12l-3.4 1.6L12 17l-1.6-3.4L7 12l3.4-1.6Z"/>',
  vow: '<path d="M12 21S4 15.4 4 9.6A4.6 4.6 0 0 1 12 6a4.6 4.6 0 0 1 8 3.6C20 15.4 12 21 12 21Z"/>',
  hymn: '<path d="M9 18V5l10-2v12" stroke="currentColor" stroke-width="2.4" fill="none"/><circle cx="6.4" cy="18" r="2.8"/><circle cx="16.4" cy="15" r="2.8"/>',
  candle: '<rect x="9" y="10" width="6" height="11" rx="1.4"/><path d="M12 2c1.9 2.4 1.9 4.8 0 7-1.9-2.2-1.9-4.6 0-7Z"/>',
  lantern: '<path d="M9 2h6M10 2v3h4V2M7 8a5 5 0 0 1 10 0l1.2 9H5.8Z"/><path d="M12 10c1.4 1.8 1.4 3.6 0 5.4-1.4-1.8-1.4-3.6 0-5.4Z" fill="#fff3d6"/><path d="M6 20h12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  heart: '<path d="M12 21S4 15.4 4 9.6A4.6 4.6 0 0 1 12 6a4.6 4.6 0 0 1 8 3.6C20 15.4 12 21 12 21Z"/><path d="M12 9c1 1.6 1 3.2 0 4.8-1-1.6-1-3.2 0-4.8Z" fill="#fff3d6"/>',
  seal: '<circle cx="12" cy="11" r="7.4"/><path d="M8 16.6 6.4 22l3-1.8L12 22l2.6-1.8 3 1.8-1.6-5.4"/><path d="M12 6.6l1.3 2.7 3 .4-2.2 2.1.5 3-2.6-1.4-2.6 1.4.5-3-2.2-2.1 3-.4Z" fill="#fff3d6"/>',
};
export function glyph(name, size = 34) {
  return `<svg class="glyph" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${GLYPHS[name] || GLYPHS.flame}</svg>`;
}
// Foe portraits: a flooded arch, a silhouette, a waterline. Each foe
// differs by headgear/appendages so they read apart at thumbnail size.
const HEADS = {
  acolyte: '<circle cx="100" cy="74" r="21"/><path d="M78 66q22-26 44 0l-6-22q-16-10-32 0Z"/><path d="M62 150q6-52 38-56 32 4 38 56Z"/><path d="M70 118q-18 10-24 30M130 118q18 10 24 30" stroke-width="11" fill="none" stroke-linecap="round"/>',
  golem: '<rect x="76" y="42" width="48" height="42" rx="14"/><path d="M56 152q2-58 44-60 42 2 44 60Z"/><circle cx="90" cy="62" r="4.4" fill="#ffe9b0"/><circle cx="110" cy="62" r="4.4" fill="#ffe9b0"/><path d="M100 30c5 7 5 13 0 20-5-7-5-13 0-20Z" fill="#ffb347"/><path d="M58 104q-20 16-18 40M142 104q20 16 18 40" stroke-width="15" fill="none" stroke-linecap="round"/>',
  wraith: '<path d="M100 34a30 30 0 0 1 30 30c0 20 7 28 12 38H58c5-10 12-18 12-38a30 30 0 0 1 30-30Z"/><circle cx="100" cy="118" r="9"/><path d="M66 150q34-18 68 0l-6 14q-28-12-56 0Z" opacity=".75"/>',
  hound: '<ellipse cx="100" cy="112" rx="46" ry="30"/><circle cx="142" cy="88" r="20"/><path d="M128 74l-8-22 18 10M150 72l6-20 10 16"/><path d="M58 104q-26-6-32-28" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="148" cy="86" r="3.6" fill="#ffe9b0"/><path d="M140 100h24l-6 8h-14Z"/>',
  keeper: '<circle cx="100" cy="66" r="20"/><path d="M74 58q26-34 52 0l4-26q-30-16-60 0Z"/><path d="M58 158q4-66 42-70 38 4 42 70Z"/><path d="M138 96v44M126 140h24" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="124" y="140" width="28" height="24" rx="4"/><path d="M138 144c4 5 4 10 0 15-4-5-4-10 0-15Z" fill="#ffb347"/><circle cx="92" cy="66" r="3.4" fill="#ffd9a0"/><circle cx="108" cy="66" r="3.4" fill="#ffd9a0"/>',
  prioress: '<circle cx="100" cy="70" r="19"/><path d="M70 150q0-88 30-104 30 16 30 104l-14-8q-16 8-32 0Z" opacity=".92"/><path d="M84 118q16 10 32 0" stroke="#e8c8d8" stroke-width="4" fill="none"/><circle cx="100" cy="128" r="5" fill="#e8c8d8"/><path d="M64 124q-16 8-20 26M136 124q16 8 20 26" stroke-width="10" fill="none" stroke-linecap="round"/>',
};
export function foePortrait(art, tint) {
  return `<svg class="foe-art" viewBox="0 0 200 180" aria-hidden="true">
    <path d="M22 178V84a78 78 0 0 1 156 0v94Z" fill="#0d2b2e"/>
    <path d="M34 178V88a66 66 0 0 1 132 0v90Z" fill="#123a3c"/>
    <g fill="${tint}" stroke="${tint}">${HEADS[art] || HEADS.acolyte}</g>
    <path d="M0 158q25-9 50 0t50 0 50 0 50 0v22H0Z" fill="#1d5a63" opacity=".88"/>
    <path d="M0 166q25-8 50 0t50 0 50 0 50 0" stroke="#8fd0cf" stroke-width="2.4" fill="none" opacity=".7"/>
  </svg>`;
}
export function keeperPortrait() {
  return `<svg class="keeper-art" viewBox="0 0 200 220" aria-hidden="true">
    <path d="M16 218V92a84 84 0 0 1 168 0v126Z" fill="#0d2b2e"/>
    <path d="M30 218V98a70 70 0 0 1 140 0v120Z" fill="#144044"/>
    <g fill="#e8c9a0" stroke="#e8c9a0">
      <circle cx="100" cy="82" r="17"/>
      <path d="M66 218q2-88 34-94 32 6 34 94Z"/>
      <path d="M74 76q26-40 52 0l2-30q-28-18-56 0Z"/>
    </g>
    <path d="M128 132q22 6 26 26" stroke="#e8c9a0" stroke-width="11" fill="none" stroke-linecap="round"/>
    <rect x="140" y="156" width="30" height="34" rx="5" fill="#2b1c10" stroke="#ffb347" stroke-width="2.6"/>
    <path d="M155 163c5.4 7 5.4 14 0 21-5.4-7-5.4-14 0-21Z" fill="#ffb347"/>
    <circle cx="155" cy="176" r="24" fill="#ffb347" opacity=".18"/>
    <path d="M0 198q25-9 50 0t50 0 50 0 50 0v22H0Z" fill="#1d5a63" opacity=".9"/>
  </svg>`;
}
