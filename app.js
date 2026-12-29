{
const V = Volume, B = Boneco, $ = i => document.getElementById(i), CH = 'volume-treino-2', TELAS = ['inicio', 'montar', 'resultado'];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const f1 = n => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 }), f0 = n => Math.round(n).toLocaleString('pt-BR');
const sinal = (n, f) => (n > 0 ? '+' : '−') + f(Math.abs(n)), pl = (n, u, v) => `${f1(n)} ${n === 1 ? u : v}`;
const DIV = {
  ppl: ['PPL (Push, Pull, Legs)', 6, 'Push, Pull, Legs'], ul: ['Upper / Lower', 4, 'Upper, Lower'], tl: ['Torso / Limbs', 4, 'Torso, Limbs'], fb: ['Full body', 3, 'Full A, Full B'],
  abc: ['ABC', 3, 'Treino A, Treino B, Treino C'], abcd: ['ABCD', 4, 'Treino A, Treino B, Treino C, Treino D'], abcde: ['ABCDE', 5, 'Treino A, Treino B, Treino C, Treino D, Treino E'],
  outra: ['Outra: escrever a minha', 3, 'Treino A, Treino B, Treino C'],
};
const PRINC = V.MUSCULOS.filter(m => !V.APOIO.includes(m));
const limpo = () => ({ i: null, nome: '', id: '', w: null, s: '', r: '', kg: '', tec: '', nt: 1, q: '', aj: false });
let S, volta = [];
const P = () => S.lista.find(p => p.id === S.atual);
const conta = p => V.semana({ treinos: p.treinos, freq: p.freq, somaTec: p.somaTec });
// Treinos criados antes desta opção: a carga fica ligada só se algum exercício tem carga
const usaKg = p => p.usaKg ?? p.treinos.some(t => t.ex.some(e => V.num(e.kg) > 0));
const temEx = p => p && p.treinos.some(t => t.ex.length);
const porc = (e, m) => m === 'Peito' && V.PORID[e.id]?.porcao ? ` (porção ${V.PORID[e.id].porcao})` : '';
const nomeEx = e => e.nome || V.PORID[e.id]?.nome || 'Exercício';
const guarda = () => { try { localStorage.setItem(CH, JSON.stringify(S)); } catch { } };
const marca = () => { volta.push(JSON.stringify(S.lista)); if (volta.length > 40) volta.shift(); };

/* ---------- boneco ---------- */
const PARTE = { 'Ombros/frontal': 'Ombro frontal', 'Ombros/lateral': 'Ombro lateral', 'Ombros/posterior': 'Ombro posterior' };
const APAGADO = 'rgb(58,58,58)', mistura = (a, b, t) => 'rgb(' + a.map((x, i) => Math.round(x + (b[i] - x) * t)) + ')';
const tom = v => v <= 0 ? APAGADO : v > V.FAIXA[1] + .05 ? '#ffd3c9' : mistura([112, 40, 40], [255, 104, 82], Math.min(1, v / V.FAIXA[1]));
const fig = (ps, x) => { const m = `<path d="${B.SILHUETA}" fill="#262626"/>` + ps.map(([g, p, d]) => { const q = PARTE[g + '/' + p] || g; return `<path d="${d}"${q ? ` data-m="${q}"` : ''}${g === 'Peito' ? ` data-p="${p}"` : ''} fill="${APAGADO}"/>`; }).join(''); return `<g transform="translate(${x})">${m}<g transform="matrix(-1 0 0 1 200 0)">${m}</g><path d="${B.CABECA}" fill="${APAGADO}"/></g>`; };
['cInicio', 'cMontar', 'cRes'].forEach(i => $(i).innerHTML = fig(B.FRENTE, -4) + fig(B.COSTAS, 180));
const pinta = (id, r) => $(id).querySelectorAll('[data-m]').forEach(x => { const q = x.dataset.m; x.setAttribute('fill', tom(x.dataset.p ? r.m[q].porcao[x.dataset.p] : r.m[q].total)); x.classList.toggle('sel', q === S.sel); });

/* ---------- início ---------- */
let nF = 6;
const dizF = () => { $('nF').textContent = nF + '×'; };
function escolheDiv() { const d = DIV[$('nDiv').value]; $('nTr').value = d[2]; nF = d[1]; dizF(); $('nOutraL').hidden = $('nDiv').value !== 'outra'; }
$('nDiv').innerHTML = Object.entries(DIV).map(([k, d]) => `<option value="${k}">${d[0]}</option>`).join('');
$('xTec').innerHTML = '<option value="">Sem técnica</option>' + Object.entries(V.TEC).map(([k, t]) => `<option value="${k}">${t.nome}</option>`).join('');
function inicio() {
  $('salvos').hidden = !S.lista.length;
  $('lSalvos').innerHTML = S.lista.map(p => { const n = p.treinos.reduce((s, t) => s + t.ex.length, 0); return `<li><div>${esc(p.nome)}<small>${esc(p.div)}, ${p.freq}× por semana, ${pl(n, 'exercício', 'exercícios')}${usaKg(p) ? ', com carga' : ''}</small></div><button data-kg="${p.id}">${usaKg(p) ? 'Tirar carga' : 'Usar carga'}</button><button data-abre="${p.id}">Abrir</button><button data-apaga="${p.id}">Apagar</button></li>`; }).join('');
}
$('fNovo').addEventListener('submit', ev => {
  ev.preventDefault();
  const nome = $('nNome').value.trim(), k = $('nDiv').value, div = k === 'outra' ? $('nOutra').value.trim() : DIV[k][0].split(' (')[0], tr = $('nTr').value.split(',').map(t => t.trim()).filter(Boolean).slice(0, 7);
  const erro = !nome ? 'Escreva o nome do treino.' : !div ? 'Escreva o nome da sua divisão.' : !tr.length ? 'Escreva pelo menos um treino.' : '';
  $('nErro').textContent = erro; if (erro) return;
  const p = { id: 't' + Date.now(), nome, div, freq: nF, usaKg: $('nKg').checked, somaTec: true, treinos: tr.map(n => ({ nome: n, ex: [] })), calc: null, base: null };
  S.lista.unshift(p); abre(p.id); ev.target.reset(); $('nAv').open = false; escolheDiv();
});
function abre(id) { S.atual = id; S.aba = 0; S.r = limpo(); volta = []; vai('montar'); }

/* ---------- montar ---------- */
const conhecido = () => S.r.id ? V.PORID[S.r.id] : null;
const pesosR = () => S.r.w || conhecido()?.w || {};
function caixa() {
  const r = S.r, w = pesosR(), c = conhecido();
  const pares = [['xNome', r.nome], ['xS', r.s], ['xR', r.r], ['xKg', r.kg], ['xTec', r.tec], ['xNt', r.nt], ['xQ', r.q]];
  pares.forEach(([i, v]) => { if ($(i).value !== String(v ?? '')) $(i).value = v ?? ''; });
  $('xKgL').hidden = !usaKg(P()); $('xNtL').hidden = !r.tec; $('xQL').hidden = !V.TEC[r.tec]?.q; $('xQt').textContent = V.TEC[r.tec]?.q || '';
  $('cxT').textContent = r.i === null ? 'Adicionar exercício' : 'Editar exercício'; $('xOk').textContent = r.i === null ? 'Adicionar' : 'Salvar'; $('xCanc').hidden = r.i === null;
  $('sug').innerHTML = c || r.i !== null ? '' : V.busca(r.nome).map(e => `<button type="button" data-sug="${e.id}">${e.nome}</button>`).join('');
  const d = V.MUSCULOS.filter(m => w[m] === 1), n = V.MUSCULOS.filter(m => w[m] === .5), novo = !c && r.nome.trim().length > 2 && !$('sug').innerHTML;
  $('xMs').innerHTML = c || d.length || n.length ? `${d.map(m => m + porc(r, m)).join(', ')}${n.length ? ` <span>${d.length ? '+ ' : ''}½ ${n.join(', ')}</span>` : ''} ${novo ? '' : `<button type="button" id="xAj">${r.aj ? 'Fechar' : 'Ajustar músculos'}</button>`}` : '';
  $('xCh').innerHTML = r.aj || novo ? `<p>${novo ? 'Esse exercício não está na lista. Marque os músculos que ele trabalha: ' : ''}um toque conta ½ (sinergista), dois contam 1 (principal).</p>` + V.MUSCULOS.map(m => `<button type="button" data-w="${m}" class="w${(w[m] || 0) * 2}">${m} ${w[m] === 1 ? '1' : w[m] ? '½' : '0'}</button>`).join('') : '';
}
function montar() {
  const p = P(), T = p.treinos, n = p.freq, r = conta(p); S.aba = Math.min(S.aba, T.length - 1);
  if ($('mNome').value !== p.nome) $('mNome').value = p.nome;
  $('mF').textContent = n + '×'; $('mDiv').textContent = p.div;
  $('seq').textContent = Array.from({ length: n }, (_, i) => T[i % T.length].nome).join(', ') + (n % T.length ? '. A ordem gira, então o volume é a média da semana.' : '.');
  $('abas').innerHTML = T.map((t, i) => `<button data-a="${i}" aria-pressed="${i === S.aba}">${esc(t.nome)}${t.ex.length ? ` (${t.ex.length})` : ''}</button>`).join('');
  $('lista').innerHTML = T.map((t, k) => `<h3>${esc(t.nome)} <small>${t.ex.length ? pl(t.ex.reduce((s, e) => s + V.validas(e, p.somaTec), 0), 'série', 'séries') : ''}</small></h3><ul>` + (t.ex.length ? t.ex.map((e, i) => { const v = V.validas(e, p.somaTec); return `<li><div>${esc(nomeEx(e))}<small>${pl(V.num(e.s), 'série', 'séries')} de ${f1(V.num(e.r))}${!usaKg(p) ? '' : V.num(e.kg) ? `, ${f1(V.num(e.kg))} kg` : ', sem carga'}${e.tec ? `, ${V.TEC[e.tec].nome.toLowerCase()} (conta ${pl(v, 'série', 'séries')})` : ''}</small></div><button data-ed="${i}" data-t="${k}">Editar</button><button data-tira="${i}" data-t="${k}" aria-label="Remover ${esc(nomeEx(e))}">Remover</button></li>`; }).join('') : '<li class="sub">Nenhum exercício ainda.</li>') + '</ul>').join('');
  $('desfaz').hidden = !volta.length; $('calc').disabled = !temEx(p);
  const vz = T.filter(x => !x.ex.length).map(x => x.nome); $('calcN').textContent = temEx(p) && vz.length ? `Ainda sem exercícios: ${vz.join(', ')}.` : '';
  pinta('cMontar', r); $('bMontar').innerHTML = barras(r, { simples: true }); caixa();
}
$('caixa').addEventListener('input', ev => {
  const r = S.r, k = { xNome: 'nome', xS: 's', xR: 'r', xKg: 'kg', xTec: 'tec', xNt: 'nt', xQ: 'q' }[ev.target.id]; if (!k) return;
  r[k] = ev.target.value; $('xErro').textContent = '';
  if (k === 'nome') { const m = V.acha(r.nome); if ((m?.id || '') !== r.id) { r.id = m?.id || ''; r.w = null; r.aj = false; } }
  if (k === 'tec') r.q = V.TEC[r.tec]?.padrao ?? '';
  caixa(); guarda();
});
$('caixa').addEventListener('submit', ev => {
  ev.preventDefault(); const r = S.r, w = pesosR();
  const erro = !r.nome.trim() ? 'Escreva o exercício.' : !Object.values(w).some(Boolean) ? ($('sug').innerHTML ? 'Escolha um dos exercícios sugeridos.' : 'Marque pelo menos um músculo.') : !(V.num(r.s) > 0) ? 'Preencha as séries válidas.' : !(V.num(r.r) > 0) ? 'Preencha as repetições.' : '';
  $('xErro').textContent = erro; if (erro) return;
  marca(); const e = { id: r.id, nome: r.nome.trim(), s: r.s, r: r.r, kg: r.kg, tec: r.tec, nt: r.nt }; if (r.w) e.w = r.w; if (V.TEC[r.tec]?.q) e.q = r.q;
  const l = P().treinos[S.aba].ex; r.i === null ? l.push(e) : l[r.i] = e;
  S.r = limpo(); tudo(); $('xNome').focus({ preventScroll: true });
});
$('mNome').addEventListener('input', e => { P().nome = e.target.value; guarda(); });
$('mNome').addEventListener('change', e => { if (!e.target.value.trim()) { P().nome = 'Meu treino'; tudo(); } });

/* ---------- barras ---------- */
function barras(r, { simples, kg, base }) {
  const val = m => kg ? r.m[m].kg : r.m[m].total, f = kg ? f0 : f1, vezes = r.vezes;
  const max = Math.max(kg ? 1 : 22, ...V.MUSCULOS.map(m => Math.max(val(m), base ? base[m] : 0))) * 1.03, pc = n => n / max * 100 + '%';
  const linha = m => {
    const q = r.m[m], v = val(m), d = base ? v - base[m] : 0, muda = base && Math.abs(d) > (kg ? .5 : .04), ref = !kg && !simples && !V.APOIO.includes(m), a = kg ? q.de.filter(x => x.w === 1).reduce((s, x) => s + x.kg, 0) : q.direto;
    let st = '';
    if (ref) { const falta = V.FAIXA[0] - v; st = falta > .05 ? `faltam ${f1(falta)} para 12${q.vezes ? `, cerca de ${f1(falta / q.vezes)} por treino` : ''}` : v > V.FAIXA[1] + .05 ? 'acima de 20' : 'na faixa'; }
    if (!kg && !simples && q.sessao > V.SESSAO) st += `${st ? '; ' : ''}${f1(q.sessao)} num treino só`;
    const dentro = `<span class="n">${m}</span><span class="t">${ref ? `<i class="fx" style="left:${pc(12)};width:${pc(8)}"></i>` : ''}${a ? `<i class="d" style="width:${pc(a)}"></i>` : ''}${v - a > .001 ? `<i class="i" style="width:${pc(v - a)}"></i>` : ''}${muda ? `<i class="b" style="left:${pc(base[m])}"></i>` : ''}</span><b>${f(v)}</b>`;
    return simples ? `<div class="l">${dentro}</div>` : `<button class="l${m === S.sel ? ' on' : ''}" data-m="${m}" aria-pressed="${m === S.sel}">${dentro}<em>${muda ? sinal(d, f) : ''}</em><small>${st}</small></button>`;
  };
  return (simples ? '<p class="sub">Séries por semana em cada músculo</p>' : '') + PRINC.map(linha).join('') + '<p class="sub">Músculos de apoio</p>' + V.APOIO.map(linha).join('');
}

/* ---------- resultado ---------- */
const foto = r => ({ s: Object.fromEntries(V.MUSCULOS.map(m => [m, r.m[m].total])), k: Object.fromEntries(V.MUSCULOS.map(m => [m, r.m[m].kg])) });
function calcula() {
  const p = P(), n = foto(conta(p)); if (p.calc && JSON.stringify(p.calc) !== JSON.stringify(n)) p.base = p.calc;
  p.calc = n; const v = V.MUSCULOS.reduce((a, m) => n.s[m] > n.s[a] ? m : a); if (!n.s[S.sel]) S.sel = v; vai('resultado');
}
function resultado() {
  const p = P(), comKg = usaKg(p), r = conta(p); if (!comKg) S.modo = 's'; $('kKd').hidden = $('modos').hidden = !comKg;
  const kg = S.modo === 'k', q = r.m[S.sel];
  $('rNome').textContent = p.nome; $('rDiv').textContent = `${p.div}, ${p.freq}× por semana`;
  $('kS').textContent = f1(r.series); $('kK').textContent = f0(r.kg);
  $('kF').textContent = `${PRINC.filter(m => r.m[m].total >= 11.95 && r.m[m].total <= 20.05).length} de ${PRINC.length}`;
  const vz = p.treinos.filter(t => !t.ex.length).map(t => t.nome), sc = comKg && p.treinos.some(t => t.ex.some(e => !V.num(e.kg)));
  $('rAv').textContent = [vz.length ? `Sem exercícios em: ${vz.join(', ')}.` : '', sc ? 'Exercícios sem carga não entram no total em kg.' : ''].filter(Boolean).join(' ');
  pinta('cRes', r); $('barras').className = kg ? 'kg' : ''; $('barras').innerHTML = barras(r, { kg, base: p.base && (kg ? p.base.k : p.base.s) });
  $('lgF').hidden = kg; $('lgB').hidden = !p.base; $('soma').value = p.somaTec ? 1 : 0;
  document.querySelectorAll('[data-modo]').forEach(b => b.setAttribute('aria-pressed', b.dataset.modo === S.modo));
  $('dt').textContent = `${S.sel}: de onde vem o volume`;
  $('de').innerHTML = q.de.length ? [...q.de].sort((a, b) => b.v - a.v).map(x => `<li><span>${esc(nomeEx(x.e))} <small>${esc(x.treino)}, ${x.w === 1 ? 'principal' + porc(x.e, S.sel) + ', conta 1' : 'sinergista, conta ½'}</small></span><b>${kg ? f0(x.kg) + ' kg' : f1(x.v)}</b></li>`).join('') : '<li><span>Nenhum exercício do seu treino trabalha esse músculo.</span></li>';
}

/* ---------- navegação ---------- */
function tudo() {
  if (S.tela === 'montar' && !P() || S.tela === 'resultado' && !temEx(P())) S.tela = P() ? 'montar' : 'inicio';
  TELAS.forEach(t => $('t-' + t).hidden = t !== S.tela); $('ciencia').hidden = S.tela !== 'resultado';
  ({ inicio, montar, resultado })[S.tela](); guarda();
}
function vai(t) { S.tela = t; tudo(); if (location.hash.slice(1) !== S.tela) location.hash = S.tela; scrollTo(0, 0); }
addEventListener('hashchange', () => { const t = location.hash.slice(1); if (TELAS.includes(t) && t !== S.tela) { S.tela = t; tudo(); scrollTo(0, 0); } });
document.addEventListener('click', ev => {
  const b = ev.target.closest('button,[data-m]'); if (!b) return; const d = b.dataset, p = P();
  if (d.nf) { nF = Math.max(1, Math.min(7, nF + +d.nf)); dizF(); }
  else if (d.abre) abre(d.abre);
  else if (d.kg) { const x = S.lista.find(t => t.id === d.kg); x.usaKg = !usaKg(x); tudo(); }
  else if (d.apaga) { if (b.dataset.ok) { S.lista = S.lista.filter(x => x.id !== d.apaga); if (S.atual === d.apaga) S.atual = null; tudo(); } else { b.dataset.ok = 1; b.textContent = 'Apagar mesmo?'; } }
  else if (d.f) { p.freq = Math.max(1, Math.min(7, p.freq + +d.f)); tudo(); }
  else if (d.a) { S.aba = +d.a; if (S.r.i !== null) S.r = limpo(); $('xErro').textContent = ''; tudo(); }
  else if (d.sug) { const e = V.PORID[d.sug]; Object.assign(S.r, { id: e.id, nome: e.nome, w: null, aj: false }); caixa(); guarda(); $('xS').focus(); }
  else if (b.id === 'xAj') { S.r.aj = !S.r.aj; caixa(); }
  else if (d.w) { const w = { ...pesosR() }; w[d.w] = { 0: .5, .5: 1, 1: 0 }[w[d.w] || 0]; S.r.w = w; caixa(); guarda(); }
  else if (b.id === 'xCanc') { S.r = limpo(); $('xErro').textContent = ''; tudo(); }
  else if (d.ed) { S.aba = +d.t; const e = p.treinos[S.aba].ex[d.ed]; S.r = { ...limpo(), ...structuredClone(e), nome: nomeEx(e), i: +d.ed }; tudo(); $('caixa').scrollIntoView({ block: 'nearest' }); $('xS').focus({ preventScroll: true }); }
  else if (d.tira) { marca(); p.treinos[+d.t].ex.splice(+d.tira, 1); S.r = S.r.i === null ? S.r : limpo(); tudo(); }
  else if (b.id === 'desfaz') { S.lista = JSON.parse(volta.pop()); S.r = limpo(); tudo(); }
  else if (b.id === 'calc') calcula();
  else if (d.ir) vai(d.ir);
  else if (d.modo) { S.modo = d.modo; tudo(); }
  else if (d.m && S.tela === 'resultado') { S.sel = d.m; tudo(); }
});
$('nDiv').addEventListener('change', escolheDiv);
$('soma').addEventListener('change', e => { P().somaTec = e.target.value === '1'; P().calc = foto(conta(P())); P().base = null; tudo(); });

// Treinos montados na primeira versão (o de exemplo, se não foi mexido, fica de fora)
function antigos() {
  try {
    const e = JSON.parse(localStorage.getItem('volume-treino-1')); if (!e?.plano) return [];
    return Object.entries(e.plano).filter(([k, T]) => T.some(t => t.ex.length) && !(k === 'ppl' && T.map(t => t.ex.map(x => x.id + x.s + 'x' + x.r + 'x' + x.kg).join()).join('|') === 'supino3x8x80,paralela3x10x80,crucifixo2x12x28,lateral4x15x20,corda3x12x30|puxada3x10x65,remadamaq4x10x70,crucinv3x15x30,rosca3x10x30,martelo2x12x28|agachamento3x8x100,leg3x12x200,extensora2x15x50,stiff3x10x80,flexora3x12x45,pantpe4x12x80,abdominal3x15x40'))
      .map(([k, T]) => ({ id: 'v1' + k, nome: 'Treino da primeira versão', div: (DIV[k]?.[0] || k).split(' (')[0], freq: e.freq?.[k] || DIV[k]?.[1] || 3, somaTec: e.somaTec !== false, treinos: T, calc: null, base: null }));
  } catch { return []; }
}
function comeca(d) {
  let s = Array.isArray(d?.lista) ? d : null; const quente = !!s;
  if (!s) try { s = JSON.parse(localStorage.getItem(CH)); } catch { }
  S = Array.isArray(s?.lista) ? s : { lista: antigos(), atual: null, aba: 0, modo: 's', sel: 'Peito' };
  S.r = S.r || limpo(); const h = location.hash.slice(1); S.tela = TELAS.includes(h) ? h : quente && S.tela || 'inicio';
  escolheDiv(); if (d?.novo) { [$('nNome').value, $('nDiv').value] = d.novo; escolheDiv(); [, , $('nOutra').value, $('nTr').value, nF] = d.novo; $('nKg').checked = $('nAv').open = !!d.novo[5]; dizF(); }
  tudo();
  // Abertura do Acta Lab: o frasco gira e some sozinho; um toque pula. Não repete quando a página só se atualiza.
  const sp = $('splash'), fecha = () => { sp.classList.add('saindo'); setTimeout(() => sp.remove(), 220); };
  if (quente) sp.remove(); else { sp.addEventListener('click', fecha); setTimeout(fecha, matchMedia('(prefers-reduced-motion: reduce)').matches ? 900 : 2300); }
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ ...S, novo: [$('nNome').value, $('nDiv').value, $('nOutra').value, $('nTr').value, nF, $('nKg').checked] }));
hot?.ready ? hot.ready(comeca) : comeca(hot?.data);
}
