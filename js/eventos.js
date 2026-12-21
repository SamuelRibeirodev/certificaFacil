// Liga os toques e a digitação às ações do app.
import { S, store, escreverCampo, guardarRascunho } from './estado.js';
import { $ } from './util/formatar.js';
import { irPara, mudarPasso } from './navegacao.js';
import * as certidao from './acoes/certidao.js';
import * as digitalizacao from './acoes/digitalizacao.js';
import * as melhorias from './acoes/melhorias.js';

// Botões com data-act="nome-da-acao"
const ACOES = {
  // navegação
  inicio: () => irPara('inicio'),
  historico: () => irPara('historico'),
  melhorias: () => irPara('melhorias'),
  perfil: () => irPara('perfil'),
  ver: (b, i) => { S.ver = i; irPara('ver'); },
  // certidão
  manual: () => certidao.comecarSemFoto(),
  exemplo: () => certidao.preencherExemplo(),
  'adicionar-ida': () => certidao.adicionarIda(),
  'remover-ida': (b, i) => certidao.removerIda(i),
  'desfazer-texto': () => certidao.desfazerTexto(),
  'salvar-certidao': () => certidao.salvarCertidao(),
  copiar: b => certidao.copiarTexto(b),
  apagar: (b, i) => certidao.apagarComConfirmacao(b, store.hist, i),
  'salvar-perfil': () => certidao.salvarPerfil(),
  // digitalização
  digitalizar: () => digitalizacao.comecarDigitalizacao(),
  girar: () => digitalizacao.girarFoto(),
  'outra-foto': () => digitalizacao.outraFoto(),
  processar: () => digitalizacao.processarFoto(),
  'usar-leitura': () => digitalizacao.usarLeitura(),
  // melhorias
  'guardar-sugestao': () => melhorias.guardarSugestao(),
  'apagar-sugestao': (b, i) => certidao.apagarComConfirmacao(b, store.fb, i),
  'copiar-sugestoes': b => certidao.copiarTexto(b)
};

function aoTocar(e) {
  const alvo = e.target;

  const aba = alvo.closest('[data-tab]');
  if (aba) return irPara(aba.dataset.tab);

  const sugestao = alvo.closest('[data-sug]');
  if (sugestao) return melhorias.marcarSugestao(sugestao.dataset.sug, sugestao.dataset.v);

  const nota = alvo.closest('[data-nota]');
  if (nota) return melhorias.marcarSugestao('nota', +nota.dataset.nota);

  const escolha = alvo.closest('[data-set]');
  if (escolha) return certidao.escolher(escolha.dataset.set, escolha.dataset.v);

  const botao = alvo.closest('[data-act]');
  if (botao) ACOES[botao.dataset.act]?.(botao, +botao.dataset.i);
}

function aoDigitar(e) {
  const t = e.target;
  if (t.dataset.f) {
    escreverCampo(t.dataset.f, t.value);
    if (t.dataset.f === 'texto') S.c.editado = true;
    else if (S.c.lidos.includes(t.dataset.f)) {
      // a pessoa corrigiu: deixa de ser "lido da foto"
      S.c.lidos = S.c.lidos.filter(k => k !== t.dataset.f);
      t.classList.remove('lido');
    }
    guardarRascunho();
  }
  if (t.dataset.cfg) store.cfg[t.dataset.cfg] = t.value;
  if (t.dataset.sugf) { S.sugestao[t.dataset.sugf] = t.value; guardarRascunho(); }
  if (t.dataset.ida) S.c.neg.tent[+t.dataset.ida][t.dataset.k] = t.value;
}

function aoMudar(e) {
  const t = e.target;
  if ((t.id === 'cam' || t.id === 'gal') && t.files[0]) digitalizacao.abrirFoto(t.files[0]);
  else if (t.tagName === 'SELECT') aoDigitar(e);
}

export function ligarEventos() {
  document.addEventListener('click', aoTocar);
  document.addEventListener('input', aoDigitar);
  document.addEventListener('change', aoMudar);
  $('voltar').addEventListener('click', () => mudarPasso(-1));
  $('seguir').addEventListener('click', () => mudarPasso(1));
}
