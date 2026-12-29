/* Cálculo de volume, sem tela: serve no navegador e no Node (futura API).
   1 = série direta, 0,5 = série indireta, 0 = não conta (método "fracionado", Pelland 2026). */
(function (raiz) {
  const MUSCULOS = ['Peito', 'Costas', 'Ombro frontal', 'Ombro lateral', 'Ombro posterior', 'Bíceps', 'Tríceps', 'Quadríceps', 'Posterior', 'Glúteos', 'Panturrilha', 'Abdômen', 'Trapézio', 'Antebraço', 'Lombar', 'Adutores'];
  const APOIO = ['Trapézio', 'Antebraço', 'Lombar', 'Adutores']; // aparecem na conta, sem faixa de referência
  const FAIXA = [12, 20], SESSAO = 11;
  // [id, nome, grupo da lista, diretos, indiretos, porção do peito com ênfase]
  // A porção só orienta o desenho e o texto: no total, o peito conta 1 do mesmo jeito.
  const EX = [
    ['supino', 'Supino reto', 'Peito', 'Peito', 'Tríceps,Ombro frontal'],
    ['supinoinc', 'Supino inclinado', 'Peito', 'Peito', 'Tríceps,Ombro frontal'],
    ['supinomaq', 'Supino na máquina', 'Peito', 'Peito', 'Tríceps,Ombro frontal'],
    ['paralela', 'Paralela', 'Peito', 'Peito', 'Tríceps,Ombro frontal'],
    ['flexao', 'Flexão de braço', 'Peito', 'Peito', 'Tríceps,Ombro frontal'],
    ['crucifixo', 'Crucifixo reto', 'Peito', 'Peito', 'Ombro frontal'],
    ['crucbaixa', 'Crucifixo na polia baixa', 'Peito', 'Peito', 'Ombro frontal', 'superior'],
    ['cross', 'Crucifixo na polia média', 'Peito', 'Peito', 'Ombro frontal'],
    ['crucalta', 'Crucifixo na polia alta', 'Peito', 'Peito', 'Ombro frontal', 'inferior'],
    ['barrafixa', 'Barra fixa', 'Costas', 'Costas', 'Bíceps,Ombro posterior,Trapézio,Antebraço'],
    ['puxada', 'Puxada na frente', 'Costas', 'Costas', 'Bíceps,Ombro posterior,Trapézio,Antebraço'],
    ['remada', 'Remada curvada', 'Costas', 'Costas', 'Bíceps,Ombro posterior,Trapézio,Lombar'],
    ['remadamaq', 'Remada na máquina ou baixa', 'Costas', 'Costas', 'Bíceps,Ombro posterior,Trapézio'],
    ['pullover', 'Pulldown com braço reto', 'Costas', 'Costas', 'Tríceps,Ombro posterior,Trapézio'],
    ['encolhimento', 'Encolhimento', 'Costas', 'Trapézio', 'Antebraço'],
    ['desenvolvimento', 'Desenvolvimento', 'Ombros', 'Ombro frontal', 'Ombro lateral,Tríceps'],
    ['lateral', 'Elevação lateral', 'Ombros', 'Ombro lateral', ''],
    ['frontal', 'Elevação frontal', 'Ombros', 'Ombro frontal', ''],
    ['crucinv', 'Crucifixo inverso', 'Ombros', 'Ombro posterior', 'Trapézio'],
    ['facepull', 'Face pull', 'Ombros', 'Ombro posterior', 'Trapézio'],
    ['remadaalta', 'Remada alta', 'Ombros', 'Ombro lateral', 'Trapézio,Bíceps'],
    ['rosca', 'Rosca direta', 'Braços', 'Bíceps', 'Antebraço'],
    ['roscainc', 'Rosca inclinada', 'Braços', 'Bíceps', 'Antebraço'],
    ['martelo', 'Rosca martelo', 'Braços', 'Bíceps', 'Antebraço'],
    ['punho', 'Rosca de punho', 'Braços', 'Antebraço', ''],
    ['corda', 'Tríceps na polia', 'Braços', 'Tríceps', ''],
    ['frances', 'Tríceps francês', 'Braços', 'Tríceps', ''],
    ['testa', 'Tríceps testa', 'Braços', 'Tríceps', ''],
    ['fechado', 'Supino fechado', 'Braços', 'Tríceps', 'Peito,Ombro frontal'],
    ['agachamento', 'Agachamento', 'Pernas', 'Quadríceps', 'Glúteos,Adutores,Lombar'],
    ['hack', 'Hack', 'Pernas', 'Quadríceps', 'Glúteos,Adutores'],
    ['leg', 'Leg press', 'Pernas', 'Quadríceps', 'Glúteos,Adutores'],
    ['extensora', 'Cadeira extensora', 'Pernas', 'Quadríceps', ''],
    ['bulgaro', 'Búlgaro ou avanço', 'Pernas', 'Quadríceps', 'Glúteos,Adutores'],
    ['terra', 'Levantamento terra', 'Pernas', 'Glúteos', 'Posterior,Lombar,Trapézio,Quadríceps,Antebraço'],
    ['stiff', 'Stiff ou terra romeno', 'Pernas', 'Posterior', 'Glúteos,Lombar'],
    ['flexora', 'Mesa ou cadeira flexora', 'Pernas', 'Posterior', ''],
    ['elevpelv', 'Elevação pélvica', 'Pernas', 'Glúteos', 'Posterior'],
    ['abdutora', 'Cadeira abdutora', 'Pernas', 'Glúteos', ''],
    ['adutora', 'Cadeira adutora', 'Pernas', 'Adutores', ''],
    ['pantpe', 'Panturrilha em pé', 'Pernas', 'Panturrilha', ''],
    ['pantsent', 'Panturrilha sentado', 'Pernas', 'Panturrilha', ''],
    ['abdominal', 'Abdominal na polia', 'Tronco', 'Abdômen', ''],
    ['elevperna', 'Elevação de pernas', 'Tronco', 'Abdômen', ''],
    ['hiper', 'Hiperextensão lombar', 'Tronco', 'Lombar', 'Glúteos,Posterior'],
  ].map(([id, nome, grupo, d, i, porcao = '']) => { const w = {}; d.split(',').filter(Boolean).forEach(m => w[m] = 1); i.split(',').filter(Boolean).forEach(m => w[m] = .5); return { id, nome, grupo, w, porcao }; });
  const PORID = Object.fromEntries(EX.map(e => [e.id, e]));
  // Outros nomes que as pessoas digitam para o mesmo exercício
  const APELIDOS = {
    supino: 'supino declinado', supinomaq: 'supino maquina|chest press', paralela: 'paralelas|mergulho', flexao: 'flexao|flexoes',
    crucifixo: 'voador|peck deck|crucifixo maquina|crucifixo halteres|crucifixo halter|crucifixo banco', crucbaixa: 'crossover baixo|crossover baixa|crossover polia baixa|cross over polia baixa', cross: 'crossover medio|crossover media|crossover polia media|cross over polia media', crucalta: 'crossover alto|crossover alta|crossover polia alta|cross over polia alta', barrafixa: 'barra fixa', puxada: 'puxada|puxador|pulley frente|pulley costas|graviton',
    remada: 'remada cavalinho|remada barra', remadamaq: 'remada maquina|remada baixa|remada sentada|remada unilateral|serrote', pullover: 'pullover|pulldown',
    desenvolvimento: 'desenvolvimento|militar|arnold', crucinv: 'voador inverso|crucifixo inverso maquina|crucifixo invertido|peck deck inverso', facepull: 'facepull',
    rosca: 'rosca scott|rosca alternada|rosca concentrada|rosca cabo|rosca polia|biceps', martelo: 'martelo', corda: 'triceps pulley|triceps corda|triceps barra', frances: 'frances', testa: 'testa',
    agachamento: 'agachamento livre|agachamento smith', hack: 'agachamento hack|hack', leg: 'leg|leg 45', extensora: 'extensora', bulgaro: 'bulgaro|agachamento bulgaro|avanco|afundo|passada',
    terra: 'terra', stiff: 'stiff|terra romeno|levantamento terra romeno', flexora: 'flexora|mesa flexora|cadeira flexora', elevpelv: 'elevacao pelvica|hip thrust|pelvica', abdutora: 'abdutora', adutora: 'adutora',
    abdominal: 'abdominal|supra|crunch', elevperna: 'elevacao pernas|infra', hiper: 'hiperextensao|lombar',
  };
  const LIGA = new Set(['de', 'da', 'do', 'na', 'no', 'com', 'em', 'ou', 'a', 'o', 'e', 'para']);
  const limpa = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ');
  const palavras = t => limpa(t).split(/\s+/).filter(p => p && !LIGA.has(p));
  const CHAVES = EX.flatMap(e => [e.nome, ...(APELIDOS[e.id] || '').split('|').filter(Boolean)].map(n => ({ e, p: palavras(n) })));
  // Exercício conhecido cujo nome inteiro cabe no texto digitado; ganha o nome mais específico
  function acha(texto) {
    const t = new Set(palavras(texto)); let m = null, n = 0;
    for (const c of CHAVES) { const k = c.p.join('').length; if (k > n && c.p.every(p => t.has(p))) { m = c.e; n = k; } }
    return m;
  }
  // Sugestões enquanto digita
  function busca(texto, max = 6) {
    const t = palavras(texto); if (!t.length) return [];
    return [...new Set(CHAVES.filter(c => t.every(q => c.p.some(p => p.startsWith(q)))).map(c => c.e))].slice(0, max);
  }
  const pesos = e => e.w || (PORID[e.id] || { w: {} }).w;
  const num = v => Math.max(0, Number(String(v ?? '').replace(',', '.')) || 0);
  // Técnicas: séries extras somadas à série base. Convenção prática, sem estudo que feche os valores.
  // q = quantidade que a pessoa informa (drops ou mini-séries)
  const TEC = {
    drop: { nome: 'Drop set', q: 'Drops por série', padrao: 1, extra: q => .5 * Math.min(2, Math.floor(q)) },
    rest: { nome: 'Rest-pause', extra: () => .5 },
    myo: { nome: 'Myo-reps', q: 'Mini-séries', padrao: 3, extra: q => .5 * Math.round(q / 2.5) }, // 0,5 a cada 2 ou 3
    biset: { nome: 'Bi-set, mesmo músculo', extra: () => 0 },
    superset: { nome: 'Super-set, músculos opostos', extra: () => 0 },
    forcada: { nome: 'Forçadas ou negativas', extra: () => 0 },
  };
  const extra = e => TEC[e.tec] ? TEC[e.tec].extra(num(e.q ?? TEC[e.tec].padrao)) : 0;
  const validas = (e, somaTec = true) => { const s = num(e.s); return s + (somaTec ? Math.min(s, num(e.nt ?? 1)) * extra(e) : 0); };

  function semana({ treinos, freq, somaTec = true }) {
    const vezes = treinos.length ? num(freq) / treinos.length : 0;
    const m = Object.fromEntries(MUSCULOS.map(k => [k, { direto: 0, indireto: 0, total: 0, kg: 0, vezes: 0, sessao: 0, porcao: { superior: 0, inferior: 0 }, de: [] }]));
    let series = 0, kg = 0;
    treinos.forEach(t => {
      const ses = {};
      t.ex.forEach(e => {
        const v = validas(e, somaTec), k = num(e.s) * num(e.r) * num(e.kg);
        series += v * vezes; kg += k * vezes;
        for (const [q, w] of Object.entries(pesos(e))) {
          if (!w || !v || !m[q]) continue;
          m[q][w === 1 ? 'direto' : 'indireto'] += v * w * vezes; m[q].total += v * w * vezes; m[q].kg += k * w * vezes;
          if (q === 'Peito') { const po = PORID[e.id]?.porcao; for (const k2 of ['superior', 'inferior']) if (!po || po === k2) m[q].porcao[k2] += v * w * vezes; }
          ses[q] = (ses[q] || 0) + v * w; m[q].de.push({ e, treino: t.nome, w, v: v * w * vezes, kg: k * w * vezes });
        }
      });
      for (const q in ses) { m[q].vezes += vezes; m[q].sessao = Math.max(m[q].sessao, ses[q]); }
    });
    return { m, series, kg, vezes };
  }
  const API = { MUSCULOS, APOIO, FAIXA, SESSAO, EX, PORID, TEC, extra, acha, busca, pesos, validas, semana, num };
  if (typeof module !== 'undefined') module.exports = API; else raiz.Volume = API;
})(this);
