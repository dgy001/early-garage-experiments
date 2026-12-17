const COUNT = 6;

export function normalizeAnswers(answers = []) {
  return Array.from({ length: COUNT }, (_, index) => answers[index] === 1 ? 1 : 0);
}

function escapeXml(value = '') {
  return String(value).replace(/[<>&'\"]/g, character => ({
    '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;',
  }[character]));
}

function geometry(answers = [], variant = 0) {
  const bits = normalizeAnswers(answers);
  const turn = [-8, 7, -18][variant] + (bits[1] ? 5 : -4);
  const mirror = bits[0] ? '' : 'translate(180 0) scale(-1 1)';
  const compact = bits[2] ? 1 : .88;
  const shift = bits[2] ? 0 : 10;
  const satellites = bits[3]
    ? '<circle cx="42" cy="58" r="5"/><circle cx="132" cy="112" r="3.5"/>'
    : '<circle cx="45" cy="117" r="4"/><circle cx="130" cy="54" r="4"/><circle cx="137" cy="70" r="2.5"/>';
  const crossing = bits[4]
    ? '<path d="M31 128C63 142 115 137 145 105"/>'
    : '<path d="M28 121C55 111 92 117 148 132"/>';
  const ending = bits[5]
    ? '<path d="M99 72c19 3 27 17 19 32-7 13-24 17-36 8"/>'
    : '<path d="M97 71c-14 1-23 11-21 24 2 13 15 20 28 16"/>';
  return { turn, mirror, compact, shift, satellites, crossing, ending };
}

export function markSvg(answers = [], variant = 0, className = '') {
  const selectedVariant = Math.max(0, Math.min(2, Number(variant) || 0));
  const shape = geometry(answers, selectedVariant);
  return `<svg class="personal-mark ${className}" viewBox="0 0 180 180" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <g transform="${shape.mirror}">
      <g transform="rotate(${shape.turn} 90 90) translate(${shape.shift} ${shape.shift}) scale(${shape.compact})">
        <path d="M42 116C24 94 28 59 50 41c23-19 58-13 72 10 13 21 5 50-16 62-18 10-42 3-45-16-3-16 8-28 23-28 6 0 11 1 15 3"/>
        ${shape.ending}
        ${shape.crossing}
        ${shape.satellites}
      </g>
    </g>
  </svg>`;
}

export function cardSvg(name, answers = [], variant = 0) {
  const safeName = escapeXml(name.trim() || '你的名字');
  const mark = markSvg(answers, variant).replace('<svg class="personal-mark "', '<svg x="210" y="245" width="660" height="660" class="personal-mark"');
  const bits = normalizeAnswers(answers);
  const record = bits.map((bit, index) => `<circle cx="${435 + index * 42}" cy="1110" r="${bit ? 5 : 3}" fill="${bit ? '#314b55' : 'none'}" stroke="#314b55" stroke-width="2"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350">
    <rect width="1080" height="1350" fill="#e9edef"/>
    <rect x="40" y="40" width="1000" height="1270" rx="4" fill="none" stroke="#314b55" stroke-opacity=".3"/>
    <text x="90" y="125" fill="#314b55" font-family="serif" font-size="42" letter-spacing="8">栖云学院</text>
    <text x="92" y="172" fill="#314b55" fill-opacity=".66" font-family="Arial, sans-serif" font-size="18" letter-spacing="5">QIYUN ACADEMY</text>
    <g color="#314b55">${mark}</g>
    <text x="540" y="1022" text-anchor="middle" fill="#213943" font-family="serif" font-size="52">${safeName}</text>
    ${record}
    <text x="90" y="1247" fill="#314b55" fill-opacity=".58" font-family="Arial, sans-serif" font-size="17" letter-spacing="3">QIYUN · 2026</text>
  </svg>`;
}
