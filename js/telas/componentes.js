// Pedaços de HTML que se repetem nas telas.
import { S, lerCampo } from '../estado.js';
import { esc } from '../util/formatar.js';

// Botão de escolha (fica marcado quando é o valor atual).
export const opcao = (caminho, valor, texto) =>
  `<button type="button" class="btn${lerCampo(caminho) === valor ? ' sel' : ''}" data-set="${caminho}" data-v="${valor}">${texto}</button>`;

// Etiqueta verde "lido da foto".
export const etiquetaLido = caminho => S.c.lidos.includes(caminho) ? '<span class="badge">lido da foto</span>' : '';

// Campo de texto ligado à certidão.
export const campo = (caminho, rotulo, extra = '', tipo = 'text') => {
  const lido = S.c.lidos.includes(caminho) ? 'lido' : '';
  return `<label for="f-${caminho}">${rotulo}${etiquetaLido(caminho)}</label>` +
    `<input id="f-${caminho}" data-f="${caminho}" type="${tipo}" value="${esc(lerCampo(caminho))}" class="${lido}" ${extra}>`;
};

// Cartão de uma certidão salva.
export const cartaoHistorico = (h, i) => `
  <div class="card">
    <span class="tag" style="background:var(--${h.res})">${h.res === 'pos' ? 'Positiva' : 'Negativa'}</span><br>
    <b>${esc(h.nome)}</b><br>
    <span class="note">Mandado ${esc(h.mandado)} · ${esc(h.quando)}</span>
    <div class="two" style="margin-top:12px">
      <button class="btn small" type="button" data-act="ver" data-i="${i}">Ver texto</button>
      <button class="btn small" type="button" data-act="apagar" data-i="${i}">Apagar</button>
    </div>
  </div>`;

// Foto do mandado ao lado dos campos.
export const fotoMandado = foto => foto ? `<img class="thumb" src="${foto}" alt="Mandado digitalizado">` : '';
