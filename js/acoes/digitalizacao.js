// O que acontece ao digitalizar: abrir a foto, endireitar, ler e preencher a certidão.
import { S, midia, novaCertidao } from '../estado.js';
import { $ } from '../util/formatar.js';
import { render, irPara } from '../navegacao.js';
import { carregar, acharCantos, digitalizar, girar } from '../scanner/digitalizador.js';
import { preparar, lerTexto } from '../scanner/leitor.js';
import { separarDados } from '../scanner/separar-dados.js';

export function comecarDigitalizacao() {
  S.c = novaCertidao();
  Object.assign(midia, { foto: '', fonte: null, cantos: null, digital: null });
  S.fase = 'escolher';
  S.lido = null;
  irPara('digitalizar');
}

export async function abrirFoto(arquivo) {
  try {
    midia.fonte = await carregar(arquivo);
    midia.cantos = acharCantos(midia.fonte);
    S.fase = 'ajustar';
    S.erro = '';
    render();
    preparar().catch(() => {}); // já vai carregando o leitor enquanto a pessoa ajusta
  } catch (e) {
    S.erro = 'Não consegui abrir essa foto. Tente outra.';
    render();
  }
}

export function girarFoto() {
  midia.fonte = girar(midia.fonte);
  midia.cantos = acharCantos(midia.fonte);
  render();
}

export function outraFoto() {
  S.fase = 'escolher';
  midia.fonte = null;
  midia.foto = '';
  S.erro = '';
  render();
}

function mostrarProgresso(texto, porcento) {
  midia.progressoTxt = texto;
  midia.progressoPct = porcento;
  const t = $('progresso-texto'), b = $('progresso-barra');
  if (t) t.textContent = texto;
  if (b) b.style.width = porcento + '%';
}

export async function processarFoto() {
  mostrarProgresso('Endireitando a folha…', 5);
  midia.foto = midia.fonte.toDataURL('image/jpeg', 0.7);
  S.fase = 'lendo';
  render();
  await new Promise(r => setTimeout(r, 60)); // deixa a tela aparecer antes do cálculo pesado

  midia.digital = digitalizar(midia.fonte, midia.cantos);
  midia.foto = midia.digital.toDataURL('image/jpeg', 0.85);
  const img = $('digitalizada');
  if (img) img.src = midia.foto;

  mostrarProgresso('Preparando o leitor…', 15);
  try {
    const texto = await lerTexto(midia.digital, m => {
      if (m.status === 'recognizing text') mostrarProgresso(`Lendo o texto… ${Math.round(m.progress * 100)}%`, 30 + m.progress * 70);
      else if (/load/.test(m.status)) mostrarProgresso('Preparando o leitor…', 15 + (m.progress || 0) * 15);
    });
    S.lido = separarDados(texto);
  } catch (e) {
    S.lido = { lidos: [] };
    S.erro = 'O leitor de texto não abriu neste aparelho. Você ainda pode digitar os dados olhando a foto.';
  }
  S.fase = 'lido';
  render();
}

// Passa o que foi lido para a certidão e abre a tela de dados.
export function usarLeitura() {
  const L = S.lido || { lidos: [] };
  const c = novaCertidao();
  for (const k of ['ato', 'mandado', 'processo', 'nome', 'gen', 'end']) if (L[k]) c[k] = L[k];
  if (L.guia) { c.dil.guia = L.guia; c.dil.tipo = 'guia'; }
  if (L.valor) c.dil.valor = L.valor;
  c.lidos = L.lidos.filter(k => k !== 'guia' && k !== 'valor');
  S.c = c;
  irPara('dados');
}
