// Perguntas da certidão, uma por tela, e a conferência do texto.
import { S, store, midia } from '../estado.js';
import { esc } from '../util/formatar.js';
import { gerarTexto, RELACOES } from '../certidao/texto.js';
import { opcao, campo, etiquetaLido, fotoMandado } from './componentes.js';

const verbo = () => S.c.ato === 'citacao' ? 'citar' : 'intimar';
const pessoa = () => esc(S.c.nome || 'a pessoa');

function dados() {
  const comFoto = !!midia.foto;
  return `
  <div class="cols">
    ${comFoto ? `<div class="fixo">${fotoMandado(midia.foto)}</div>` : ''}
    <div>
      <h2>Dados do mandado</h2>
      ${S.c.lidos.length ? '<p class="note">Os campos em verde foram lidos da foto. Confira cada um.</p>' : ''}
      <label>O que o mandado manda fazer?${etiquetaLido('ato')}</label>
      <div class="two">${opcao('ato', 'citacao', 'Citação')}${opcao('ato', 'intimacao', 'Intimação')}</div>
      ${campo('mandado', 'Número do mandado')}
      ${campo('processo', 'Número do processo <span>(se quiser)</span>')}
      ${campo('nome', 'Nome da pessoa', 'autocomplete="off"')}
      <label>Tratamento${etiquetaLido('gen')}</label>
      <div class="two">${opcao('gen', 'f', 'Senhora')}${opcao('gen', 'm', 'Senhor')}</div>
      ${campo('end', 'Endereço completo')}
      ${comFoto ? '' : `
        <div class="stack"><button class="btn small" type="button" data-act="exemplo">Preencher com exemplo</button></div>
        <p class="note">O exemplo usa dados inventados, só para testar.</p>`}
    </div>
  </div>`;
}

const resultado = () => `
  <h2>Conseguiu ${verbo()} ${pessoa()}?</h2>
  <div class="stack">
    <button class="btn pos big" type="button" data-set="res" data-v="pos">Sim<small>Positivo: falei com a pessoa</small></button>
    <button class="btn neg big" type="button" data-set="res" data-v="neg">Não<small>Negativo: não consegui</small></button>
  </div>
  <p class="note">Recusou a contrafé ou não quis assinar? Isso é <b>positivo</b>. Toque em Sim.</p>`;

const posQuando = () => `<h2>Quando falou com ${pessoa()}?</h2>${campo('pos.data', 'Dia', '', 'date')}${campo('pos.hora', 'Hora', '', 'time')}`;

const posContrafe = () => `
  <h2>${pessoa()} recebeu a contrafé?</h2>
  <p class="note">Contrafé é a cópia do mandado que você entrega.</p>
  <div class="stack">${opcao('pos.contrafe', 'recebeu', 'Recebeu')}${opcao('pos.contrafe', 'recusou', 'Recusou receber')}</div>`;

const posCiente = () => `
  <h2>Assinou o ciente no mandado?</h2>
  <div class="stack">${opcao('pos.ciente', 'assinou', 'Assinou')}${opcao('pos.ciente', 'recusou', 'Recusou assinar')}</div>`;

function negIdas() {
  const idas = S.c.neg.tent;
  const linha = (t, i) => `
    <div class="tent">
      <div><label for="t${i}d">${i + 1}ª ida · dia</label><input id="t${i}d" type="date" data-ida="${i}" data-k="data" value="${esc(t.data)}"></div>
      <div><label for="t${i}h">Hora</label><input id="t${i}h" type="time" data-ida="${i}" data-k="hora" value="${esc(t.hora)}"></div>
      ${idas.length > 1 ? `<button class="x" type="button" data-act="remover-ida" data-i="${i}" aria-label="Remover ${i + 1}ª ida">✕</button>` : '<span></span>'}
    </div>`;
  return `
    <h2>Quando você foi ao endereço?</h2>
    <p>Coloque cada ida, com dia e hora.</p>
    ${idas.map(linha).join('')}
    <div class="stack"><button class="btn small" type="button" data-act="adicionar-ida">+ Adicionar outra ida</button></div>`;
}

const negMotivo = () => `
  <h2>Por que não conseguiu?</h2>
  <div class="stack">
    ${opcao('neg.motivo', 'mudou', 'Mudou-se')}
    ${opcao('neg.motivo', 'desconhecido', 'Ninguém conhece a pessoa')}
    ${opcao('neg.motivo', 'naolocal', 'Não achei o endereço')}
    ${opcao('neg.motivo', 'ausente', 'Não encontrei a pessoa')}
    ${opcao('neg.motivo', 'falecido', 'A pessoa faleceu')}
  </div>
  ${S.c.neg.motivo === 'ausente' ? '<div class="warn">Se você acha que a pessoa <b>está se escondendo</b>, o caminho é a citação por hora certa. Ela ainda não está nesta versão.</div>' : ''}`;

function negDetalhe() {
  const m = S.c.neg.motivo;
  const temInformante = ['mudou', 'desconhecido', 'falecido'].includes(m);
  const informante = temInformante ? `
    <h2>Quem deu a informação?</h2>
    ${campo('neg.infNome', 'Nome <span>(se a pessoa disse)</span>')}
    <label>Tratamento</label>
    <div class="two">${opcao('neg.infGen', 'f', 'Senhora')}${opcao('neg.infGen', 'm', 'Senhor')}</div>
    <label for="f-rel">Quem é essa pessoa?</label>
    <select id="f-rel" data-f="neg.infRel">
      <option value="">Não informar</option>
      ${Object.entries(RELACOES).map(([k, r]) => `<option value="${k}"${S.c.neg.infRel === k ? ' selected' : ''}>${r.rotulo}</option>`).join('')}
    </select>` : '<h2>Mais detalhes</h2>';
  const extra = {
    mudou: () => campo('neg.novo', 'Novo endereço <span>(se souberem)</span>'),
    naolocal: () => campo('neg.obs', 'O que aconteceu? <span>(ex.: a rua não tem esse número)</span>'),
    falecido: () => campo('neg.obs', 'Quando faleceu? <span>(ex.: em março de 2026)</span>')
  }[m];
  return informante + (extra ? extra() : '');
}

const diligencia = () => `
  <h2>Como foi paga a diligência?</h2>
  <div class="stack">${opcao('dil.tipo', 'gratuito', 'Ato gratuito')}${opcao('dil.tipo', 'guia', 'Guia de diligência')}${opcao('dil.tipo', 'nada', 'Não colocar')}</div>
  ${S.c.dil.tipo === 'guia'
    ? campo('dil.guia', 'Número da guia', 'inputmode="numeric"') + campo('dil.valor', 'Valor em R$ <span>(ex.: 115,26)</span>', 'inputmode="decimal"')
    : ''}`;

function conferir() {
  if (!S.c.editado || !S.c.texto) S.c.texto = gerarTexto(S.c, store.cfg);
  return `
  <div class="cols">
    <div>
      <h2>Confira o texto</h2>
      <div class="warn">Leia tudo antes de assinar. Pode tocar no texto e corrigir.</div>
      <textarea id="txt" data-f="texto">${esc(S.c.texto)}</textarea>
    </div>
    <div class="fixo">
      <div class="stack">
        <button class="btn pri" type="button" data-act="copiar">Copiar texto</button>
        <button class="btn pos" type="button" data-act="salvar-certidao">Salvar e terminar</button>
        ${S.c.editado ? '<button class="btn small" type="button" data-act="desfazer-texto">Desfazer minhas mudanças</button>' : ''}
      </div>
      ${fotoMandado(midia.foto)}
    </div>
  </div>`;
}

export const TELAS_CERTIDAO = {
  dados, resultado,
  'pos-quando': posQuando, 'pos-contrafe': posContrafe, 'pos-ciente': posCiente,
  'neg-tent': negIdas, 'neg-motivo': negMotivo, 'neg-detalhe': negDetalhe,
  diligencia, conferir
};
