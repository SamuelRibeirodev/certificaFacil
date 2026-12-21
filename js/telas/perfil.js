// Nome e cidade do oficial (vão na assinatura).
import { store } from '../estado.js';
import { esc } from '../util/formatar.js';

export const telaPerfil = () => `
  <div class="wrap flow">
    <h2>Meus dados</h2>
    <p>Aparecem na assinatura de todas as certidões.</p>
    <label for="c-of">Seu nome completo</label>
    <input id="c-of" data-cfg="oficial" value="${esc(store.cfg.oficial)}" autocomplete="name">
    <label for="c-ci">Cidade da comarca</label>
    <input id="c-ci" data-cfg="cidade" value="${esc(store.cfg.cidade)}">
    <div class="stack"><button class="btn pri" type="button" data-act="salvar-perfil">Salvar</button></div>
  </div>`;
