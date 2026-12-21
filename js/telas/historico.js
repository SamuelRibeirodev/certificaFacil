// Histórico de certidões salvas e leitura de uma delas.
import { S, store } from '../estado.js';
import { esc } from '../util/formatar.js';
import { cartaoHistorico } from './componentes.js';

export const telaHistorico = () => `
  <div class="wrap">
    <h2>Histórico</h2>
    <p class="note">As certidões ficam guardadas só neste aparelho.</p>
    ${store.hist.length
      ? `<div class="grid-hist">${store.hist.map(cartaoHistorico).join('')}</div>`
      : '<div class="vazio card">Nenhuma certidão ainda.<br>Elas aparecem aqui depois que você salvar.</div>'}
  </div>`;

export function telaVer() {
  const h = store.hist[S.ver];
  return `
  <div class="wrap flow">
    <h2>${esc(h.nome)}</h2>
    <textarea id="txt" readonly>${esc(h.texto)}</textarea>
    <div class="stack">
      <button class="btn pri" type="button" data-act="copiar">Copiar texto</button>
      <button class="btn small" type="button" data-act="historico">Voltar ao histórico</button>
    </div>
  </div>`;
}
