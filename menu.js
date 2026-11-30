'use strict';

/* ==========================================================
   GUIA DE FUSÍVEIS HILUX — menu.js
   1 Utilidades · 2 Menu · 3 Rolagem · 4 Tema claro/escuro
   5 Páginas (fusiveis.js) · 6 Busca da home
   ========================================================== */

/* ---------- 1. UTILIDADES ---------- */
const $  = (sel, raiz = document) => raiz.querySelector(sel);
const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const esc  = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const header     = $('.site-header');
const nav        = $('#main-nav');
const toggle     = $('#mobile-toggle-btn');
const toggleIcon = $('i', toggle);
const toggleTexto = $('.toggle-label', toggle);
const navItems   = $$('.nav-item');
const btnTop     = $('#btn-top');
const home       = $('#home-box');
const card       = $('#page-card');
const celular    = matchMedia('(max-width: 960px)');

/* ---------- 2. MENU ---------- */
function abrirMenu(aberto) {
  nav.classList.toggle('active', aberto);
  document.body.style.overflow = aberto ? 'hidden' : '';   // trava a rolagem do fundo
  toggle.setAttribute('aria-expanded', aberto);
  toggleIcon.classList.toggle('fa-bars', !aberto);
  toggleIcon.classList.toggle('fa-xmark', aberto);
  toggleTexto.textContent = aberto ? 'Fechar Menu' : 'Menu';
  if (!aberto) marcarItem(null);
}

// sanfona: só um item aberto por vez (celular)
function marcarItem(aberto) {
  navItems.forEach(item => {
    const ativo = item === aberto;
    item.classList.toggle('active', ativo);
    $('.nav-btn', item).setAttribute('aria-expanded', ativo);
  });
}

toggle.addEventListener('click', () => abrirMenu(!nav.classList.contains('active')));
celular.addEventListener('change', e => { if (!e.matches) abrirMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('active')) abrirMenu(false); });

nav.addEventListener('click', e => {
  const btn = e.target.closest('.nav-btn');
  if (btn) {
    if (!celular.matches) return;                     // no computador o menu abre ao passar o mouse
    const item = btn.closest('.nav-item');
    const abrir = !item.classList.contains('active');
    marcarItem(abrir ? item : null);
    if (abrir) item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    return;
  }
  const link = e.target.closest('.mega-menu a');
  if (!link) return;
  if (celular.matches) {
    abrirMenu(false);                                 // celular: fecha o painel
  } else {                                            // computador: fecha o suspenso até o mouse sair
    const item = link.closest('.nav-item');
    item.classList.add('closed');
    item.addEventListener('mouseleave', () => item.classList.remove('closed'), { once: true });
  }
});

/* ---------- 3. ROLAGEM ---------- */
let rolando = false;
function aoRolar() {
  rolando = false;
  header.classList.toggle('scrolled', scrollY > 20);
  btnTop.classList.toggle('visible', scrollY > 150);
}
addEventListener('scroll', () => {
  if (!rolando) { rolando = true; requestAnimationFrame(aoRolar); }
}, { passive: true });
aoRolar();
btnTop.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

/* ---------- 4. TEMA CLARO / ESCURO ----------
   O tema escolhido fica salvo no navegador; sem escolha, segue o do aparelho.
   O atributo data-theme é posto cedo, por um pequeno script no <head> do index.html. */
const btnTema = $('#theme-btn');
const raiz = document.documentElement;
const escuroSistema = matchMedia('(prefers-color-scheme: dark)');
const temaSalvo = () => { try { return localStorage.getItem('tema'); } catch { return null; } };

function aplicarTema(tema, salvar) {
  const escuro = tema === 'dark';
  raiz.dataset.theme = tema;
  btnTema.innerHTML = `<i class="fa-solid ${escuro ? 'fa-sun' : 'fa-moon'}"></i><span class="theme-label">${escuro ? 'Modo claro' : 'Modo escuro'}</span>`;
  btnTema.setAttribute('aria-label', escuro ? 'Mudar para o tema claro' : 'Mudar para o tema escuro');
  $('meta[name="theme-color"]')?.setAttribute('content', escuro ? '#1b1a44' : '#4338ca');
  if (salvar) { try { localStorage.setItem('tema', tema); } catch { /* navegação privada */ } }
}
btnTema.addEventListener('click', () => aplicarTema(raiz.dataset.theme === 'dark' ? 'light' : 'dark', true));
escuroSistema.addEventListener('change', e => { if (!temaSalvo()) aplicarTema(e.matches ? 'dark' : 'light'); });
aplicarTema(temaSalvo() || (escuroSistema.matches ? 'dark' : 'light'));

/* ---------- 5. PÁGINAS: #<versao>/<caixa>[/<fusivel>] e #ajuda/<item> ----------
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

/* ---------- 6. BUSCA DA PÁGINA INICIAL ----------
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
