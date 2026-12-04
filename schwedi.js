/* Schwedi – das Casa-WUB-Maskottchen. Ein kleines Haus mit Fenster-Augen und Nudelarmen.
   schwedi('hallo' | 'juhu' | 'hmm', größe) liefert ein SVG. */
function schwedi(pose = 'hallo', size = 120){
  const ink = '#2a2346', wall = '#fdf8f0', roof = '#ec9a6c', roofDark = '#d9805a', cheek = '#f4b7a6';
  const arms = {
    hallo: `<path d="M52 140 C 36 136, 26 124, 24 108" /><path d="M148 140 C 164 136, 174 122, 176 100" class="wave"/>`,
    juhu:  `<path d="M52 136 C 36 124, 30 104, 30 86" /><path d="M148 136 C 164 124, 170 104, 170 86" />`,
    hmm:   `<path d="M52 140 C 38 146, 34 158, 40 168" /><path d="M148 132 C 172 124, 178 100, 164 82" />`,
  }[pose] || '';
  const hands = {
    hallo: `<circle cx="24" cy="106" r="7"/><circle cx="176" cy="98" r="7" class="wave"/>`,
    juhu:  `<circle cx="30" cy="84" r="7"/><circle cx="170" cy="84" r="7"/>`,
    hmm:   `<circle cx="40" cy="170" r="7"/><circle cx="162" cy="80" r="7"/>`,
  }[pose] || '';
  const mouth = {
    hallo: `<path d="M86 150 Q100 162 114 150" fill="none"/>`,
    juhu:  `<path d="M84 147 Q100 170 116 147 Z" fill="${ink}"/>`,
    hmm:   `<path d="M88 154 Q94 149 100 154 T112 153" fill="none"/>`,
  }[pose];
  const look = pose === 'hmm' ? -3 : 0;
  const confetti = pose === 'juhu' ? `<g stroke="none">
      <circle cx="30" cy="40" r="4" fill="${roof}"/><circle cx="172" cy="34" r="4" fill="#9cc3ad"/>
      <rect x="150" y="56" width="7" height="7" rx="1.5" fill="${roof}" transform="rotate(20 153 59)"/>
      <rect x="44" y="60" width="7" height="7" rx="1.5" fill="#9cc3ad" transform="rotate(-15 47 63)"/>
      <circle cx="100" cy="14" r="3.5" fill="#e8c46a"/></g>` : '';
  return `<svg class="schwedi schwedi-${pose}" width="${size}" height="${size*1.1}" viewBox="0 0 200 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Schwedi">
    <ellipse cx="100" cy="206" rx="52" ry="7" fill="${ink}" opacity=".08"/>
    ${confetti}
    <g stroke="${ink}" stroke-width="5" stroke-linecap="round" fill="none">${arms}</g>
    <g stroke="${ink}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">
      <ellipse cx="80" cy="196" rx="13" ry="7" fill="${ink}"/>
      <ellipse cx="120" cy="196" rx="13" ry="7" fill="${ink}"/>
      <rect x="52" y="92" width="96" height="98" rx="16" fill="${wall}"/>
      <rect x="128" y="44" width="14" height="30" rx="3" fill="${roofDark}"/>
      <path d="M40 102 Q38 96 44 91 L94 50 Q100 45 106 50 L156 91 Q162 96 160 102 Z" fill="${roof}"/>
      <rect x="70" y="110" width="24" height="24" rx="6" fill="#fff"/>
      <rect x="106" y="110" width="24" height="24" rx="6" fill="#fff"/>
      <path d="M82 110 V134 M70 122 H94 M118 110 V134 M106 122 H130" stroke-width="2" opacity=".25"/>
    </g>
    <g fill="${ink}">
      <circle cx="${83+look}" cy="${124+look}" r="5.5"/><circle cx="${119+look}" cy="${124+look}" r="5.5"/>
      <circle cx="${85+look}" cy="${122+look}" r="1.8" fill="#fff"/><circle cx="${121+look}" cy="${122+look}" r="1.8" fill="#fff"/>
    </g>
    <ellipse cx="68" cy="146" rx="7" ry="4.5" fill="${cheek}" opacity=".8"/>
    <ellipse cx="132" cy="146" rx="7" ry="4.5" fill="${cheek}" opacity=".8"/>
    <g stroke="${ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${mouth}</g>
    <g fill="${wall}" stroke="${ink}" stroke-width="4.5">${hands}</g>
  </svg>`;
}
