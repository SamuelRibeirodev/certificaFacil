// Aba de melhorias: a pessoa guarda sugestões e envia pelo WhatsApp.
import { S, store } from '../estado.js';
import { esc } from '../util/formatar.js';

const PARTES = ['Digitalizar mandado', 'Perguntas da certidão', 'Texto da certidão', 'Histórico', 'Outra coisa'];
const TIPOS = { ideia: 'Ideia', problema: 'Problema', elogio: 'Elogio' };
const COR_TIPO = { ideia: 'azul', problema: 'neg', elogio: 'pos' };

export function textoSugestoes() {
  const itens = store.fb.map((x, i) =>
    `${i + 1}. [${TIPOS[x.tipo]}]${x.parte ? ' ' + x.parte : ''}${x.nota ? ` · nota ${x.nota}/5` : ''} (${x.quando})\n${x.texto}`);
  return 'Sugestões para o Certidão Fácil\n\n' + itens.join('\n\n');
}

const linkWhatsApp = () => 'https://wa.me/?text=' + encodeURIComponent(textoSugestoes());

const botaoTipo = (valor, texto) =>
  `<button type="button" class="btn${S.sugestao.tipo === valor ? ' sel' : ''}" data-sug="tipo" data-v="${valor}">${texto}</button>`;

const cartaoSugestao = (x, i) => `
  <div class="card">
    <span class="tag" style="background:var(--${COR_TIPO[x.tipo]})">${TIPOS[x.tipo]}</span>
    <span class="note">${esc(x.quando)}${x.parte ? ' · ' + esc(x.parte) : ''}${x.nota ? ' · nota ' + x.nota : ''}</span>
    <p>${esc(x.texto)}</p>
    <button class="btn small" type="button" data-act="apagar-sugestao" data-i="${i}">Apagar</button>
  </div>`;

export function telaMelhorias() {
  const s = S.sugestao;
  const lista = store.fb.length
    ? store.fb.map(cartaoSugestao).join('') + `
      <div class="stack">
        <a class="btn pos" href="${linkWhatsApp()}" target="_blank" rel="noopener">Enviar pelo WhatsApp</a>
        <button class="btn small" type="button" data-act="copiar-sugestoes">Copiar todas</button>
      </div>
      <textarea id="txt" readonly hidden>${esc(textoSugestoes())}</textarea>`
    : '<div class="vazio card">Nenhuma sugestão ainda.</div>';

  return `
  <div class="wrap"><div class="cols">
    <div>
      <h2>Melhorias</h2>
      <p>Achou um problema ou teve uma ideia? Conte aqui. Cada sugestão ajuda a deixar o app melhor para todos os oficiais.</p>

      <label>O que você quer mandar?</label>
      <div class="chips">${Object.entries(TIPOS).map(([v, t]) => botaoTipo(v, t)).join('')}</div>

      <label for="sug-parte">Em qual parte do app?</label>
      <select id="sug-parte" data-sugf="parte">
        <option value="">Escolha</option>
        ${PARTES.map(p => `<option value="${p}"${s.parte === p ? ' selected' : ''}>${p}</option>`).join('')}
      </select>

      <label>Que nota você dá para o app?</label>
      <div class="estrelas">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="${s.nota === n ? 'on' : ''}" data-nota="${n}" aria-label="Nota ${n}">${n}</button>`).join('')}</div>

      <label for="sug-texto">Escreva aqui</label>
      <textarea id="sug-texto" class="curto" data-sugf="texto" placeholder="Ex.: queria um modelo para penhora">${esc(s.texto)}</textarea>

      <div class="stack"><button class="btn pri" type="button" data-act="guardar-sugestao">Guardar sugestão</button></div>
    </div>
    <div>
      <h3>Suas sugestões</h3>
      ${lista}
      <p class="note">As sugestões ficam neste aparelho até você enviar. O WhatsApp abre para você escolher para quem mandar.</p>
    </div>
  </div></div>`;
}
