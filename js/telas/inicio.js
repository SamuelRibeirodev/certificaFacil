// Tela inicial: saudação, resumo do dia, cartão de digitalizar e atalhos.
import { store } from '../estado.js';
import { esc, DIAS, MESES, iniciais, saudacao } from '../util/formatar.js';
import { ICONES } from '../util/icones.js';
import { cartaoHistorico } from './componentes.js';

// Folha dentro dos cantos de scanner (símbolo do app).
const FOLHA = `
  <svg class="folha" viewBox="0 0 200 200" aria-hidden="true">
    <g fill="none" stroke="#f2b705" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M20 56V20h36M144 20h36v36M180 144v36h-36M56 180H20v-36"/>
    </g>
    <rect x="58" y="44" width="84" height="112" rx="6" fill="#fffdf7"/>
    <g stroke="#0e4f4a" stroke-width="7" stroke-linecap="round"><path d="M74 70h52M74 90h52M74 110h32"/></g>
    <circle cx="134" cy="140" r="20" fill="#f2b705"/>
    <path d="M125 140l6 6 12-13" fill="none" stroke="#0e4f4a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

const contar = filtro => store.hist.filter(h => filtro(new Date(h.ts || 0))).length;
const hojeTotal = () => { const d = new Date(); return contar(t => t.toDateString() === d.toDateString()); };
const mesTotal = () => { const d = new Date(); return contar(t => t.getMonth() === d.getMonth() && t.getFullYear() === d.getFullYear()); };

const atalho = ({ acao, chip, icone, titulo, texto }) => `
  <button type="button" class="atalho" data-act="${acao}">
    <span class="chip ${chip}">${icone}</span>
    <b>${titulo}</b>
    <span>${texto}</span>
  </button>`;

function destaque(pronto) {
  const d = pronto
    ? { acao: 'digitalizar', titulo: 'Digitalizar mandado', texto: 'Fotografe o mandado e o app preenche os dados para você.', chamada: 'Abrir câmera', icone: ICONES.camera }
    : { acao: 'perfil', titulo: 'Comece por aqui', texto: 'Informe seu nome e a cidade da comarca. Eles vão na assinatura das certidões.', chamada: 'Informar meus dados', icone: ICONES.pessoa };
  return `
  <button type="button" class="destaque" data-act="${d.acao}">
    <div>
      <h2>${d.titulo}</h2>
      <p>${d.texto}</p>
      <span class="chamada">${d.icone}${d.chamada}</span>
    </div>
    ${FOLHA}
  </button>`;
}

export function telaInicio() {
  const d = new Date(), { oficial, cidade } = store.cfg, pronto = oficial && cidade;
  const atalhos = [
    { acao: pronto ? 'manual' : 'perfil', chip: 'manual', icone: ICONES.documento, titulo: 'Sem foto', texto: 'Digitar os dados' },
    { acao: 'historico', chip: 'historico', icone: ICONES.historico, titulo: 'Histórico', texto: 'Certidões feitas' },
    { acao: 'melhorias', chip: 'melhorias', icone: ICONES.ideia, titulo: 'Melhorias', texto: 'Mande sua ideia' },
    { acao: 'perfil', chip: 'perfil', icone: ICONES.pessoa, titulo: 'Meus dados', texto: 'Nome e cidade' }
  ];

  return `
  <div class="inicio">
    <header class="saudacao">
      <div>
        <small>${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}${cidade ? ' · ' + esc(cidade) : ''}</small>
        <h1>${saudacao()}${oficial ? ', ' + esc(oficial.split(' ')[0]) : ''}</h1>
      </div>
      <div class="av" aria-hidden="true">${esc(iniciais(oficial))}</div>
    </header>

    <div class="resumo">
      <span>Hoje <b>${hojeTotal()}</b></span>
      <span>Este mês <b>${mesTotal()}</b></span>
      <span>Salvas <b>${store.hist.length}</b></span>
    </div>

    ${destaque(pronto)}

    <h3 class="secao">Atalhos</h3>
    <div class="atalhos">${atalhos.map(atalho).join('')}</div>

    ${store.hist.length ? `
      <h3 class="secao">Últimas certidões</h3>
      <div class="grid-hist">${store.hist.slice(0, 3).map(cartaoHistorico).join('')}</div>` : ''}
  </div>`;
}
