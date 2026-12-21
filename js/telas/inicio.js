// Tela inicial com os blocos de cada função.
import { store } from '../estado.js';
import { esc, DIAS, MESES, iniciais, saudacao } from '../util/formatar.js';
import { ICONES } from '../util/icones.js';
import { cartaoHistorico } from './componentes.js';

const bloco = ({ classe, acao, icone, titulo, texto }) => `
  <button type="button" class="tile ${classe}" data-act="${acao}">
    <span class="seta">${ICONES.seta}</span>
    <span class="ic">${icone}</span>
    <span><b>${titulo}</b><span>${texto}</span></span>
  </button>`;

const certidoesDoMes = () => {
  const d = new Date();
  return store.hist.filter(h => {
    const t = new Date(h.ts || 0);
    return t.getMonth() === d.getMonth() && t.getFullYear() === d.getFullYear();
  }).length;
};

export function telaInicio() {
  const d = new Date(), { oficial, cidade } = store.cfg, pronto = oficial && cidade, total = certidoesDoMes();
  const primeiro = pronto
    ? { classe: 'grande azul', acao: 'digitalizar', icone: ICONES.digitalizar, titulo: 'Digitalizar mandado', texto: 'Foto do mandado. O app lê os dados.' }
    : { classe: 'grande azul', acao: 'perfil', icone: ICONES.pessoa, titulo: 'Comece por aqui', texto: 'Informe seu nome e sua cidade' };
  const blocos = [
    primeiro,
    { classe: 'verde', acao: pronto ? 'manual' : 'perfil', icone: ICONES.documento, titulo: 'Sem foto', texto: 'Digitar os dados' },
    { classe: 'laranja', acao: 'historico', icone: ICONES.historico, titulo: 'Histórico', texto: 'Certidões feitas' },
    { classe: 'petroleo', acao: 'melhorias', icone: ICONES.ideia, titulo: 'Melhorias', texto: 'Mande sua ideia' },
    { classe: 'ardosia', acao: 'perfil', icone: ICONES.pessoa, titulo: 'Meus dados', texto: 'Nome e cidade' }
  ];

  return `
  <section class="hero"><div class="in">
    <div class="top">
      <div class="av">${esc(iniciais(oficial))}</div>
      <div><b>${esc(oficial || 'Oficial de Justiça')}</b><small>Oficial de Justiça${cidade ? ' · ' + esc(cidade) : ''}</small></div>
    </div>
    <small class="data">${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}</small>
    <h1>Certidão Fácil</h1>
    <small>${saudacao()}${oficial ? ', ' + esc(oficial.split(' ')[0]) : ''}. O que vamos fazer agora?</small>
  </div></section>

  <div class="tiles">${blocos.map(bloco).join('')}</div>

  <div class="wrap">
    <div class="card">
      <div class="stat"><span>Certidões este mês</span><b>${total}</b></div>
      <div class="prog"><i style="width:${Math.min(100, total * 2)}%"></i></div>
    </div>
    ${store.hist.length ? `<h3 style="margin-top:24px">Últimas certidões</h3><div class="grid-hist">${store.hist.slice(0, 3).map(cartaoHistorico).join('')}</div>` : ''}
  </div>`;
}
