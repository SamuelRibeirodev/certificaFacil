// Estado do app: a certidão em andamento, a tela atual e o que fica salvo no aparelho.
import { hoje, agora } from './util/formatar.js';

const CHAVE = 'certidao-facil-v1';

// Uma certidão em branco.
export const novaCertidao = () => ({
  ato: 'citacao', mandado: '', processo: '', nome: '', gen: 'f', end: '', res: '',
  lidos: [], // campos que vieram da leitura da foto
  pos: { data: hoje(), hora: agora(), contrafe: '', ciente: '' },
  neg: { tent: [{ data: hoje(), hora: agora() }], motivo: '', infNome: '', infGen: 'f', infRel: '', novo: '', obs: '' },
  dil: { tipo: '', guia: '', valor: '' },
  texto: '', editado: false
});

export const novaSugestao = () => ({ tipo: '', parte: '', nota: 0, texto: '' });

// O que está na tela agora.
export const S = {
  tela: 'inicio',
  erro: '',
  c: novaCertidao(),
  ver: 0,            // item do histórico aberto
  sugestao: novaSugestao(),
  fase: 'escolher',  // etapa da digitalização
  lido: null         // resultado da leitura da foto
};

// Imagens e progresso da digitalização (não vão para o armazenamento).
export const midia = { foto: '', fonte: null, cantos: null, digital: null, progressoTxt: '', progressoPct: 0 };

// O que fica salvo no aparelho.
export const store = { cfg: { oficial: '', cidade: '' }, hist: [], fb: [] };
try {
  const salvo = JSON.parse(localStorage.getItem(CHAVE) || 'null');
  if (salvo) Object.assign(store, { cfg: salvo.cfg || store.cfg, hist: salvo.hist || [], fb: salvo.fb || [] });
} catch (e) { /* navegador sem armazenamento: segue sem salvar */ }

export const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(store)); } catch (e) {} };

// Lê e escreve campos da certidão pelo caminho, ex.: 'pos.data'.
export const lerCampo = caminho => caminho.split('.').reduce((o, k) => o?.[k], S.c);
export const escreverCampo = (caminho, valor) => {
  const partes = caminho.split('.');
  let alvo = S.c;
  while (partes.length > 1) alvo = alvo[partes.shift()];
  alvo[partes[0]] = valor;
  if (caminho !== 'texto') S.c.editado = false;
};

// Guarda o que a pessoa estava fazendo, para não perder se a página recarregar.
export const guardarRascunho = () =>
  window.claude?.hot?.snapshot?.(() => ({ tela: S.tela, c: S.c, sugestao: S.sugestao }));
