// static/js/diagram.js — Diagramme log P-h + logique UI

let currentRef = null;
let inputMode = 'T';
let chartInstance = null;
let layerState = { cycle: true, dome: true, iso: true };
let lastResult = null;
let domeCache = {};
let isoCache = {};

const LIMITS = {
  Tevap: r => ({ min: r.Tmin, max: r.Tmax - 5 }),
  Tcond: r => ({ min: r.Tmin + 5, max: r.Tmax }),
  Pevap: r => ({ min: r.Pmin, max: r.Pmax * 0.9 }),
  Pcond: r => ({ min: r.Pmin * 1.5, max: r.Pmax }),
};

// ─── Navigation par onglets ──────────────────────────────────────────
function switchTab(t) {
  document.querySelectorAll('.tab').forEach(b =>
    b.classList.toggle('active', b.id === 'tab-' + t));
  document.querySelectorAll('.panel').forEach(p =>
    p.classList.toggle('active', p.id === 'panel-' + t));
}

// ─── Sélection du réfrigérant ────────────────────────────────────────
function selectRef(name) {
  currentRef = name;
  document.querySelectorAll('.ref-btn').forEach(b =>
    b.classList.toggle('active', b.dataset.ref === name));
  document.getElementById('Tevap').value = '';
  document.getElementById('Tcond').value = '';
  document.getElementById('Pevap').value = '';
  document.getElementById('Pcond').value = '';
  updateLimits();

  // Précharger la cloche en arrière-plan
  preloadDome(name);

  setStatus('', 'Réfrigérant ' + name + ' sélectionné');
  document.getElementById('flowsheet-container') &&
    buildFlowsheetSVG(null, null);
}

async function preloadDome(name) {
  if (domeCache[name]) return;
  try {
    const r = await fetch(`/api/dome/${name}`);
    const j = await r.json();
    if (j.ok) domeCache[name] = j.data;
  } catch(e) {}
}

// ─── Mode T / P ──────────────────────────────────────────────────────
function setMode(mode) {
  inputMode = mode;
  document.getElementById('btnTemp').classList.toggle('active', mode === 'T');
  document.getElementById('btnPres').classList.toggle('active', mode === 'P');
  document.getElementById('inputsTemp').style.display = mode === 'T' ? '' : 'none';
  document.getElementById('inputsPres').style.display = mode === 'P' ? '' : 'none';
  updateLimits();
}

function updateLimits() {
  if (!currentRef) return;
  const ref = REFRIGERANTS_META.find(r => r.key === currentRef);
  if (!ref) return;

  if (inputMode === 'T') {
    const lE = LIMITS.Tevap(ref), lC = LIMITS.Tcond(ref);
    document.getElementById('limTevap').textContent = `[${lE.min}, ${lE.max}] °C`;
    document.getElementById('limTcond').textContent = `[${lC.min}, ${lC.max}] °C`;
    document.getElementById('Tevap').min = lE.min;
    document.getElementById('Tevap').max = lE.max;
    document.getElementById('Tcond').min = lC.min;
    document.getElementById('Tcond').max = lC.max;
    if (!document.getElementById('Tevap').value) {
      document.getElementById('Tevap').value = Math.max(lE.min, -10);
      document.getElementById('Tcond').value = Math.min(lC.max, 40);
    }
  } else {
    const lE = LIMITS.Pevap(ref), lC = LIMITS.Pcond(ref);
    document.getElementById('limPevap').textContent =
      `[${lE.min.toFixed(1)}, ${lE.max.toFixed(1)}] bar`;
    document.getElementById('limPcond').textContent =
      `[${lC.min.toFixed(1)}, ${lC.max.toFixed(1)}] bar`;
    document.getElementById('Pevap').min = lE.min;
    document.getElementById('Pevap').max = lE.max;
    document.getElementById('Pcond').min = lC.min;
    document.getElementById('Pcond').max = lC.max;
    if (!document.getElementById('Pevap').value) {
      document.getElementById('Pevap').value = ref.Pmin.toFixed(2);
      document.getElementById('Pcond').value = (ref.Pmax * 0.5).toFixed(2);
    }
  }
  validateInput('Tevap'); validateInput('Tcond');
  validateInput('Pevap'); validateInput('Pcond');
}

function validateInput(id) {
  if (!currentRef) return true;
  const ref = REFRIGERANTS_META.find(r => r.key === currentRef);
  const el = document.getElementById(id);
  if (!el || el.offsetParent === null) return true;
  const errEl = document.getElementById('err' + id.charAt(0).toUpperCase() + id.slice(1))
              || document.getElementById('err' + id);
  const val = parseFloat(el.value);
  const limMap = { Tevap:'Tevap', Tcond:'Tcond', Pevap:'Pevap', Pcond:'Pcond' };
  const lim = LIMITS[limMap[id]] ? LIMITS[limMap[id]](ref) : null;
  if (!lim) return true;
  el.classList.remove('error', 'warn');
  if (errEl) errEl.textContent = '';
  if (isNaN(val)) return true;
  if (val < lim.min) {
    el.classList.add('error');
    if (errEl) errEl.textContent = `⚠ Min: ${lim.min}`;
    return false;
  }
  if (val > lim.max) {
    el.classList.add('error');
    if (errEl) errEl.textContent = `⚠ Max: ${lim.max}`;
    return false;
  }
  if (inputMode === 'T' && (id === 'Tevap' || id === 'Tcond')) {
    const te = parseFloat(document.getElementById('Tevap').value);
    const tc = parseFloat(document.getElementById('Tcond').value);
    if (!isNaN(te) && !isNaN(tc) && te >= tc) {
      document.getElementById('Tevap').classList.add('warn');
      const e = document.getElementById('errTevap');
      if (e) e.textContent = '⚠ T_évap doit être < T_cond';
      return false;
    }
  }
  return true;
}

function toggleLayer(l) {
  layerState[l] = !layerState[l];
  document.getElementById('layer' + l.charAt(0).toUpperCase() + l.slice(1))
    .classList.toggle('on', layerState[l]);
  if (lastResult) renderChart(lastResult);
}

function setStatus(state, msg) {
  const dot = document.getElementById('statusDot');
  dot.className = 'sd' + (state === 'ok' ? ' ok' : state === 'err' ? ' err' : '');
  document.getElementById('statusMsg').textContent = msg;
}

// ─── CALCUL (appel API Flask) ────────────────────────────────────────
async function calculate() {
  if (!currentRef) { setStatus('err', 'Sélectionnez un réfrigérant'); return; }
  let v1, v2;
  if (inputMode === 'T') {
    v1 = parseFloat(document.getElementById('Tevap').value);
    v2 = parseFloat(document.getElementById('Tcond').value);
  } else {
    v1 = parseFloat(document.getElementById('Pevap').value);
    v2 = parseFloat(document.getElementById('Pcond').value);
  }
  if (isNaN(v1) || isNaN(v2)) { setStatus('err', 'Entrez les valeurs requises'); return; }
  const sh = parseInt(document.getElementById('superheat').value);
  const sc = parseInt(document.getElementById('subcool').value);

  setStatus('', 'Calcul en cours...');

  try {
    // 1. Calcul du cycle
    const res = await fetch('/api/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        refrigerant: currentRef,
        input_mode: inputMode,
        val1: v1, val2: v2,
        superheat: sh, subcool: sc,
      }),
    });
    const json = await res.json();
    if (!json.ok) { setStatus('err', json.error); return; }
    const result = json.data;

    // 2. Cloche de saturation (cache)
    if (!domeCache[currentRef]) await preloadDome(currentRef);

    // 3. Isolignes (cache)
    if (!isoCache[currentRef]) {
      const ri = await fetch(`/api/isolines/${currentRef}`);
      const ji = await ri.json();
      if (ji.ok) isoCache[currentRef] = ji.data;
    }

    lastResult = { result, dome: domeCache[currentRef], iso: isoCache[currentRef] };
    renderChart(lastResult);
    renderResults(result);
    updateFlowsheet(result);
    setStatus('ok', `Cycle ${currentRef} calculé — COP = ${result.performance.COP}`);

  } catch(e) {
    setStatus('err', 'Erreur réseau: ' + e.message);
  }
}

// ─── RENDU DIAGRAMME ─────────────────────────────────────────────────
function renderChart({ result, dome, iso }) {
  document.getElementById('placeholder').style.display = 'none';
  const canvas = document.getElementById('phChart');
  canvas.style.display = 'block';
  if (chartInstance) { chartInstance.destroy(); chartInstance = null; }

  const points = result.points;
  const toLogP = p => Math.log10(p);

  const allH = [...(dome?.liquidH||[]), ...(dome?.vaporH||[]), ...points.map(p=>p.h)];
  const allP = [...(dome?.liquidP||[]), ...(dome?.vaporP||[]), ...points.map(p=>p.P)];
  const margin = 30;
  const hMin = Math.min(...allH) - margin;
  const hMax = Math.max(...allH) + margin;
  const ref = REFRIGERANTS_META.find(r => r.key === currentRef);
  const pMin = Math.max(ref?.Pmin*0.5||0.1, Math.min(...allP)*0.8);
  const pMax = Math.max(...allP)*1.3;

  const datasets = [];

  // Isolignes
  if (layerState.iso && iso) {
    if (document.getElementById('showIsoquality').checked)
      for (const iq of iso.isoquality)
        datasets.push({ data: iq.pts.map(p=>({x:p.h,y:toLogP(p.P)})),
          borderColor:'rgba(80,120,180,0.3)', borderWidth:0.8,
          borderDash:[2,4], pointRadius:0, fill:false, tension:0.4, label:`x=${iq.x}` });
    if (document.getElementById('showIsotherms').checked)
      for (const iso_ of iso.isotherms)
        datasets.push({ data: iso_.points.map(p=>({x:p.h,y:toLogP(p.P)})),
          borderColor:'rgba(180,80,80,0.3)', borderWidth:0.8,
          borderDash:[4,3], pointRadius:0, fill:false, tension:0, label:`T=${iso_.T}°C` });
    if (document.getElementById('showIsentropes').checked)
      for (const iso_ of iso.isentropes)
        datasets.push({ data: iso_.map(p=>({x:p.h,y:toLogP(p.P)})),
          borderColor:'rgba(180,160,40,0.22)', borderWidth:0.8,
          borderDash:[1,4], pointRadius:0, fill:false, tension:0.3, label:'isentrope' });
  }

  // Cloche
  if (layerState.dome && dome) {
    datasets.push({ data: dome.liquidH.map((h,i)=>({x:h,y:toLogP(dome.liquidP[i])})),
      borderColor:'#4a90d0', borderWidth:1.8, pointRadius:0, fill:false, tension:0.4, label:'Cloche L' });
    datasets.push({ data: dome.vaporH.map((h,i)=>({x:h,y:toLogP(dome.vaporP[i])})),
      borderColor:'#4a90d0', borderWidth:1.8, pointRadius:0, fill:false, tension:0.4, label:'Cloche V' });
    const liq = dome.liquidH.map((h,i)=>({x:h,y:toLogP(dome.liquidP[i])}));
    const vap = dome.vaporH.map((h,i)=>({x:h,y:toLogP(dome.vaporP[i])})).reverse();
    datasets.push({ data:[...liq,...vap], borderWidth:0, fill:true,
      backgroundColor:'rgba(74,144,208,0.05)', pointRadius:0, tension:0.4, label:'_fill' });
  }

  // Cycle
  if (layerState.cycle) {
    const cols = ['#2dd98a','#ff5e3a','#40b4dc','#ffaa00'];
    datasets.push({ data:[...points,points[0]].map(p=>({x:p.h,y:toLogP(p.P)})),
      borderColor: ref?.color||'#40b4dc', borderWidth:2.5,
      pointRadius:0, fill:false, tension:0, label:'Cycle' });
    points.forEach((pt,i) => datasets.push({
      data:[{x:pt.h,y:toLogP(pt.P)}],
      backgroundColor:cols[i], borderColor:'#07090f', borderWidth:2,
      pointRadius:7, pointHoverRadius:10, type:'scatter', label:`Point ${pt.n}` }));
  }

  const ctx = canvas.getContext('2d');
  chartInstance = new Chart(ctx, {
    type: 'line', data: { datasets },
    options: {
      responsive:true, maintainAspectRatio:false,
      animation:{ duration:700, easing:'easeOutCubic' },
      scales:{
        x:{ type:'linear', min:hMin, max:hMax,
          title:{display:true,text:'Enthalpie spécifique h (kJ/kg)',color:'#7a9eb0',font:{family:'IBM Plex Mono',size:11}},
          grid:{color:'rgba(255,255,255,0.03)'},
          ticks:{color:'#3a566a',font:{family:'IBM Plex Mono',size:10},callback:v=>v.toFixed(0)} },
        y:{ type:'linear', min:toLogP(pMin), max:toLogP(pMax),
          title:{display:true,text:'Pression P (bar) — échelle log',color:'#7a9eb0',font:{family:'IBM Plex Mono',size:11}},
          grid:{color:'rgba(255,255,255,0.03)'},
          ticks:{color:'#3a566a',font:{family:'IBM Plex Mono',size:10},
            callback:v=>{const p=Math.pow(10,v);return p<1?p.toFixed(2):p<10?p.toFixed(1):p.toFixed(0);}} }
      },
      plugins:{
        legend:{display:false},
        tooltip:{
          callbacks:{ label:(ctx)=>{
            const d=ctx.dataset.label;
            if(d&&d.startsWith('Point')){
              const idx=parseInt(d.split(' ')[1])-1;
              const pt=result.points[idx];
              return[`T: ${pt.T}°C`,`P: ${pt.P} bar`,`h: ${pt.h} kJ/kg`];
            }
            return[`h: ${ctx.parsed.x.toFixed(1)} kJ/kg`,`P: ${Math.pow(10,ctx.parsed.y).toFixed(2)} bar`];
          }},
          backgroundColor:'#111620',borderColor:'rgba(64,180,220,0.35)',borderWidth:1,
          titleColor:'#40b4dc',bodyColor:'#7a9eb0',
          bodyFont:{family:'IBM Plex Mono',size:11},titleFont:{family:'Orbitron',size:12,weight:600}
        }
      }
    }
  });
}

// ─── RÉSULTATS ───────────────────────────────────────────────────────
function renderResults(result) {
  const { performance: p, points } = result;
  document.getElementById('resStrip').style.display = '';
  document.getElementById('ptsSection').style.display = '';
  document.getElementById('resCOP').textContent = p.COP;
  document.getElementById('resWcomp').textContent = p.W_comp;
  document.getElementById('resQevap').textContent = p.Q_evap;
  document.getElementById('resQcond').textContent = p.Q_cond;
  document.getElementById('resX4').textContent = p.x4;
  const badges = ['pb1','pb2','pb3','pb4'];
  document.getElementById('ptBody').innerHTML = points.map((pt,i) => `
    <tr>
      <td><span class="pb ${badges[i]}">${pt.n}</span></td>
      <td style="color:var(--text2)">${pt.desc}</td>
      <td>${pt.T}</td><td>${pt.P}</td>
      <td style="color:var(--text)">${pt.h}</td>
      <td>${pt.s}</td>
      <td>${pt.x !== null ? pt.x : '—'}</td>
    </tr>`).join('');
}

// ─── MAJ FLOWSHEET ───────────────────────────────────────────────────
function updateFlowsheet(result) {
  const { performance: p, points, T_evap, T_cond, P_evap, P_cond } = result;
  updateFlowsheetData({ points, p, T_evap, T_cond, P_evap, P_cond,
    ref: REFRIGERANTS_META.find(r => r.key === currentRef) });
}