'use strict';

/* ==========================================================
   portal.js — página principal: busca em todos os veículos e números gerais
   Precisa de: base.js, os dados de todos os veículos, fusiveis.js e nav.js
   Cada resultado leva para a página do veículo (ex.: hilux/#hilux-2013/motor/15).
   ========================================================== */
const busca = $('#home-search');
const resultados = $('#home-results');
if (busca) {
  const titulos = $$('.mega-link-item').map(a => ({
    nome: a.textContent.trim(),
    href: a.getAttribute('href'),
    menu: $('.nav-btn span', a.closest('.nav-item')).textContent.trim(),
    q: norm(a.textContent)
  }));
  const fusiveis = FZ.indice(true);

  busca.addEventListener('input', () => {
    const q = norm(busca.value.trim());
    if (!q) { resultados.hidden = true; return; }
    const achou = [...titulos.filter(i => i.q.includes(q)), ...fusiveis.filter(i => i.q.includes(q))].slice(0, 10);
    resultados.innerHTML = achou.length
      ? achou.map(i => `<a href="${i.href}">${esc(i.nome)}<small>${esc(i.menu)}</small></a>`).join('')
      : '<p>Nada encontrado.</p>';
    resultados.hidden = false;
  });
  document.addEventListener('click', e => { if (!e.target.closest('.home-search')) resultados.hidden = true; });
}

const tot = FZ.totais();
$('#st-veiculos').textContent = tot.veiculos;
$('#st-versoes').textContent = tot.versoes;
$('#st-fusiveis').textContent = tot.fusiveis;
