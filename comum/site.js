'use strict';

/* ==========================================================
   site.js — página de um veículo: rotas, busca e números da página inicial
   Precisa de: base.js, os dados do veículo, fusiveis.js e nav.js
   ========================================================== */
const home = $('#home-box');
const card = $('#page-card');

/* ---------- 1. PÁGINAS: #<versao>/<caixa>[/<fusivel>] e #ajuda/<item> ----------
   O fusível pode ser número (15), relé (r1) ou número com letra quando a posição se repete (16b). */
function abrirPagina() {
  const path = decodeURIComponent(location.hash.slice(1)).replace(/^\/+/, '').toLowerCase();
  $$('.mega-link-item.active').forEach(a => a.classList.remove('active'));
  $$('.nav-btn.atual').forEach(b => b.classList.remove('atual'));

  const m = path.match(/^([a-z0-9-]+)\/([a-z0-9-]+)(?:\/([a-z0-9]+))?$/);   // sem rota válida = Home
  if (!m) { card.hidden = true; home.hidden = false; return; }
  const [, grupo, item, fusivel] = m;

  const pagina = grupo === 'ajuda' ? FZ.ajuda(item) : FZ.caixa(grupo, item, fusivel);
  if (!pagina) {
    home.hidden = true; card.hidden = false;
    card.innerHTML = '<h1>Página não encontrada</h1><p><a href="#">Voltar ao início</a></p>';
    return;
  }

  $$(`a[href="#${grupo}/${item}"]`).filter(a => a.classList.contains('mega-link-item')).forEach(a => {
    a.classList.add('active');
    $('.nav-btn', a.closest('.nav-item')).classList.add('atual');
  });

  home.hidden = true; card.hidden = false;
  card.innerHTML = `<div class="page-crumb"><a href="#">Início</a> › ${esc(pagina.menu)}</div><h1>${esc(pagina.titulo)}</h1>${pagina.html}`;
  FZ.ativar(card);
  scrollTo({ top: 0 });
}
addEventListener('hashchange', abrirPagina);

/* ---------- 2. BUSCA DA PÁGINA INICIAL ----------
   Procura nos títulos do menu e em todos os fusíveis (posição, sigla, texto e amperagem). */
const busca = $('#home-search');
const resultados = $('#home-results');
if (busca) {
  const titulos = $$('.mega-link-item').map(a => ({
    nome: a.textContent.trim(),
    href: a.getAttribute('href'),
    menu: $('.nav-btn span', a.closest('.nav-item')).textContent.trim(),
    q: norm(a.textContent)
  }));
  const fusiveis = FZ.indice();

  busca.addEventListener('input', () => {
    const q = norm(busca.value.trim());
    if (!q) { resultados.hidden = true; return; }
    const achou = [...titulos.filter(i => i.q.includes(q)), ...fusiveis.filter(i => i.q.includes(q))].slice(0, 10);
    resultados.innerHTML = achou.length
      ? achou.map(i => `<a href="${i.href}">${esc(i.nome)}<small>${esc(i.menu)}</small></a>`).join('')
      : '<p>Nada encontrado.</p>';
    resultados.hidden = false;
  });
  resultados.addEventListener('click', () => { resultados.hidden = true; busca.value = ''; });
  document.addEventListener('click', e => { if (!e.target.closest('.home-search')) resultados.hidden = true; });
}

/* números da página inicial */
const tot = FZ.totais();
$('#st-versoes').textContent = tot.versoes;
$('#st-caixas').textContent = tot.caixas;
$('#st-fusiveis').textContent = tot.fusiveis;

abrirPagina();   // abre direto a página do endereço (ex.: #hilux-2013/motor/15)
