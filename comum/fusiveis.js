'use strict';

/* ==========================================================
   fusiveis.js — monta as páginas das caixas de fusíveis
   Usa os dados de dados-hilux-2013.js (VERSOES, GLOS, CORES).
   1 Utilidades · 2 Tabela · 3 Caixinha · 4 Páginas · 5 Busca · 6 Cliques
   ========================================================== */
const FZ = (() => {
  const $ = (sel, raiz = document) => raiz.querySelector(sel);

  /* ---------- 1. UTILIDADES ---------- */
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const esc  = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rotulo = t => !t ? 'Fusível' : t === 'MUSB' ? 'Bloco MUSB' : t === 'Relé' ? 'Relé' : 'Fusível ' + t;
  const vago = it => /^vago$/i.test(it[3].trim());   // posição sem uso: fica na tabela, mas fora da busca e das contagens
  // chave de escolha: 5º item do fusível (posições repetidas) ou a própria posição; sempre em minúsculas
  const chave = it => String(it[4] ?? it[0]).toLowerCase();

  // acha as siglas (maiores primeiro) dentro das descrições e mostra o significado ao lado
  const CODES = Object.keys(GLOS).sort((a, b) => b.length - a.length);
  const RE = new RegExp('(?<![A-Za-z0-9/&.-])(' + CODES.map(s => s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&')).join('|') + ')(?![A-Za-z0-9/&.-])', 'g');

  function amp(a) {
    if (a === null) return '';
    const [bg, fg] = CORES[a] || ['#ccc', '#000'];
    return `<span class="fz-amp" style="background:${bg};color:${fg}">${a}A</span>`;
  }
  function descHtml(txt) {
    let out = '', last = 0, m;
    RE.lastIndex = 0;
    while ((m = RE.exec(txt))) {
      out += esc(txt.slice(last, m.index));
      out += `<span class="fz-ref"><b>${esc(m[1])}</b> <i>${esc(GLOS[m[1]])}</i></span>`;
      last = m.index + m[1].length;
    }
    return out + esc(txt.slice(last));
  }
  // "(HORN) Buzina" → sigla "HORN", texto "Buzina", significado da sigla
  function partes(it) {
    const m = it[3].match(/^\(([^)]+)\)\s*(.*)$/), nome = m ? m[1] : '', resto = m ? m[2] : it[3];
    const sig = GLOS[nome] && norm(resto) !== norm(GLOS[nome]) ? GLOS[nome] : '';
    return { nome, resto, sig };
  }
  function achar(verId, slug) {
    const ver = VERSOES.find(v => v.id === verId);
    const ci = ver ? ver.caixas.findIndex(c => c.slug === slug) : -1;
    return ci < 0 ? null : { ver, cx: ver.caixas[ci], ci };
  }

  /* ---------- 2. TABELA ---------- */
  function linha(it, marcada) {
    const [n, tipo, a] = it, { nome, resto, sig } = partes(it);
    return `<div class="fz-row${marcada ? ' on' : ''}" data-n="${chave(it)}"><div class="fz-tp"><span>${rotulo(tipo)}</span>${amp(a)}</div><div class="fz-n">${n}</div>` +
      `<div class="fz-d">${nome ? `<b>${esc(nome)}</b>${sig ? ` <span class="fz-sg">· ${esc(sig)}</span>` : ''}<br>` : ''}${descHtml(resto)}</div></div>`;
  }

  /* ---------- 3. CAIXINHA SOBRE O DESENHO ---------- */
  function popupHtml(it) {
    const [n, tipo, a] = it, { nome, resto, sig } = partes(it);
    return `<div class="fz-pop" role="dialog" aria-label="Fusível ${n}"><button class="x" type="button" data-x aria-label="Fechar">×</button>` +
      `<div class="top"><span class="num">${n}</span><span class="tp2">${rotulo(tipo)}</span>${amp(a)}</div>` +
      (nome ? `<div class="nm"><b>${esc(nome)}</b>${sig ? ' · ' + esc(sig) : ''}</div>` : '') +
      `<div class="ds">${descHtml(resto)}</div></div>` +
      `<svg class="fz-lig" aria-hidden="true"><line class="l1" stroke="#fff" stroke-width="7" stroke-linecap="round"/><line class="l2" stroke="#16202a" stroke-width="3" stroke-linecap="round"/><circle class="l3" r="5" fill="#16202a" stroke="#fff" stroke-width="2.5"/></svg>`;
  }

  // põe a caixinha num canto livre (nunca em cima do fusível escolhido) e liga os dois com uma linha;
  // se o desenho for pequeno demais, a caixinha vai numa faixa logo abaixo dele
  function posicionar(raiz) {
    const pop = $('.fz-pop', raiz); if (!pop) return;
    const w = pop.parentElement, img = $('.fz-dgi', w), alvo = $('.fz-hs.alvo', w), svg = $('.fz-lig', w);
    if (!alvo || !svg) return;
    w.style.paddingBottom = '0';
    const wr = w.getBoundingClientRect(), ar = alvo.getBoundingClientRect();
    const W = w.clientWidth, H = img.clientHeight, pw = pop.offsetWidth, ph = pop.offsetHeight, m = 8, pad = 10;
    const t = { x: ar.left - wr.left - pad, y: ar.top - wr.top - pad, w: ar.width + 2 * pad, h: ar.height + 2 * pad };
    const tcx = t.x + t.w / 2, tcy = t.y + t.h / 2;
    const cruza = (x, y) => x < t.x + t.w && x + pw > t.x && y < t.y + t.h && y + ph > t.y;
    const fim = (v, max) => Math.min(Math.max(v, m), Math.max(m, max));
    // candidatos: cantos e posições ao lado do fusível; vale o livre que fica mais perto dele
    const xs = [m, W - pw - m, fim(tcx - pw / 2, W - pw - m)];
    const ys = [m, H - ph - m, fim(tcy - ph / 2, H - ph - m)];
    const dist = (x, y) => Math.hypot(Math.min(Math.max(tcx, x), x + pw) - tcx, Math.min(Math.max(tcy, y), y + ph) - tcy);
    // quanto menos fusíveis a caixinha cobrir, melhor; entre empates, o mais perto do escolhido
    const outros = [...w.querySelectorAll('.fz-hs')].filter(b => b !== alvo).map(b => {
      const r = b.getBoundingClientRect();
      return { x: r.left - wr.left, y: r.top - wr.top, w: r.width, h: r.height };
    });
    const cobre = (x, y) => outros.filter(o => x < o.x + o.w && x + pw > o.x && y < o.y + o.h && y + ph > o.y).length;
    let pos = null, melhor = Infinity;
    if (ph + 2 * m <= H) for (const x of xs) for (const y of ys) {
      if (cruza(x, y)) continue;
      const custo = cobre(x, y) * 80 + dist(x, y);
      if (custo < melhor) { melhor = custo; pos = { x, y }; }
    }
    if (!pos) {
      w.style.paddingBottom = (ph + 2 * m) + 'px';
      pos = { x: Math.min(Math.max(tcx - pw / 2, m), W - pw - m), y: H + m };
    }
    pop.style.left = pos.x + 'px'; pop.style.top = pos.y + 'px';
    const sx = Math.min(Math.max(tcx, pos.x), pos.x + pw), sy = Math.min(Math.max(tcy, pos.y), pos.y + ph);
    svg.setAttribute('viewBox', `0 0 ${W} ${w.clientHeight}`);
    for (const k of ['l1', 'l2']) {
      const l = $('.' + k, svg);
      l.setAttribute('x1', sx); l.setAttribute('y1', sy); l.setAttribute('x2', tcx); l.setAttribute('y2', tcy);
    }
    const dot = $('.l3', svg); dot.setAttribute('cx', tcx); dot.setAttribute('cy', tcy);
  }

  /* ---------- 4. PÁGINAS ---------- */
  function desenhar(fz) {
    const { ver, cx } = achar(fz.dataset.ver, fz.dataset.slug);
    const sel = fz.dataset.sel || '';
    const ativo = sel ? cx.itens.find(it => chave(it) === sel) : null;
    const tabs = ver.caixas.map(x => `<a class="fz-tab${x === cx ? ' on' : ''}" href="#${ver.id}/${x.slug}">${esc(x.nome)}</a>`).join('');
    const hs = (cx.hs || []).map(h => `<button type="button" class="fz-hs${ativo && chave(ativo) === String(h[0]).toLowerCase() ? ' alvo' : ''}" data-n="${h[0]}" aria-label="Fusível ${h[0]}" aria-pressed="${!!ativo && chave(ativo) === String(h[0]).toLowerCase()}" style="left:${h[1]}%;top:${h[2]}%;width:${h[3]}%;height:${h[4]}%"></button>`).join('');
    const dim = cx.dim ? ` width="${cx.dim[0]}" height="${cx.dim[1]}"` : '';
    const fig = cx.img
      ? `<div class="fz-fig"><div class="fz-dgi"><img class="fz-img" src="${cx.img}"${dim} alt="Diagrama da caixa: ${esc(cx.nome)}">${hs}</div>${ativo ? popupHtml(ativo) : ''}</div>`
      : '';
    const dica = cx.img
      ? 'Toque num fusível do desenho, ou numa linha da tabela, para ver o que ele alimenta.'
      : 'O desenho desta caixa ainda não foi adicionado. Toque numa linha da tabela para destacá-la.';
    fz.innerHTML =
      `<nav class="fz-tabs" aria-label="Caixas de fusíveis">${tabs}</nav>` +
      `<p class="fz-hint">${dica}</p>` +
      (cx.nota ? `<div class="dica"><strong>Observação</strong><p>${esc(cx.nota)}</p></div>` : '') +
      `<div class="fz-box">${fig}<div class="fz-row fz-head"><div>Tipo</div><div>#</div><div>Descrição</div></div>${cx.itens.map(it => linha(it, ativo && chave(it) === chave(ativo))).join('')}</div>` +
      (ver.fonte ? `<p class="fz-fonte">Fonte: ${esc(ver.fonte)}</p>` : '');
    posicionar(fz);
  }

  // chamada pelo menu.js: devolve { menu, titulo, html } ou null
  function caixa(verId, slug, n) {
    const r = achar(verId, slug); if (!r) return null;
    return { menu: r.ver.nome, titulo: r.cx.nome, html: `<div class="fz" data-ver="${verId}" data-slug="${slug}" data-sel="${n || ''}"></div>` };
  }
  function ajuda(item) {
    if (item === 'cores') {
      const mini = [[3, 'Violeta'], [4, 'Rosa'], [5, 'Bronze'], [7.5, 'Marrom'], [10, 'Vermelho'], [15, 'Azul'], [20, 'Amarelo'], [25, 'Incolor ou branco'], [30, 'Verde'], [40, 'Laranja']];
      return { menu: 'Ajuda', titulo: 'Cores dos fusíveis', html:
        `<p>Os fusíveis de lâmina seguem um padrão de cores por amperagem. Use a cor só como apoio: confira sempre o número gravado no fusível.</p>` +
        `<div class="fz-cores">${mini.map(([a, c]) => `<div class="fz-cor">${amp(a)}<span>${c}</span></div>`).join('')}</div>` +
        `<p>Nos blocos de alta corrente (50A, 80A e 100A) a cor pode variar conforme o fabricante. Nas tabelas, essas cores são só uma indicação visual.</p>` +
        `<p>O tipo (MINI, MUSB, FMX/JCase, FLM) vem de uma referência externa (Opinautos). O manual da Toyota informa apenas a posição, a amperagem e o circuito de cada fusível.</p>` +
        `<p>Troque sempre por um fusível da mesma amperagem. Se um fusível queima de novo, procure a causa em vez de trocar por um maior.</p>` };
    }
    if (item === 'siglas') {
      return { menu: 'Ajuda', titulo: 'Significado das siglas', html:
        `<p>As siglas vêm do manual da Toyota. A tradução para o português foi feita a partir das siglas padrão da marca, então confirme no manual em caso de dúvida.</p>` +
        `<dl class="fz-glos">${Object.keys(GLOS).sort().map(k => `<dt>${esc(k)}</dt><dd>${esc(GLOS[k])}</dd>`).join('')}</dl>` };
    }
    return null;
  }
  function ativar(card) {
    const fz = $('.fz', card);
    if (fz) desenhar(fz);
  }

  /* ---------- 5. BUSCA (usada pela página inicial) ---------- */
  // portal = true: a página principal busca em todos os veículos e leva para a página de cada um
  function indice(portal) {
    const lista = [];
    VERSOES.forEach(ver => ver.caixas.forEach(cx => cx.itens.forEach(it => {
      if (vago(it)) return;
      const [n, , a] = it, { nome, resto, sig } = partes(it);
      lista.push({
        nome: `${n} · ${nome ? nome + ' — ' + (sig || resto) : resto}`,
        href: `${portal && ver.site ? ver.site + '/index.html' : ''}#${ver.id}/${cx.slug}/${chave(it)}`,
        menu: `${portal ? ver.nome + ' · ' : ''}${a === null ? rotulo(it[1]) : a + 'A'} · ${cx.nome}`,
        q: norm(`${n} ${nome} ${sig} ${it[3]} ${a}a ${a} a ${cx.nome}`)
      });
    })));
    return lista;
  }
  function totais() {
    let caixas = 0, fusiveis = 0;
    VERSOES.forEach(v => { caixas += v.caixas.length; v.caixas.forEach(c => { fusiveis += c.itens.filter(it => it[1] !== 'Relé' && !vago(it)).length; }); });
    return { veiculos: new Set(VERSOES.map(v => v.site || v.id)).size, versoes: VERSOES.length, caixas, fusiveis };
  }

  /* ---------- 6. CLIQUES ---------- */
  function escolher(fz, n) {
    fz.dataset.sel = n;
    desenhar(fz);
    history.replaceState(null, '', `#${fz.dataset.ver}/${fz.dataset.slug}${n ? '/' + n : ''}`);   // não dispara hashchange
  }
  document.addEventListener('click', e => {
    const fz = e.target.closest('.fz'); if (!fz) return;
    if (e.target.closest('[data-x], .fz-pop')) { escolher(fz, ''); return; }
    const h = e.target.closest('.fz-hs, .fz-row[data-n]'); if (!h) return;
    const n = h.dataset.n.toLowerCase(), daLinha = h.matches('.fz-row');
    escolher(fz, !daLinha && fz.dataset.sel === n ? '' : n);
    if (daLinha) $('.fz-fig', fz)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  document.addEventListener('keydown', e => {
    const fz = $('.fz');
    if (e.key === 'Escape' && fz && fz.dataset.sel) escolher(fz, '');
  });
  addEventListener('resize', () => { const fz = $('.fz'); if (fz) posicionar(fz); });
  document.fonts?.ready.then(() => { const fz = $('.fz'); if (fz) posicionar(fz); });

  return { caixa, ajuda, ativar, indice, totais };
})();
