// Ponto de entrada do app.
import { S, novaCertidao } from './estado.js';
import { TELAS } from './telas/index.js';
import { render } from './navegacao.js';
import { ligarEventos } from './eventos.js';

// Volta para onde a pessoa estava, se a página recarregou no meio de uma certidão.
function iniciar(rascunho = {}) {
  const podeVoltar = rascunho.tela && TELAS[rascunho.tela] && !['ver', 'digitalizar'].includes(rascunho.tela);
  if (podeVoltar) {
    S.tela = rascunho.tela;
    S.c = Object.assign(novaCertidao(), rascunho.c || {});
  }
  if (rascunho.sugestao) S.sugestao = rascunho.sugestao;
  render();
}

ligarEventos();

const hot = window.claude?.hot;
if (hot?.ready) hot.ready(iniciar);
else iniciar(hot?.data ?? {});

// Instala o app para abrir sem internet (só em https).
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
