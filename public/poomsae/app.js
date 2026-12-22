import { LANGS, UI, STANCES, MOVES, FORMS, CATS, TECHS } from './data.js';
import { Stage, compile, poseAt } from './figure.js';

const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('hwp.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('hwp.' + k, JSON.stringify(v)); } catch { } } };
const st = { lang: store.get('lang', 0), learned: store.get('learned', []), capt: store.get('capt', true), voice: store.get('voice', 'off'), speed: store.get('speed', 1), loop: false, step: false, view: store.get('view', 0) };
if (!LANGS[st.lang]) st.lang = 0;
const t = (k, n) => (Array.isArray(k) ? k : UI[k])[st.lang].replace('{n}', n);
const main = $('#main'), nav = $('#nav'), player = $('#player');
let videos = {};

/* ---------- Белгішелер ---------- */
const I = {
  play: '<path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8a.8.8 0 0 0-1.2.7z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>', back: '<path d="M15 5l-7 7 7 7"/>', go: '<path d="M9 5l7 7-7 7"/>',
  prev: '<path d="M18 6l-8 6 8 6zM6 6v12"/>', next: '<path d="M6 6l8 6-8 6zM18 6v12"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  loop: '<path d="M4 12a5 5 0 0 1 5-5h9M15 4l3 3-3 3M20 12a5 5 0 0 1-5 5H6M9 20l-3-3 3-3"/>', step: '<path d="M3 12h18"/><g fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></g>',
  voice: '<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>', view: '<circle cx="12" cy="8" r="3"/><path d="M5 15c0 3 14 3 14 0M16.5 18.5L19.5 16l-1-3.5"/>',
  forms: '<path d="M5 6h14M5 12h14M5 18h14M12 6v12"/>', tech: '<circle cx="15" cy="4.5" r="2"/><path d="M4 7l7 2 3 5-2 7M11 9l5 1 4-2"/>', set: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/>',
};
const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

/* ---------- Белбеу ---------- */
const GUP = { 8: ['#f2c21a'], 7: ['#f2c21a', '#2f9e4f'], 6: ['#2f9e4f'], 5: ['#2f9e4f', '#2c6fd6'], 4: ['#2c6fd6'], 3: ['#2c6fd6', '#d3202a'], 2: ['#d3202a'], 1: ['#d3202a', '#15110d'] };
const beltOf = f => f.gup ? GUP[f.gup] : ['#15110d', '#d2a33f'];
const belt = f => { const [a, b] = beltOf(f); return `<svg class="belt" viewBox="0 0 44 10" aria-hidden="true"><rect x=".5" y=".5" width="43" height="9" rx="1.5" fill="${a}" ${f.dan ? 'stroke="#8a6a26"' : ''}/>${b ? `<rect x="31" y="${f.dan ? 1 : .5}" width="6" height="${f.dan ? 8 : 9}" fill="${b}"/>` : ''}</svg>`; };
const glyph = f => f.bars ? `<svg class="gl" viewBox="0 0 40 40" aria-hidden="true"><path d="${[...f.bars].map((b, i) => { const y = 10 + i * 10; return b === '1' ? `M5 ${y}H35` : `M5 ${y}H17.5M22.5 ${y}H35`; }).join('')}"/></svg>` : pathG(f);
const pathG = f => f.path ? `<svg class="gl" viewBox="0 0 40 40" aria-hidden="true"><path d="${f.path}"/></svg>` : '<b class="gl ko">일여</b>';
const lvl = f => f.gup ? t('gup', f.gup) : t('dan', f.dan);

/* ---------- Сахна ---------- */
let stage, stageErr;
const getStage = () => { if (!stage && !stageErr) try { stage = new Stage(); } catch (e) { stageErr = e; console.error(e); } return stage; };
const LINES = [[-1.25, 0, 1.25, 0], [-1.25, 1, 1.25, 1], [-1.25, 2, 1.25, 2], [0, 0, 0, 2]];
const cache = {}, comp = it => cache[it.id] ||= compile(it.steps, it.id === 't-naranhi');
const paint = (it) => { const s = getStage(); if (!s) return; s.setLines(it.group ? LINES : []); const b = it.group ? beltOf(it) : ['#15110d', '#d2a33f']; s.belt(...b); return s; };
// Кіші суреттер: бір сахнадан кезекпен салынады
let shotJob = 0;
function shots(list) { // [{canvas, it, time, az}]
  const job = ++shotJob; let i = 0;
  const run = () => { if (job !== shotJob || i >= list.length || !player.hidden) return; const o = list[i++], c = o.canvas; if (c.isConnected) { const s = paint(o.it); if (!s) return; const w = c.clientWidth, h = c.clientHeight; if (w) { const p = poseAt(comp(o.it), o.time); s.az = o.az ?? p.yaw * 180 / Math.PI + 38; s.el = 8; s.zoom = o.zoom || .94; s.pose(p); s.size(w, h, 2); s.render(1); c.width = w * 2; c.height = h * 2; c.getContext('2d').drawImage(s.canvas, 0, 0); } } setTimeout(run, 0); };
  requestAnimationFrame(run);
}
const shotTime = (it, i) => { const m = comp(it).marks[i]; return m.kick || m.hit; };

/* ---------- Беттер ---------- */
const framed = window.top !== window; // claude.ai ішінде YouTube ойнатқышы ашылмайды, сілтеме беріледі
const watch = f => framed && yt(vid(f.id).src) ? `href="${vid(f.id).src}" target="_blank" rel="noopener"` : `href="#play-${f.id}"`;
const has = f => f.steps || videos[f.id];
const row = f => `<a class="row" href="#${f.id}"><span class="g">${glyph(f)}</span><span class="tx"><b>${f.name}</b> <i class="ko" lang="ko">${f.ko}</i><small>${t(f.sub)}</small></span><span class="end">${st.learned.includes(f.id) ? `<em class="ok" title="${t('learned')}">${ic('check')}</em>` : has(f) ? `<em class="can">${ic('play')}</em>` : ''}<span class="lv">${belt(f)}<small>${lvl(f)}</small></span></span></a>`;
const langs = id => `<div class="seg" role="group" aria-label="${t('lang')}" id="${id}">${LANGS.map((l, i) => `<button data-lang="${i}" aria-pressed="${i === st.lang}">${id === 'langTop' ? ['Қаз', 'Рус', 'Eng'][i] : l[1]}</button>`).join('')}</div>`;

function home() {
  main.innerHTML = `<header class="hero"><img src="img/logo.webp" width="1000" height="666" alt="Hwarang Taekwondo Club"><h1><small>HWARANG TAEKWONDO</small>POOMSAE</h1>${langs('langTop')}<a class="btn" href="#taegeuk-1">${ic('play')}${t('start')}</a><p class="prog"><span>${t('learnedOf', st.learned.length)}</span><span class="bar"><i style="width:${st.learned.length / 17 * 100}%"></i></span></p></header>
  <div class="cols">${[['color', 'Taegeuk', '태극'], ['black', 'Yudanja', '유단자']].map(([g, n, k]) => `<section><h2>${n} <i class="ko" lang="ko">${k}</i><small>${t(g)}</small></h2>${FORMS.filter(f => f.group === g).map(row).join('')}</section>`).join('')}</div>`;
}
const turnTx = s => s.turn ? t(s.turn > 0 ? 'turnL' : 'turnR', Math.abs(s.turn)) : s.foot ? t('fwd') : t('stay');
function info(it, i) { // қадам туралы мәтін; i = 0 дайындық
  if (!i && it.id !== 't-naranhi') return { m: MOVES.junbi, tr: t(MOVES.junbi[2]), more: STANCES.naranhi[0], n: '0' };
  const s = it.steps[i - 1] || it.steps[0], only = s.move === 'none', m = only || it.id === 't-naranhi' ? STANCES[s.stance] : MOVES[s.move], S = STANCES[s.stance];
  const side = s.hand && !only ? t((s.hand === 'L' ? 'left' : 'right') + (/^cha/.test(s.move) ? 'Leg' : 'Hand')) : '', fr = s.front ? t(s.front === 'L' ? 'frontL' : 'frontR') : '';
  return { m, tr: t(m[2]), side, turn: turnTx(s), more: only || !s.front ? fr : `${S[0]}, ${fr}`, n: s.move === 'baro' ? '' : String(i), kihap: s.kihap };
}
function form(f) {
  const v = vid(f.id);
  main.innerHTML = `<article class="form"><a class="up" href="#poomsae">${ic('back')}${t('forms')}</a><header><h1>${f.group === 'color' ? 'Taegeuk ' : ''}${f.name} <i class="ko" lang="ko">${f.ko}</i></h1><p>${t(f.sub)}</p></header>
  ${v ? `<a class="poster vid" ${watch(f)}>${pathG(f)}<img class="im" src="${v.poster || `https://i.ytimg.com/vi/${yt(v.src)}/hqdefault.jpg`}" alt="" onerror="this.remove()"><span class="btn">${ic('play')}${t(framed && yt(v.src) ? 'onyt' : 'watch')}</span></a>` : f.steps ? `<a class="poster" href="#play-${f.id}" aria-label="${t('play')}"><canvas id="poster"></canvas><span class="btn">${ic('play')}${t('play')}</span></a>` : `<div class="poster empty">${pathG(f)}<p><b>${t('soon')}</b>${t('soonText')}</p></div>`}
  <p class="lead">${t(f.text)}</p>
  <dl><div><dt>${t('level')}</dt><dd>${lvl(f)}${belt(f)}</dd></div>${f.count ? `<div><dt>${t('moves')}</dt><dd>${f.count}</dd></div>` : ''}<div><dt>${t('path')}</dt><dd>${pathG(f)}</dd></div></dl>
  <button class="btn alt" id="learn" aria-pressed="${st.learned.includes(f.id)}">${ic('check')}<span>${t(st.learned.includes(f.id) ? 'learned' : 'learn')}</span></button>
  ${v && f.steps ? `<a class="btn alt" href="#play3d-${f.id}">${ic('view')}${t('three')}</a>` : ''}
  ${f.steps ? `<h2>${t('steps')}</h2><ol class="steps">${[0, ...f.steps].map((_, i) => { const o = info(f, i); return `<li><button data-step="${i}"><canvas></canvas><span><b>${o.n && `<u>${o.n}</u>`}${o.m[0]}</b><i class="ko" lang="ko">${o.m[1]}</i><strong>${[o.side, o.tr].filter(Boolean).join(' · ')}</strong><small>${[o.turn, o.more].filter(Boolean).join(' · ')}</small>${o.kihap ? '<mark>Kihap! 기합</mark>' : ''}</span></button></li>`; }).join('')}</ol>` : ''}</article>`;
  $('#learn').onclick = () => { st.learned = st.learned.includes(f.id) ? st.learned.filter(x => x !== f.id) : [...st.learned, f.id]; store.set('learned', st.learned); const on = st.learned.includes(f.id), b = $('#learn'); b.setAttribute('aria-pressed', on); $('span', b).textContent = t(on ? 'learned' : 'learn'); };
  if (f.steps) {
    $$('[data-step]').forEach(b => b.onclick = () => { startAt = +b.dataset.step; location.hash = (v ? 'play3d-' : 'play-') + f.id; });
    shots([...($('#poster') ? [{ canvas: $('#poster'), it: f, time: comp(f).marks[14].kick, zoom: 1 }] : []), ...$$('.steps canvas').map((canvas, i) => ({ canvas, it: f, time: shotTime(f, i) }))]);
  }
}
function techs() {
  main.innerHTML = `<header class="top"><h1>${t('tech')}</h1></header>${Object.entries(CATS).map(([c, n]) => `<section class="cat"><h2>${t(n)}</h2><div class="grid">${TECHS.filter(x => x.cat === c).map(x => `<a class="card" href="#play-${x.id}"><canvas data-id="${x.id}"></canvas><b>${x.name}</b><small>${t(x.sub)}</small></a>`).join('')}</div></section>`).join('')}`;
  shots($$('.card canvas').map(canvas => { const it = TECHS.find(x => x.id === canvas.dataset.id), i = it.shot === 'kick' ? 1 : it.shot; return { canvas, it, time: shotTime(it, i) }; }));
}
function settings() {
  main.innerHTML = `<header class="top"><h1>${t('set')}</h1></header><div class="sets"><section><h2>${t('lang')}</h2>${langs('langSet')}</section>
  <section><label class="sw"><span><b>${t('capt')}</b><small>${t('captText')}</small></span><input type="checkbox" id="capt" ${st.capt ? 'checked' : ''}></label></section>
  <section><h2>${t('install')}</h2><p>${t('ios')}</p><p>${t('android')}</p></section><section><h2>${t('about')}</h2><p>${t('aboutText')}</p><p>${t('beltNote')}</p><button class="btn alt" id="reset">${t('reset')}</button></section></div>`;
  $('#capt').onchange = e => store.set('capt', st.capt = e.target.checked);
  let sure; $('#reset').onclick = e => { if (!sure) { sure = 1; e.target.textContent = t('resetSure'); return; } store.set('learned', st.learned = []); sure = 0; e.target.textContent = t('reset'); };
}

/* ---------- Плеер ---------- */
let P = null, startAt = null;
const SPEEDS = [.5, .75, 1, 1.25], VIEWS = [['front', 28], ['behind', 208], ['side', 100]];
const voiceFor = l => window.speechSynthesis?.getVoices().find(v => v.lang.toLowerCase().startsWith(l));
function say(o) {
  if (st.voice === 'off' || !window.speechSynthesis) return;
  const ko = st.voice === 'ko', l = ko ? 'ko' : LANGS[st.lang][0], v = voiceFor(l); if (!v) return;
  const u = new SpeechSynthesisUtterance(ko ? o.m[1] : [o.side, o.tr].filter(Boolean).join(', ')); u.voice = v; u.lang = v.lang; u.rate = ko ? .95 : 1.1; speechSynthesis.cancel(); speechSynthesis.speak(u);
}
let toastT; const toast = m => { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 1800); };
const vid = id => { const v = videos[id]; return !v ? null : typeof v === 'string' ? { src: v } : v; };
const yt = u => u.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/)?.[1];

function openPlayer(it, mode) {
  closePlayer(); const v = vid(it.id); mode ||= v ? 'video' : '3d'; shotJob++;
  const tube = mode === 'video' && yt(v.src);
  player.hidden = false; player.className = mode === 'video' ? 'v' : ''; document.body.classList.add('playing');
  player.innerHTML = `<div class="view" id="view"></div><div class="ph"><a class="rb" href="#${it.group ? it.id : 'techniques'}" aria-label="${t('back')}">${ic('back')}</a><h1>${it.group === 'color' ? 'Taegeuk ' : ''}${it.name}<small>${t(it.sub)}</small></h1><span class="ms">${v && it.steps ? `<button class="chip" id="mode">${mode === 'video' ? '3D' : t('video')}</button>` : ''}${it.group && mode === '3d' ? '<svg id="map" viewBox="-60 -42 120 84" aria-hidden="true"><ellipse rx="58" ry="40"/><g></g><circle r="6"/></svg>' : ''}</span></div>
  ${tube ? '' : `<div class="pf"><div class="cap" aria-live="polite"></div><div class="tl"><div class="ticks"></div><input type="range" id="seek" min="0" max="1000" value="0" aria-label="${t('steps')}"></div>
  <div class="ctl"><button id="prev" aria-label="${t('prev')}">${ic('prev')}</button><button id="pp" aria-label="${t('pp')}">${ic('play')}</button><button id="next" aria-label="${t('next')}">${ic('next')}</button></div>
  <div class="opt"><button id="loop">${ic('loop')}<span>${t('loop')}</span></button><button id="stepm">${ic('step')}<span>${t('step')}</span></button><button id="voice">${ic('voice')}<span></span></button><button id="speed"><b></b><span>${t('speed')}</span></button>${mode === '3d' ? `<button id="cam">${ic('view')}<span></span></button>` : ''}</div></div>`}`;
  const view = $('#view'); P = { it, mode, time: 0, on: false, idx: -1 };
  const mb = $('#mode'); if (mb) mb.onclick = () => { if (mode === '3d' && framed && yt(v.src)) location.hash = it.id; else location.hash = (mode === 'video' ? 'play3d-' : 'play-') + it.id; };
  if (tube) { view.classList.add('tube'); view.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${tube}?playsinline=1&rel=0" allow="autoplay; fullscreen; encrypted-media" allowfullscreen title="${it.name}"></iframe><p class="ext"><a class="btn alt" style="flex:1" href="${v.src}" target="_blank" rel="noopener">${t('onyt')}</a></p>`; if (framed) $('iframe', view).remove(); return; }
  if (mode === 'video') {
    const e = P.v = document.createElement('video'); e.src = v.src; e.playsInline = true; e.preload = 'metadata'; if (v.pos) { e.className = 'cover'; e.style.objectPosition = v.pos; } view.append(e);
    e.onloadedmetadata = () => { P.dur = e.duration; const T = v.times; P.marks = T && it.steps ? T.map((x, i) => ({ t0: i ? x : 0, hit: x, t1: T[i + 1] ?? e.duration })) : null; ticks(); if (!P.marks) { $('.cap').innerHTML = `<div><b>${it.name}</b><i class="ko" lang="ko">${it.ko}</i><small>${t(it.text)}</small></div>`; $('#prev').innerHTML = '<b>−5</b>'; $('#next').innerHTML = '<b>+5</b>'; } if (v.start) seek(v.start); if (startAt && P.marks) seek(P.marks[startAt]?.t0 || 0); startAt = null; };
    e.onerror = () => toast(t('vidErr'));
  } else {
    if (!getStage()) { view.innerHTML = `<p class="err">${t('no3d')}</p>`; return; }
    const c = P.c = comp(it); P.dur = c.dur; P.marks = c.marks; paint(it); view.append(stage.canvas); stage.az = VIEWS[st.view][1]; stage.el = 9; stage.zoom = 1.14; stage.tx = null; fit(); P.ro = new ResizeObserver(fit); P.ro.observe(view); drag(view); ticks();
    if (startAt != null) { P.time = P.marks[startAt].hit; startAt = null; }
    if (!store.get('drag', 0)) { toast(t('drag')); store.set('drag', 1); }
  }
  $('#pp').onclick = toggle; $('#prev').onclick = () => jump(-1); $('#next').onclick = () => jump(1);
  $('#seek').oninput = e => { pause(); seek(e.target.value / 1000 * P.dur); };
  $('#loop').onclick = () => { st.loop = !st.loop; opts(); }; $('#stepm').onclick = () => { st.step = !st.step; P.stopAt = null; opts(); };
  $('#speed').onclick = () => { store.set('speed', st.speed = SPEEDS[(SPEEDS.indexOf(st.speed) + 1) % 4]); opts(); };
  $('#voice').onclick = () => { const o = ['off', ...(voiceFor('ko') ? ['ko'] : []), ...(voiceFor(LANGS[st.lang][0]) ? ['app'] : [])]; if (o.length === 1) toast(t('noVoice')); st.voice = o[(o.indexOf(st.voice) + 1) % o.length]; store.set('voice', st.voice); opts(); if (P.idx >= 0) say(info(it, P.idx)); };
  const cam = $('#cam'); if (cam) cam.onclick = () => { store.set('view', st.view = (st.view + 1) % 3); P.az = VIEWS[st.view][1]; opts(); };
  opts(); P.last = performance.now(); P.raf = requestAnimationFrame(tick);
}
function closePlayer() { if (!P) return; cancelAnimationFrame(P.raf); P.ro?.disconnect(); P.v?.pause(); window.speechSynthesis?.cancel(); P = null; player.hidden = true; player.innerHTML = ''; document.body.classList.remove('playing'); }
function fit() { const v = $('#view'); if (v && P?.mode === '3d' && v.clientWidth) stage.size(v.clientWidth, v.clientHeight); }
function ticks() { if (P.marks && P.dur) $('.ticks').innerHTML = P.marks.map(m => `<i style="left:${m.hit / P.dur * 100}%"></i>`).join(''); }
function opts() {
  $('#loop').setAttribute('aria-pressed', st.loop); $('#stepm').setAttribute('aria-pressed', st.step); $('#stepm').hidden = $('#voice').hidden = P.mode === 'video' && !vid(P.it.id).times;
  if (st.voice === 'app' && window.speechSynthesis?.getVoices().length && !voiceFor(LANGS[st.lang][0])) st.voice = 'off';
  $('#voice').setAttribute('aria-pressed', st.voice !== 'off'); $('#voice span').textContent = st.voice === 'off' ? t('voice') : st.voice === 'ko' ? '한국어' : LANGS[st.lang][1];
  $('#speed b').textContent = st.speed + '×'; if (P.v) P.v.playbackRate = st.speed; const c = $('#cam span'); if (c) c.textContent = t(VIEWS[st.view][0]);
}
function toggle() { P.on ? pause() : play(); }
function play() { if (P.time >= P.dur - .02) seek(0); P.on = true; P.stopAt = null; P.last = performance.now(); if (P.v) P.v.play().catch(() => pause()); $('#pp').innerHTML = ic('pause'); if (P.idx >= 0 && P.idx === P.said) P.said = -1; }
function pause() { P.on = false; P.v?.pause(); $('#pp').innerHTML = ic('play'); }
function seek(x) { P.time = Math.max(0, Math.min(P.dur || 0, x)); P.stopAt = null; if (P.v) P.v.currentTime = P.time; }
function jump(d) {
  if (!P.marks) return seek(P.time + d * 5);
  const i = Math.max(0, Math.min(P.marks.length - 1, P.idx + d)); const was = P.on; pause();
  seek(d > 0 && i !== P.idx ? P.marks[i].t0 + .001 : P.marks[i].hit);
  if (d > 0 && i) { P.on = true; P.last = performance.now(); P.v?.play().catch(() => { }); $('#pp').innerHTML = ic('pause'); if (!was) P.stopAt = P.marks[i].t1 - .02; } // бір қадамды көрсетіп тоқтайды
}
function tick(now) {
  if (!P) return; const dt = Math.max(0, Math.min(.1, (now - P.last) / 1000)); P.last = now;
  if (P.dur) {
    if (P.v) P.time = P.v.currentTime; else if (P.on) P.time += dt * st.speed;
    if (P.on && P.marks) { if (st.step && P.stopAt == null) { const m = P.marks.find(m => m.t1 - .02 > P.time + .01); P.stopAt = m ? m.t1 - .02 : P.dur; } if (P.stopAt != null && P.time >= P.stopAt) { P.time = P.stopAt; P.stopAt = null; pause(); } }
    if (P.time >= P.dur - .001 || P.v?.ended) { if (st.loop && P.on) { seek(0); if (P.v) P.v.play(); } else { P.time = P.dur; if (P.on) pause(); } }
    $('#seek').value = P.time / P.dur * 1000; $('#seek').style.setProperty('--p', P.time / P.dur * 100 + '%');
    if (P.marks) { let i = P.marks.length - 1; while (i > 0 && P.marks[i].t0 >= P.time - .0005) i--; if (P.time >= P.dur) i = P.marks.length - 1; if (i !== P.idx) { P.idx = i; caption(i); } if (P.on && P.said !== i) { P.said = i; say(info(P.it, i)); } $('.cap mark')?.classList.toggle('on', P.time >= P.marks[i].hit - .1); }
    if (P.c) {
      if (P.az != null) { let d = ((P.az - stage.az) % 360 + 540) % 360 - 180; stage.az += d * Math.min(1, dt * 7); if (Math.abs(d) < .3) P.az = null; }
      const p = poseAt(P.c, P.time); stage.pose(p); stage.render(stage.tx == null || matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : Math.min(1, dt * 5), -.06); map(p);
    }
  }
  P.raf = requestAnimationFrame(tick);
}
function caption(i) {
  const o = info(P.it, i), tot = P.it.group ? P.it.count : P.it.steps.length;
  $('.cap').innerHTML = st.capt ? `<div><b>${o.m[0]}</b><i class="ko" lang="ko">${o.m[1]}</i><p>${[o.side, o.tr].filter(Boolean).join(' · ')}</p><small>${P.it.group ? [o.turn, o.more].filter(Boolean).join(' · ') : t(P.it.text)}</small>${o.kihap ? '<mark>Kihap! 기합</mark>' : ''}</div>${o.n && P.it.group ? `<span class="n">${o.n}<small>/${tot}</small></span>` : ''}` : '';
}
function map(p) {
  const m = $('#map'); if (!m) return; const a = stage.az * Math.PI / 180, q = (x, z) => { z -= 1; const u = x * Math.cos(a) - z * Math.sin(a), w = x * Math.sin(a) + z * Math.cos(a); return [u * 27, w * 18]; };
  $('g', m).innerHTML = LINES.map(l => { const [x, y] = q(l[0], l[1]), [u, v] = q(l[2], l[3]); return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}L${u.toFixed(1)} ${v.toFixed(1)}"/>`; }).join('');
  const [x, y] = q(p.pel[0], p.pel[2]), c = $('circle', m); c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1));
}
function drag(v) { let l; v.onpointerdown = e => { l = [e.clientX, e.clientY]; v.setPointerCapture(e.pointerId); }; v.onpointermove = e => { if (!l) return; P.az = null; stage.az -= (e.clientX - l[0]) * .5; stage.el = Math.max(2, Math.min(60, stage.el + (e.clientY - l[1]) * .3)); l = [e.clientX, e.clientY]; }; v.onpointerup = v.onpointercancel = () => l = null; }

/* ---------- Бағыттау ---------- */
let page = '', scrolls = {};
function route() {
  const h = location.hash.slice(1) || 'poomsae', it = id => FORMS.find(f => f.id === id) || TECHS.find(x => x.id === id);
  const m = h.match(/^play(3d)?-(.+)/); if (m) { const x = it(m[2]); if (x && (m[1] ? x.steps : has(x))) { if (!page) show(x.group ? x.id : 'techniques'); return openPlayer(x, m[1]); } }
  closePlayer(); show(h);
}
function show(h) {
  scrolls[page] = scrollY; const f = FORMS.find(f => f.id === h), back = page && page !== h;
  document.documentElement.lang = LANGS[st.lang][0];
  if (f) form(f); else if (h === 'techniques') techs(); else if (h === 'app-settings') settings(); else { h = 'poomsae'; home(); }
  const tab = f ? 'poomsae' : h;
  nav.innerHTML = [['poomsae', 'forms'], ['techniques', 'tech'], ['app-settings', 'set']].map(([p, k]) => `<a href="#${p}" ${tab === p ? 'aria-current="page"' : ''}>${ic(k)}<span>${t(k)}</span></a>`).join('');
  if (back) scrollTo(0, f ? 0 : scrolls[h] || 0); page = h;
}
addEventListener('hashchange', route);
document.addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (b) { st.lang = +b.dataset.lang; store.set('lang', st.lang); const id = b.closest('.seg').id; show(page); $(`#${id} [data-lang="${st.lang}"]`)?.focus(); } });
addEventListener('keydown', e => { if (!P || !P.dur || e.target.tagName === 'BUTTON' && e.key === ' ') return; if (e.key === ' ') { e.preventDefault(); toggle(); } else if (e.key === 'ArrowRight') { e.preventDefault(); jump(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); jump(-1); } else if (e.key === 'Escape') $('.ph a').click(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && P?.on) pause(); });
window.speechSynthesis?.getVoices();

try { const r = await fetch('videos.json', { cache: 'no-cache' }); if (r.ok) videos = await r.json(); } catch { }
await Promise.race([document.fonts?.load('900 40px "Hw Slab"'), new Promise(r => setTimeout(r, 1500))]).catch(() => { });
route();
if ('serviceWorker' in navigator && window.top === window && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
