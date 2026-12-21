// Desenha a tela atual e troca de tela.
import { S, midia, guardarRascunho } from './estado.js';
import { $, esc } from './util/formatar.js';
import { TELAS, ABA_DA_TELA } from './telas/index.js';
import { TELAS_DO_FLUXO, passosDa, validar } from './certidao/fluxo.js';
import { editor } from './scanner/digitalizador.js';

const TELAS_LARGAS = ['dados', 'conferir'];

export function render() {
  const tela = S.tela;
  const passos = passosDa(S.c);
  const indice = passos.indexOf(tela);
  const emFluxo = TELAS_DO_FLUXO.includes(tela);

  document.body.classList.toggle('fluxo', emFluxo || tela === 'digitalizar');
  document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', ABA_DA_TELA[tela] === b.dataset.tab));

  const erro = S.erro ? `<div class="err" role="alert">${esc(S.erro)}</div>` : '';
  const conteudo = TELAS[tela]();

  $('app').innerHTML = emFluxo
    ? `<div class="wrap"><div class="flow${TELAS_LARGAS.includes(tela) ? ' largo' : ''}">
        <div class="passo"><div class="prog"><i style="width:${(indice + 1) / passos.length * 100}%"></i></div><small>Passo ${indice + 1} de ${passos.length}</small></div>
        ${erro}${conteudo}
      </div></div>`
    : erro + conteudo;

  // Rodapé com Voltar e Continuar
  $('foot').hidden = !emFluxo;
  $('seguir').hidden = tela === 'conferir';
  $('seguir').textContent = tela === 'diligencia' ? 'Ver certidão' : 'Continuar';
  $('foot').querySelector('.in').classList.toggle('unico', tela === 'conferir');

  // O editor das pontas precisa do SVG já na página.
  if (tela === 'digitalizar' && S.fase === 'ajustar' && midia.fonte) editor($('editor'), midia.fonte, midia.cantos);

  guardarRascunho();
}

export function irPara(tela) {
  S.tela = tela;
  S.erro = '';
  render();
  scrollTo(0, 0);
}

// Avança (+1) ou volta (-1) no passo a passo da certidão.
export function mudarPasso(direcao) {
  const passos = passosDa(S.c);
  if (direcao > 0) {
    const erro = validar(S.tela, S.c);
    if (erro) { S.erro = erro; render(); scrollTo(0, 0); return; }
  }
  const proximo = passos.indexOf(S.tela) + direcao;
  if (proximo < 0) { irPara(midia.foto ? 'digitalizar' : 'inicio'); return; }
  irPara(passos[Math.min(proximo, passos.length - 1)]);
}

// Mostra um aviso rápido no próprio botão (ex.: "Copiado!").
export function avisarNoBotao(botao, texto) {
  const original = botao.textContent;
  botao.textContent = texto;
  setTimeout(() => { botao.textContent = original; }, 1800);
}
