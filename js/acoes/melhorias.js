// Ações da aba de melhorias.
import { S, store, salvar, novaSugestao } from '../estado.js';
import { dataCurta } from '../util/formatar.js';
import { render } from '../navegacao.js';

export function marcarSugestao(campo, valor) {
  S.sugestao[campo] = valor;
  render();
}

export function guardarSugestao() {
  const s = S.sugestao;
  if (!s.tipo || !s.texto.trim()) { S.erro = 'Escolha o tipo e escreva sua sugestão.'; render(); return; }
  store.fb.unshift({ ...s, quando: dataCurta() });
  salvar();
  S.sugestao = novaSugestao();
  S.erro = '';
  render();
}
