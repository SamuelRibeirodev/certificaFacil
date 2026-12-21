// Ações da certidão: começar sem foto, exemplo, idas, salvar e copiar.
import { S, store, midia, salvar, novaCertidao, escreverCampo } from '../estado.js';
import { $, dataCurta } from '../util/formatar.js';
import { render, irPara, mudarPasso, avisarNoBotao } from '../navegacao.js';
import { avancaSozinho } from '../certidao/fluxo.js';

export function comecarSemFoto() {
  S.c = novaCertidao();
  midia.foto = '';
  irPara('dados');
}

// Botões de escolha (data-set): marca o valor e, quando faz sentido, já avança.
export function escolher(caminho, valor) {
  escreverCampo(caminho, valor);
  S.c.lidos = S.c.lidos.filter(k => k !== caminho);
  S.erro = '';
  if (avancaSozinho(caminho, valor)) mudarPasso(1);
  else render();
}

export function preencherExemplo() {
  Object.assign(S.c, {
    mandado: '625.2026/000123-4',
    processo: '1000123-45.2026.8.26.0625',
    nome: 'Maria Aparecida dos Santos',
    gen: 'f',
    end: 'Rua das Palmeiras, 120, Centro, Taubaté/SP'
  });
  render();
}

export function adicionarIda() { S.c.neg.tent.push({ data: '', hora: '' }); render(); }
export function removerIda(i) { S.c.neg.tent.splice(i, 1); render(); }
export function desfazerTexto() { S.c.editado = false; S.c.texto = ''; render(); }

export function salvarCertidao() {
  const c = S.c;
  store.hist.unshift({ nome: c.nome, mandado: c.mandado, res: c.res, texto: c.texto, quando: dataCurta(), ts: Date.now() });
  salvar();
  midia.foto = '';
  irPara('inicio');
}

// Pede um segundo toque antes de apagar.
export function apagarComConfirmacao(botao, lista, i) {
  if (!botao.dataset.ok) { botao.dataset.ok = '1'; botao.textContent = 'Toque de novo para apagar'; return; }
  lista.splice(i, 1);
  salvar();
  render();
}

// Copia o texto do campo #txt.
export async function copiarTexto(botao) {
  const campo = $('txt');
  try {
    await navigator.clipboard.writeText(campo.value);
    avisarNoBotao(botao, 'Copiado!');
  } catch (e) {
    campo.hidden = false;
    campo.removeAttribute('readonly');
    campo.select();
    try { document.execCommand('copy'); avisarNoBotao(botao, 'Copiado!'); }
    catch (e2) { avisarNoBotao(botao, 'Selecione e copie'); }
  }
}

export function salvarPerfil() {
  if (!store.cfg.oficial.trim() || !store.cfg.cidade.trim()) { S.erro = 'Preencha nome e cidade.'; render(); return; }
  salvar();
  irPara('inicio');
}
