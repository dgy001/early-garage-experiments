export const icons = {
  rise: '<path d="m5 27 11-20 12 20M16 7l5 13M18 27l10-15 10 15M4 32h34"/><path d="M15 32c12-5 2-8 9-10"/>',
  explore: '<path d="M7 29C8 12 22 5 36 7c-1 17-13 24-23 21M8 34 29 14M15 25l-1-9M21 20l9-1"/>',
  dwell: '<path d="M10 30V15l11-8 11 8v15M6 32h30M17 30V20h8v10"/><path d="M21 2v2M6 8l3 2M36 8l-3 2"/>',
  connect: '<path d="m4 30 10-17 10 17M17 30 10-12 10 12M26 30l7-13 8 13M4 34h37"/><circle cx="22" cy="7" r="2"/>',
  arrow: '<path d="M6 21h29m-9-9 9 9-9 9"/>',
  back: '<path d="M34 21H6m9-9-9 9 9 9"/>',
  spark: '<path d="M21 5c0 11 5 16 16 16-11 0-16 5-16 16 0-11-5-16-16-16 11 0 16-5 16-16Z"/>',
  sound: '<path d="m7 17 8 0 8-7v23l-8-7H7ZM28 15c4 3 4 9 0 12M32 10c8 6 8 16 0 22"/>',
  mute: '<path d="m7 17 8 0 8-7v23l-8-7H7ZM29 17l8 9m0-9-8 9"/>',
  close: '<path d="m12 12 18 18m0-18L12 30"/>',
  check: '<path d="m10 21 7 7 16-16"/>',
  download: '<path d="M21 5v23m-8-8 8 8 8-8M8 29v7h26v-7"/>',
  book: '<path d="M21 12c-5-5-12-5-16-3v25c5-2 11-2 16 2 5-4 11-4 16-2V9c-4-2-11-2-16 3Zm0 0v24"/>',
};

export const icon = (name, cls = '') => `<svg class="icon ${cls}" width="24" height="24" viewBox="0 0 44 42" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.spark}</svg>`;

export function landscape(id = 'land', variant = 'day') {
  const pine = (x, y, s = 1, c = '#315c50') => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M0 0-11 24-5 22-17 39-9 36-22 53H22L9 36l8 3-12-17 6 2Z"/><path d="M-2 45h4v23h-4z"/></g>`;
  const trees = [[1040,565,.65],[1070,557,.48],[1090,574,.65],[1150,576,.9],[1180,574,.7],[1260,617,1.1],[1290,620,.8],[1310,632,1.2],[1430,614,1.6],[1470,616,1.2],[1510,590,1.8],[1560,622,1.5],[820,707,.85],[850,712,.65],[884,723,.9],[740,799,1],[713,810,.7],[121,670,1.4],[76,688,1.8],[37,640,2],[20,710,1.1]];
  return `<svg class="landscape ${variant}" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="${id}-sky" x2=".1" y2="1"><stop stop-color="#f1ebd9"/><stop offset=".56" stop-color="#e7e8d2"/><stop offset="1" stop-color="#afc4a6"/></linearGradient>
      <linearGradient id="${id}-far" x2=".2" y2="1"><stop stop-color="#96b6a4"/><stop offset="1" stop-color="#cad6bd"/></linearGradient>
      <linearGradient id="${id}-mid" x2=".5" y2="1"><stop stop-color="#649783"/><stop offset="1" stop-color="#9bb599"/></linearGradient>
      <linearGradient id="${id}-near" x2=".8" y2=".9"><stop stop-color="#305e52"/><stop offset="1" stop-color="#689078"/></linearGradient>
      <linearGradient id="${id}-front" x2="1" y2="1"><stop stop-color="#1b433e"/><stop offset="1" stop-color="#3c6b55"/></linearGradient>
      <linearGradient id="${id}-river" x2=".3" y2="1"><stop stop-color="#cedbba"/><stop offset="1" stop-color="#e3ddad"/></linearGradient>
      <radialGradient id="${id}-halo"><stop stop-color="#f4dca1" stop-opacity=".9"/><stop offset="1" stop-color="#e6c776" stop-opacity="0"/></radialGradient>
      <filter id="${id}-grain"><feTurbulence type="fractalNoise" baseFrequency=".65" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".15"/></feComponentTransfer><feBlend in="SourceGraphic" mode="soft-light"/></filter>
      <filter id="${id}-blur"><feGaussianBlur stdDeviation="12"/></filter>
    </defs>
    <g class="sky"><path fill="url(#${id}-sky)" d="M0 0h1600v1000H0z"/><circle cx="1210" cy="285" r="220" fill="url(#${id}-halo)"/><circle cx="1210" cy="285" r="78" fill="#eed09b" opacity=".72"/><circle cx="1210" cy="285" r="90" fill="none" stroke="#c9a96c" stroke-width=".6" opacity=".28"/></g>
    <g class="far-range" filter="url(#${id}-grain)">
      <path d="M-50 647 38 490 94 521 197 347 241 413 281 352 366 463 455 399 522 513 598 474 686 520 755 441 812 466 876 325 905 374 956 269 1022 371 1064 337 1144 449 1210 432 1250 348 1283 381 1332 289 1364 330 1427 422 1480 365 1570 502 1650 430v570H-50Z" fill="url(#${id}-far)"/>
      <path d="m876 325 35 105 45-161-22 129 88-27-53 9 40 97-90-63 20 55-74-44-53 41Z" fill="#d8dfc6" opacity=".24"/>
      <path d="m197 347-28 157 72-91-47 110 58-48 43 59-41-101 27-81-32 64Z" fill="#dce1c8" opacity=".35"/>
      <path d="m1332 289-38 183 65-42-26 47 94-55-63-92-26 88Z" fill="#cbd8bc" opacity=".34"/>
    </g>
    <g class="cloud cloud-one" fill="#f2f0dd" opacity=".55" filter="url(#${id}-blur)"><ellipse cx="970" cy="507" rx="345" ry="32"/><ellipse cx="690" cy="525" rx="395" ry="32"/></g>
    <g class="middle-range" filter="url(#${id}-grain)">
      <path d="M-50 646 67 565 143 605 244 510 291 554 352 420 402 445 444 530 506 487 553 529 630 504 731 593 804 558 870 577 933 484 967 522 1060 395 1097 463 1137 420 1214 549 1268 502 1316 540 1390 465 1439 504 1515 473 1640 579v421H-50Z" fill="url(#${id}-mid)"/>
      <path d="m1060 395-45 196 69-50-16 48 63-43-36-17 2-66-26 39Z" fill="#b1c7a8" opacity=".45"/>
      <path d="m352 420-35 150 38-25-17 67 60-58-23 3 27-112-39 84Z" fill="#bbcbad" opacity=".32"/>
      <path d="M946 558q39 6 95-25m-52 57q42-7 67-24m56-44 14 26m-13-50 41 65M274 584l45-14m-29 34 36-11" stroke="#315f53" fill="none" opacity=".17"/>
    </g>
    <g class="cloud cloud-two" fill="#e6ebd1" opacity=".64"><path d="M357 638c71-21 224-29 323-14s129 34 241 35c108 1 226-22 334-15-95 9-162 44-296 51-134 8-234-16-336-29-121-16-181-9-266-28Z"/><path d="M1158 553c125-24 208-1 290 10s143 4 219-6v38c-124 4-181-23-271-28-74-4-144 0-238-14Z"/></g>
    <g class="near-range" filter="url(#${id}-grain)">
      <path d="M-40 664C46 648 96 638 167 669s120 63 241 78 191 1 282 45 71 84 238 92l-17 116H-40Z" fill="url(#${id}-near)"/>
      <path d="M1632 654c-122-75-207-40-278-5s-114 45-189 39c-95-8-112-49-176-38-50 8-68 60-127 68-51 8-87-18-132 1-43 19-33 65-115 96-76 29-108 83-94 185h1111Z" fill="url(#${id}-near)"/>
      <path d="M724 758c65-17 106 10 110 36 3 28-112 53-113 76-2 32 172 34 197 130H546c-35-101 59-132 110-151 73-27 128-47 107-65-8-8-21-15-39-26Z" fill="url(#${id}-river)"/>
      <path d="M824 648c61-27 165-24 257-6 82 16 129 3 178-18-49 35-96 55-184 38-101-19-184-35-251-14Z" fill="#c9cb9c"/>
      <path d="M1121 648c-18-20-33-27-42-49-5-14 10-36 41-42" fill="none" stroke="#c9cb9c" stroke-width="10"/>
      <path d="M0 754q130-61 282 10m-162-26q121 34 196 48m-317 20q168-75 331-15m720-82q165 37 262-6m-239 47q202 34 355-27m-313 61q99 2 157-19" fill="none" stroke="#a6b68d" stroke-width="1" opacity=".17"/>
    </g>
    <g class="bridge" stroke="#e1d4a6" fill="none"><path d="M795 707q77 50 166-4" stroke-width="11"/><path d="M795 683q77 51 166-4" stroke-width="2"/><path d="m802 686 1 28m23-15v27m25-20v26m26-23v23m26-27v23m24-32v25m26-38v26" stroke-width="2"/></g>
    <g class="shelter" transform="translate(1130 531)">
      <ellipse cx="10" cy="55" rx="75" ry="9" fill="#2d594b" opacity=".22"/>
      <path d="M-47 0h100v52H-47z" fill="#ded6b1"/><path d="m-66 4 53-37 43 2 49 35Z" fill="#2e544b"/>
      <path d="m-66 4 58-29 40 1L79 4" fill="none" stroke="#567566" stroke-width="2"/>
      <path d="M-5 18h20v34H-5z" fill="#445e4e"/><path d="M-33 19h17v15h-17zm60 0h17v15H27z" fill="#cba768"/>
      <g class="window-glow"><path d="M-33 19h17v15h-17zm60 0h17v15H27z" fill="#ffdc8b"/><circle cx="5" cy="28" r="67" fill="url(#${id}-halo)"/></g>
      <path d="M-52 52h110M-5 53l-5 10h31l-6-10" fill="none" stroke="#d9cba0" stroke-width="3"/>
      <path d="M43-24v-16h8v22" fill="#416354"/>
    </g>
    <g>${trees.map(([x,y,s])=>pine(x,y,s)).join('')}</g>
    <g class="birds" stroke="#547968" stroke-width="2" fill="none"><path d="M1064 297q9-4 15 4 5-8 14-7M1030 327q6-3 11 3 3-6 11-5M1097 325q7-3 12 3 4-6 12-5"/></g>
    <g class="front-range" filter="url(#${id}-grain)"><path d="M-80 798c116-41 139 43 259 46 142 4 194 56 302 61 111 5 136 70 182 95H-80Z" fill="url(#${id}-front)"/><path d="M1650 770c-108-40-169 23-259 22-122-3-163 77-247 83-138 10-172 79-223 125h729Z" fill="url(#${id}-front)"/>${pine(1450,724,2,'#234b40')}${pine(1510,752,1.6,'#234b40')}${pine(1588,670,3,'#234b40')}${pine(120,801,1.8,'#244d41')}${pine(55,758,2.5,'#244d41')}</g>
    <g class="traveler" transform="translate(1012 642)"><ellipse cy="14" rx="8" ry="2" fill="#47644f"/><path d="m-2 2-2 12m5-12 2 12" stroke="#384f42" stroke-width="2"/><path d="M-4-7h8l2 13H-6z" fill="#ddac61"/><circle cy="-11" r="4" fill="#4c5646"/><path d="M6-4 12 3" stroke="#d5bd8e" stroke-width="2"/></g>
    <g class="rain" stroke="#d7dfcf" opacity=".3">${Array.from({length:40},(_,i)=>`<path d="m${i*47} ${80+(i%5)*113} -25 80"/>`).join('')}</g>
  </svg>`;
}

// 栖云校园场景：把“云”留在天光和玻璃反光里，主体是学生每天会经过的楼、廊道和操场。
export function campusScene(id = 'campus', variant = 'day') {
  const rainy = variant === 'rainy';
  const windows = (x, y, cols, rows, w = 34, h = 28, gap = 14) => Array.from({ length: cols * rows }, (_, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const lit = (i * 7 + col * 3) % 11 > (rainy ? 5 : 7);
    return `<rect class="campus-window" x="${x + col * (w + gap)}" y="${y + row * (h + gap)}" width="${w}" height="${h}" rx="2" fill="${lit ? '#f1d99a' : '#789a9a'}" opacity="${lit ? '.82' : '.36'}"/>`;
  }).join('');
  const rain = rainy ? Array.from({ length: 34 }, (_, i) => `<path d="M${i * 51 - 20} ${90 + (i % 6) * 105}l-24 88"/>`).join('') : '';
  return `<svg class="campus-scene ${rainy ? 'rainy' : ''}" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="${id}-sky" x2="0" y2="1"><stop stop-color="${rainy ? '#a6bbb9' : '#d9dfd0'}"/><stop offset=".5" stop-color="${rainy ? '#6e8e91' : '#c5d5c6'}"/><stop offset="1" stop-color="#304f55"/></linearGradient>
      <linearGradient id="${id}-wall" x2="0" y2="1"><stop stop-color="#b9c7b5"/><stop offset="1" stop-color="#6b8580"/></linearGradient>
      <linearGradient id="${id}-glass" x2="1" y2="1"><stop stop-color="#315d66" stop-opacity=".92"/><stop offset=".5" stop-color="#9bb7b0" stop-opacity=".5"/><stop offset="1" stop-color="#1f464f" stop-opacity=".96"/></linearGradient>
      <linearGradient id="${id}-court" x2="0" y2="1"><stop stop-color="#628879"/><stop offset="1" stop-color="#1d4246"/></linearGradient>
      <radialGradient id="${id}-halo"><stop stop-color="#ffe2a7" stop-opacity=".9"/><stop offset="1" stop-color="#f4bf6e" stop-opacity="0"/></radialGradient>
      <filter id="${id}-soft"><feGaussianBlur stdDeviation="14"/></filter>
      <filter id="${id}-grain"><feTurbulence baseFrequency=".7" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".1"/></feComponentTransfer><feBlend in="SourceGraphic" mode="soft-light"/></filter>
    </defs>
    <rect class="campus-sky" width="1600" height="1000" fill="url(#${id}-sky)"/>
    <g class="campus-clouds" fill="#eef0de" opacity="${rainy ? '.22' : '.42'}" filter="url(#${id}-soft)"><ellipse cx="420" cy="285" rx="370" ry="38"/><ellipse cx="1160" cy="332" rx="510" ry="46"/><ellipse cx="770" cy="475" rx="410" ry="30"/></g>
    <g class="campus-back" filter="url(#${id}-grain)">
      <path d="M0 498V310h266v188h-41v-34H39v34Z" fill="#3b6263" opacity=".74"/>
      <path d="M1278 506V270h322v236Z" fill="#294f57" opacity=".85"/>
      <path d="M1228 268h372v24h-372z" fill="#1d4149"/>
      ${windows(46, 340, 5, 2, 28, 22, 15)}
      ${windows(1305, 315, 7, 3, 30, 25, 14)}
    </g>
    <g class="campus-middle" filter="url(#${id}-grain)">
      <path d="M460 610V188h760v422Z" fill="url(#${id}-wall)"/>
      <path d="M430 188h820v26H430z" fill="#294f53"/><path d="M505 214h660v28H505z" fill="#8ca49a" opacity=".7"/>
      <path d="M520 258h640v285H520z" fill="url(#${id}-glass)" opacity=".82"/>
      <path d="M520 258h640M520 353h640M520 448h640M600 258v285M680 258v285M760 258v285M840 258v285M920 258v285M1000 258v285M1080 258v285" stroke="#c6d5c3" stroke-opacity=".3" stroke-width="3"/>
      ${windows(548, 279, 7, 2, 54, 42, 18)}
      <path d="M477 544h726v42H477z" fill="#244b50" opacity=".85"/>
      <path d="M618 586h444v24H618z" fill="#d2c59a" opacity=".56"/>
      <g class="campus-light"><circle cx="792" cy="302" r="92" fill="url(#${id}-halo)"/><circle cx="792" cy="302" r="7" fill="#ffe0a1"/></g>
      <g class="campus-light"><circle cx="1035" cy="302" r="70" fill="url(#${id}-halo)"/><circle cx="1035" cy="302" r="6" fill="#ffe0a1"/></g>
    </g>
    <g class="campus-corridor"><path d="M0 592h1600v408H0z" fill="url(#${id}-court)"/><path d="M640 592h326l280 408H374z" fill="#b8b88f" opacity=".26"/><path d="M794 592h21v408h-21zM665 592l-110 408M944 592l137 408M530 735h660M450 870h840" stroke="#d9d5ad" stroke-opacity=".3" stroke-width="3"/>
      <path d="M0 616h1600" stroke="#e2d7aa" stroke-opacity=".36" stroke-width="7"/>
      <g class="court-lines" fill="none" stroke="#e5d9ab" stroke-opacity=".6" stroke-width="4"><path d="M104 1000V680h260v320M1230 1000V680h260v320"/><circle cx="235" cy="840" r="72"/><circle cx="1360" cy="840" r="72"/></g>
    </g>
    <g class="campus-trees" opacity=".9"><path d="M160 642v260h24V642zM1420 615v290h27V615z" fill="#23494a"/><path d="M80 690c18-128 91-196 179-166 64-88 200-67 234 49 85-17 136 71 70 131-54 49-146 21-207 18-109 40-251 19-276-32Z" fill="#1f4c4e"/><path d="M1300 681c27-127 99-176 170-133 60-68 177-27 190 68 77 5 108 92 44 141-54 41-126 7-188 25-92 31-216-15-216-101Z" fill="#244f50"/></g>
    <g class="campus-bench" fill="none" stroke="#cdbf91" stroke-width="6"><path d="M287 733h165m-150 8-18 66m157-66 18 66M284 733l20-26h131l20 26"/><path d="M1210 732h165m-150 8-18 66m157-66 18 66M1206 732l20-26h131l20 26"/></g>
    <g class="campus-figure"><circle cx="833" cy="690" r="10" fill="#253f43"/><path d="M818 706h31l12 67h-56z" fill="#bd8f65"/><path d="m820 772-14 66m38-66 14 66M805 719l-22 32m50-32 25 26" stroke="#263f43" stroke-width="8" stroke-linecap="round"/></g>
    <g class="campus-rain" stroke="#d7e1d4" stroke-width="3" stroke-linecap="round" opacity="${rainy ? '.36' : '0'}">${rain}</g>
  </svg>`;
}

// 栖云内部空间：不是山谷或校园，而是一片有入口、有回声的云层内部。
export function cloudscape(id = 'cloudroom', variant = 'day') {
  const dusk = variant === 'rainy';
  const motes = Array.from({ length: 26 }, (_, i) => {
    const x = (i * 137) % 1600;
    const y = 90 + ((i * 83) % 700);
    const r = 1 + (i % 3);
    return `<circle class="cloud-mote" cx="${x}" cy="${y}" r="${r}" style="--mote-delay:${(i % 8) * .6}s"/>`;
  }).join('');
  return `<svg class="cloudscape" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="${id}-space" x2=".1" y2="1"><stop stop-color="${dusk ? '#0f1d31' : '#172743'}"/><stop offset=".42" stop-color="${dusk ? '#243a56' : '#2b4660'}"/><stop offset="1" stop-color="#0b1729"/></linearGradient>
      <radialGradient id="${id}-opening" cx="50%" cy="45%"><stop stop-color="#e8e0bd" stop-opacity=".82"/><stop offset=".17" stop-color="#9db8b0" stop-opacity=".48"/><stop offset=".53" stop-color="#527b82" stop-opacity=".16"/><stop offset="1" stop-color="#172842" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}-cloud-light" x2="0" y2="1"><stop stop-color="#eef0dc" stop-opacity=".72"/><stop offset=".45" stop-color="#aabfbd" stop-opacity=".3"/><stop offset="1" stop-color="#4e7180" stop-opacity=".08"/></linearGradient>
      <linearGradient id="${id}-cloud-dark" x2="0" y2="1"><stop stop-color="#183548" stop-opacity=".18"/><stop offset="1" stop-color="#060e1e" stop-opacity=".9"/></linearGradient>
      <filter id="${id}-blur"><feGaussianBlur stdDeviation="22"/></filter>
      <filter id="${id}-blur-soft"><feGaussianBlur stdDeviation="8"/></filter>
      <filter id="${id}-grain"><feTurbulence baseFrequency=".65" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".12"/></feComponentTransfer><feBlend in="SourceGraphic" mode="soft-light"/></filter>
    </defs>
    <rect width="1600" height="1000" fill="url(#${id}-space)"/>
    <ellipse class="cloud-opening" cx="822" cy="430" rx="560" ry="390" fill="url(#${id}-opening)"/>
    <g class="cloud-distant" fill="#b9ceca" opacity=".16" filter="url(#${id}-blur)"><ellipse cx="220" cy="250" rx="430" ry="70"/><ellipse cx="1260" cy="238" rx="450" ry="72"/><ellipse cx="790" cy="610" rx="560" ry="66"/></g>
    <g class="cloud-fold cloud-fold-one" filter="url(#${id}-blur-soft)"><path d="M-90 150C170 40 318 104 468 191c127 74 221 66 343-6 161-95 320-112 495-23 118 60 227 62 380 3v170c-171 56-306 13-434-20-167-44-280-33-434 42-137 67-264 66-407-12C260 272 129 258-90 324Z" fill="url(#${id}-cloud-light)"/></g>
    <g class="cloud-fold cloud-fold-two" filter="url(#${id}-blur-soft)"><path d="M-120 690c204-120 392-109 548-18 157 92 261 76 397-16 161-109 325-120 517-20 119 62 202 66 338 33v188c-182 42-310-7-443-45-150-44-259-22-405 73-145 94-276 96-424 13-162-91-300-87-528 9Z" fill="url(#${id}-cloud-dark)"/></g>
    <g class="cloud-ribbons" fill="none" stroke="#d9dfd1" stroke-opacity=".15" stroke-linecap="round"><path d="M230-80c120 165 57 277 128 400 68 118 221 123 252 281 23 118-60 216-11 376" stroke-width="42"/><path d="M1350-80c-110 183-62 300-145 407-91 117-242 97-287 244-35 115 42 246 11 429" stroke-width="27"/><path d="M790-100c-31 190 72 251 30 397-39 138-164 182-151 347 8 107 94 168 92 326" stroke-width="11"/></g>
    <g class="cloud-motes" fill="#f4dda4" opacity=".78">${motes}</g>
    <g class="cloud-near" filter="url(#${id}-grain)"><path d="M-80 826c140-91 286-117 413-54 117 58 174 139 309 100 153-45 251-137 405-91 165 49 211 154 381 88 82-32 157-52 252-32v250H-80Z" fill="#071426" opacity=".7"/><path d="M-60 766c170-60 303-33 432 51 118 77 221 67 330-4 132-86 239-105 359-56 151 61 226 147 399 82 72-27 135-26 200-8v160H-60Z" fill="#274d5b" opacity=".34"/></g>
    <g class="cloud-thread" stroke="#dfd2a4" stroke-opacity=".42" fill="none"><path d="M362 822c193-77 338-78 492-5 137 65 262 73 418 11" stroke-width="2"/><path d="M492 850c132-41 243-42 362 9 129 55 235 47 363 4" stroke-width="1"/></g>
    ${dusk ? `<g class="cloud-rain" stroke="#c6d8d7" stroke-opacity=".22"><path d="M160 10l-60 208M290 0l-49 174M1450 25l-56 211M1560 0l-49 177M1120 0l-26 120M480 0l-22 138" stroke-width="5"/></g>` : ''}
  </svg>`;
}
