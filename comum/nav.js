'use strict';

/* ==========================================================
   nav.js — comportamento comum a todas as páginas do guia de fusíveis
   1 Utilidades · 2 Menu do topo · 3 Rolagem · 4 Tema claro/escuro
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
