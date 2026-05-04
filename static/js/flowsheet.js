// static/js/flowsheet.js — Génération et mise à jour du flowsheet SVG

function buildFlowsheetSVG(result, ref) {
  const container = document.getElementById('flowsheet-container');
  container.innerHTML = `
  <svg viewBox="0 0 880 480" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <marker id="arr" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
        <polygon points="0,0 6,3 0,6" fill="#40b4dc" opacity="0.8"/>
      </marker>
      <marker id="arr-hot" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
        <polygon points="0,0 6,3 0,6" fill="#ff5e3a" opacity="0.8"/>
      </marker>
      <marker id="arr-warm" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
        <polygon points="0,0 6,3 0,6" fill="#ffaa00" opacity="0.8"/>
      </marker>
      <linearGradient id="compGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1a3050"/><stop offset="100%" stop-color="#0c1a2a"/>
      </linearGradient>
      <linearGradient id="condGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2a1010"/><stop offset="100%" stop-color="#150808"/>
      </linearGradient>
      <linearGradient id="evapGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0a1e2a"/><stop offset="100%" stop-color="#06141e"/>
      </linearGradient>
    </defs>

    <!-- PIPES -->
    <line x1="200" y1="320" x2="200" y2="240" class="flow-line cold" stroke="#40b4dc" stroke-width="2.5" marker-end="url(#arr)"/>
    <line x1="200" y1="240" x2="310" y2="240" class="flow-line cold" stroke="#40b4dc" stroke-width="2.5"/>
    <line x1="430" y1="240" x2="570" y2="240" class="flow-line hot" stroke="#ff5e3a" stroke-width="2.5"/>
    <line x1="570" y1="240" x2="570" y2="300" class="flow-line hot" stroke="#ff5e3a" stroke-width="2.5" marker-end="url(#arr-hot)"/>
    <line x1="570" y1="420" x2="570" y2="440" class="flow-line warm" stroke="#ffaa00" stroke-width="2.5"/>
    <line x1="570" y1="440" x2="430" y2="440" class="flow-line warm" stroke="#ffaa00" stroke-width="2.5" marker-end="url(#arr-warm)"/>
    <line x1="340" y1="440" x2="200" y2="440" class="flow-line warm" stroke="#ffaa00" stroke-width="2.5"/>
    <line x1="200" y1="440" x2="200" y2="400" class="flow-line cold" stroke="#40b4dc" stroke-width="2.5" marker-end="url(#arr)"/>

    <!-- COMPRESSEUR -->
    <g onclick="showCompTip('Compresseur — compression isentropique ①→②')" style="cursor:pointer;">
      <polygon points="310,210 430,195 430,285 310,270" fill="url(#compGrad)" stroke="#40b4dc" stroke-width="1.5"/>
      <g class="comp-rotor" style="transform-origin:370px 240px;">
        <circle cx="370" cy="240" r="22" fill="none" stroke="#40b4dc" stroke-width="1" opacity="0.5"/>
        <line x1="370" y1="218" x2="370" y2="262" stroke="#40b4dc" stroke-width="1.5" opacity="0.7"/>
        <line x1="348" y1="240" x2="392" y2="240" stroke="#40b4dc" stroke-width="1.5" opacity="0.7"/>
        <line x1="354" y1="224" x2="386" y2="256" stroke="#40b4dc" stroke-width="1" opacity="0.4"/>
        <line x1="386" y1="224" x2="354" y2="256" stroke="#40b4dc" stroke-width="1" opacity="0.4"/>
      </g>
      <circle cx="370" cy="240" r="4" fill="#40b4dc" opacity="0.9"/>
      <rect x="330" y="288" width="80" height="20" rx="2" fill="#0c1018" stroke="#40b4dc" stroke-width="0.8" opacity="0.8"/>
      <text x="370" y="302" text-anchor="middle" font-family="Orbitron,sans-serif" font-size="8" font-weight="600" fill="#40b4dc">COMPRESSEUR</text>
      <text x="300" y="244" text-anchor="end" font-family="'IBM Plex Mono',monospace" font-size="9" fill="#3a566a">①</text>
      <text x="440" y="244" text-anchor="start" font-family="'IBM Plex Mono',monospace" font-size="9" fill="#3a566a">②</text>
    </g>

    <!-- CONDENSEUR -->
    <g onclick="showCompTip('Condenseur — rejet de chaleur à haute pression ②→③')" style="cursor:pointer;">
      <rect x="500" y="300" width="140" height="120" rx="4" fill="url(#condGrad)" stroke="#ff5e3a" stroke-width="1.5"/>
      <path d="M520,315 Q535,308 550,315 Q565,322 580,315 Q595,308 610,315 Q625,322 630,315" fill="none" stroke="#ff5e3a" stroke-width="1" opacity="0.4"/>
      <path d="M520,335 Q535,328 550,335 Q565,342 580,335 Q595,328 610,335 Q625,342 630,335" fill="none" stroke="#ff5e3a" stroke-width="1" opacity="0.4"/>
      <path d="M520,355 Q535,348 550,355 Q565,362 580,355 Q595,348 610,355 Q625,362 630,355" fill="none" stroke="#ff5e3a" stroke-width="1" opacity="0.4"/>
      <path d="M520,375 Q535,368 550,375 Q565,382 580,375 Q595,368 610,375 Q625,382 630,375" fill="none" stroke="#ff5e3a" stroke-width="1" opacity="0.4"/>
      <path d="M520,395 Q535,388 550,395 Q565,402 580,395 Q595,388 610,395 Q625,402 630,395" fill="none" stroke="#ff5e3a" stroke-width="1" opacity="0.4"/>
      <line x1="548" y1="300" x2="548" y2="268" stroke="#ff5e3a" stroke-width="1.5" opacity="0.6" marker-end="url(#arr-hot)"/>
      <line x1="570" y1="300" x2="570" y2="263" stroke="#ff5e3a" stroke-width="1.5" opacity="0.8" marker-end="url(#arr-hot)"/>
      <line x1="592" y1="300" x2="592" y2="268" stroke="#ff5e3a" stroke-width="1.5" opacity="0.6" marker-end="url(#arr-hot)"/>
      <text x="570" y="258" text-anchor="middle" font-family="'IBM Plex Mono',monospace" font-size="8" fill="#ff5e3a">Q_cond →</text>
      <rect x="515" y="425" width="110" height="20" rx="2" fill="#0c1018" stroke="#ff5e3a" stroke-width="0.8" opacity="0.8"/>
      <text x="570" y="439" text-anchor="middle" font-family="Orbitron,sans-serif" font-size="8" font-weight="600" fill="#ff5e3a">CONDENSEUR</text>
    </g>

    <!-- DÉTENDEUR -->
    <g onclick="showCompTip('Détendeur — détente isenthalpique ③→④')" style="cursor:pointer;">
      <polygon points="340,415 430,430 430,450 340,465" fill="#0d1208" stroke="#ffaa00" stroke-width="1.5"/>
      <line x1="385" y1="415" x2="385" y2="428" stroke="#ffaa00" stroke-width="1.5" opacity="0.7"/>
      <rect x="376" y="407" width="18" height="8" rx="2" fill="#1a1a00" stroke="#ffaa00" stroke-width="1" opacity="0.8"/>
      <rect x="335" y="468" width="98" height="20" rx="2" fill="#0c1018" stroke="#ffaa00" stroke-width="0.8" opacity="0.8"/>
      <text x="384" y="482" text-anchor="middle" font-family="Orbitron,sans-serif" font-size="8" font-weight="600" fill="#ffaa00">DÉTENDEUR</text>
    </g>

    <!-- ÉVAPORATEUR -->
    <g onclick="showCompTip('Évaporateur — absorption de chaleur à basse pression ④→①')" style="cursor:pointer;">
      <rect x="110" y="320" width="140" height="120" rx="4" fill="url(#evapGrad)" stroke="#40b4dc" stroke-width="1.5"/>
      <path d="M120,335 Q135,328 150,335 Q165,342 180,335 Q195,328 210,335 Q225,342 240,335" fill="none" stroke="#40b4dc" stroke-width="1" opacity="0.4"/>
      <path d="M120,355 Q135,348 150,355 Q165,362 180,355 Q195,348 210,355 Q225,362 240,355" fill="none" stroke="#40b4dc" stroke-width="1" opacity="0.4"/>
      <path d="M120,375 Q135,368 150,375 Q165,382 180,375 Q195,368 210,375 Q225,382 240,375" fill="none" stroke="#40b4dc" stroke-width="1" opacity="0.4"/>
      <path d="M120,395 Q135,388 150,395 Q165,402 180,395 Q195,388 210,395 Q225,402 240,395" fill="none" stroke="#40b4dc" stroke-width="1" opacity="0.4"/>
      <line x1="148" y1="350" x2="148" y2="320" stroke="#40b4dc" stroke-width="1.5" opacity="0.6" marker-end="url(#arr)"/>
      <line x1="170" y1="345" x2="170" y2="320" stroke="#40b4dc" stroke-width="1.5" opacity="0.8" marker-end="url(#arr)"/>
      <line x1="192" y1="350" x2="192" y2="320" stroke="#40b4dc" stroke-width="1.5" opacity="0.6" marker-end="url(#arr)"/>
      <text x="170" y="312" text-anchor="middle" font-family="'IBM Plex Mono',monospace" font-size="8" fill="#40b4dc">← Q_evap</text>
      <rect x="110" y="445" width="114" height="20" rx="2" fill="#0c1018" stroke="#40b4dc" stroke-width="0.8" opacity="0.8"/>
      <text x="167" y="459" text-anchor="middle" font-family="Orbitron,sans-serif" font-size="8" font-weight="600" fill="#40b4dc">ÉVAPORATEUR</text>
    </g>

    <!-- POINTS D'ÉTAT -->
    <g><circle cx="200" cy="280" r="10" fill="#07090f" stroke="#2dd98a" stroke-width="1.5"/>
      <text x="200" y="284" text-anchor="middle" font-family="Orbitron,sans-serif" font-size="8" font-weight="700" fill="#2dd98a">①</text></g>
    <g><circle cx="500" cy="240" r="10" fill="#07090f" stroke="#ff5e3a" stroke-width="1.5"/>
      <text x="500" y="244" text-anchor="middle" font-family="Orbitron,sans-serif" font-size="8" font-weight="700" fill="#ff5e3a">②</text></g>
    <g><circle cx="570" cy="458" r="10" fill="#07090f" stroke="#40b4dc" stroke-width="1.5"/>
      <text x="570" y="462" text-anchor="middle" font-family="Orbitron,sans-serif" font-size="8" font-weight="700" fill="#40b4dc">③</text></g>
    <g><circle cx="340" cy="440" r="10" fill="#07090f" stroke="#ffaa00" stroke-width="1.5"/>
      <text x="340" y="444" text-anchor="middle" font-family="Orbitron,sans-serif" font-size="8" font-weight="700" fill="#ffaa00">④</text></g>

    <!-- MANOMÈTRES -->
    <g transform="translate(700,150)">
      <circle cx="0" cy="0" r="30" fill="#0c1018" stroke="#ff5e3a" stroke-width="1.2" opacity="0.8"/>
      <path d="M-15,8 A20 20 0 1 1 15,8" fill="none" stroke="#ff5e3a" stroke-width="1" opacity="0.3"/>
      <line id="pi-hi-needle" x1="0" y1="0" x2="0" y2="-18" stroke="#ff5e3a" stroke-width="2" stroke-linecap="round"/>
      <circle cx="0" cy="0" r="3" fill="#ff5e3a"/>
      <text x="0" y="20" text-anchor="middle" font-family="'IBM Plex Mono',monospace" font-size="7" fill="#ff5e3a">P_COND</text>
      <text id="pi-hi-val" x="0" y="32" text-anchor="middle" font-family="Orbitron,sans-serif" font-size="9" font-weight="600" fill="#ff5e3a">—</text>
      <text x="0" y="42" text-anchor="middle" font-family="'IBM Plex Mono',monospace" font-size="6" fill="#3a566a">bar</text>
    </g>
    <g transform="translate(60,150)">
      <circle cx="0" cy="0" r="30" fill="#0c1018" stroke="#40b4dc" stroke-width="1.2" opacity="0.8"/>
      <path d="M-15,8 A20 20 0 1 1 15,8" fill="none" stroke="#40b4dc" stroke-width="1" opacity="0.3"/>
      <line id="pi-lo-needle" x1="0" y1="0" x2="0" y2="-18" stroke="#40b4dc" stroke-width="2" stroke-linecap="round"/>
      <circle cx="0" cy="0" r="3" fill="#40b4dc"/>
      <text x="0" y="20" text-anchor="middle" font-family="'IBM Plex Mono',monospace" font-size="7" fill="#40b4dc">P_EVAP</text>
      <text id="pi-lo-val" x="0" y="32" text-anchor="middle" font-family="Orbitron,sans-serif" font-size="9" font-weight="600" fill="#40b4dc">—</text>
      <text x="0" y="42" text-anchor="middle" font-family="'IBM Plex Mono',monospace" font-size="6" fill="#3a566a">bar</text>
    </g>

    <!-- CALLOUTS ÉTATS -->
    <g id="callout1">
      <line x1="200" y1="270" x2="200" y2="200" stroke="#2dd98a" stroke-width="0.8" stroke-dasharray="3 2" opacity="0.5"/>
      <rect x="118" y="152" width="164" height="52" rx="3" fill="#07090f" stroke="#2dd98a" stroke-width="0.8" opacity="0.9"/>
      <text x="200" y="167" text-anchor="middle" font-family="Orbitron,sans-serif" font-size="8" font-weight="700" fill="#2dd98a">POINT ①</text>
      <text x="128" y="182" font-family="'IBM Plex Mono',monospace" font-size="8" fill="#7a9eb0">T=<tspan id="c1t" fill="#ddeef5">—</tspan>°C  h=<tspan id="c1h" fill="#ddeef5">—</tspan>kJ/kg</text>
      <text x="128" y="196" font-family="'IBM Plex Mono',monospace" font-size="8" fill="#7a9eb0">P=<tspan id="c1p" fill="#ddeef5">—</tspan>bar</text>
    </g>
    <g id="callout2">
      <line x1="500" y1="230" x2="500" y2="135" stroke="#ff5e3a" stroke-width="0.8" stroke-dasharray="3 2" opacity="0.5"/>
      <rect x="428" y="80" width="164" height="52" rx="3" fill="#07090f" stroke="#ff5e3a" stroke-width="0.8" opacity="0.9"/>
      <text x="510" y="95" text-anchor="middle" font-family="Orbitron,sans-serif" font-size="8" font-weight="700" fill="#ff5e3a">POINT ②</text>
      <text x="438" y="110" font-family="'IBM Plex Mono',monospace" font-size="8" fill="#7a9eb0">T=<tspan id="c2t" fill="#ddeef5">—</tspan>°C  h=<tspan id="c2h" fill="#ddeef5">—</tspan>kJ/kg</text>
      <text x="438" y="124" font-family="'IBM Plex Mono',monospace" font-size="8" fill="#7a9eb0">P=<tspan id="c2p" fill="#ddeef5">—</tspan>bar</text>
    </g>

    <!-- COP -->
    <g transform="translate(800,75)">
      <rect x="-42" y="-22" width="84" height="52" rx="4" fill="#0c1018" stroke="#40b4dc" stroke-width="1" opacity="0.8"/>
      <text x="0" y="-6" text-anchor="middle" font-family="'IBM Plex Mono',monospace" font-size="8" fill="#3a566a" letter-spacing="1">COP</text>
      <text id="fs-cop" x="0" y="18" text-anchor="middle" font-family="Orbitron,sans-serif" font-size="20" font-weight="700" fill="#40b4dc">—</text>
    </g>

    <!-- NOM RÉFRIGÉRANT -->
    <g transform="translate(440,48)">
      <rect x="-62" y="-17" width="124" height="28" rx="3" fill="#0c1018" stroke="#40b4dc" stroke-width="0.8" opacity="0.6"/>
      <text id="fs-refname" x="0" y="5" text-anchor="middle" font-family="Orbitron,sans-serif" font-size="12" font-weight="700" fill="#40b4dc">—</text>
    </g>

    <!-- HP / LP labels -->
    <text x="660" y="240" font-family="'IBM Plex Mono',monospace" font-size="9" fill="#ff5e3a" opacity="0.4">HAUTE PRESSION</text>
    <text x="100" y="240" font-family="'IBM Plex Mono',monospace" font-size="9" fill="#40b4dc" opacity="0.4" text-anchor="end">BASSE PRESSION</text>
    <line x1="90" y1="220" x2="90" y2="460" stroke="#40b4dc" stroke-width="0.5" stroke-dasharray="4 3" opacity="0.15"/>
    <line x1="650" y1="220" x2="650" y2="460" stroke="#ff5e3a" stroke-width="0.5" stroke-dasharray="4 3" opacity="0.15"/>
  </svg>`;
}

function updateFlowsheetData({ points, p, T_evap, T_cond, P_evap, P_cond, ref }) {
  // Met à jour les valeurs dans le SVG flowsheet
  const set = (id, val) => { const el = document.getElementById(id); if(el) el.textContent = val; };

  set('fs-cop', p ? p.COP : '—');
  set('fs-refname', ref ? ref.name : '—');

  if (points && points.length >= 4) {
    set('c1t', points[0].T);  set('c1h', points[0].h);  set('c1p', points[0].P);
    set('c2t', points[1].T);  set('c2h', points[1].h);  set('c2p', points[1].P);
  }

  if (P_evap !== undefined && P_cond !== undefined) {
    set('pi-lo-val', P_evap.toFixed(2));
    set('pi-hi-val', P_cond.toFixed(2));
    // Rotation des aiguilles de manomètre
    const maxP = ref ? ref.Pmax : 50;
    const loAngle = -110 + ((P_evap / maxP) * 220);
    const hiAngle = -110 + ((P_cond / maxP) * 220);
    const loN = document.getElementById('pi-lo-needle');
    const hiN = document.getElementById('pi-hi-needle');
    if (loN) loN.setAttribute('transform', `rotate(${loAngle.toFixed(1)})`);
    if (hiN) hiN.setAttribute('transform', `rotate(${hiAngle.toFixed(1)})`);
  }

  // Bottom info cards
  if (p && points) {
    set('fi-wcomp', p.W_comp + ' kJ/kg');
    set('fi-t1', points[0].T + '°C');
    set('fi-t2', points[1].T + '°C');
    set('fi-qcond', p.Q_cond + ' kJ/kg');
    set('fi-tcond', T_cond + '°C');
    set('fi-pcond', P_cond.toFixed(2) + ' bar');
    set('fi-x4', p.x4);
    set('fi-qevap', p.Q_evap + ' kJ/kg');
    set('fi-tevap', T_evap + '°C');
    set('fi-pevap', P_evap.toFixed(2) + ' bar');
  }
}

function showCompTip(msg) {
  const tt = document.getElementById('fsTooltip');
  if (!tt) return;
  tt.textContent = msg;
  tt.classList.add('show');
  setTimeout(() => tt.classList.remove('show'), 2200);
}

// Initialisation au chargement de la page
document.addEventListener('DOMContentLoaded', () => {
  buildFlowsheetSVG(null, null);
});