// Digitalizar mandado: escolher foto, ajustar pontas, ler e mostrar o resultado.
import { S, midia } from '../estado.js';
import { esc } from '../util/formatar.js';
import { ICONES } from '../util/icones.js';
import { fotoMandado } from './componentes.js';

const escolher = () => `
  <div class="wrap flow">
    <h2>Digitalizar mandado</h2>
    <p>Coloque o mandado numa mesa escura, com boa luz, e fotografe a folha inteira.</p>
    <div class="stack">
      <label class="btn sol big" for="cam" style="margin:0">${ICONES.camera}Abrir câmera<small>Tirar foto agora</small></label>
      <label class="btn small" for="gal" style="margin:0">${ICONES.galeria}Escolher foto da galeria</label>
    </div>
    <input id="cam" type="file" accept="image/*" capture="environment" hidden>
    <input id="gal" type="file" accept="image/*" hidden>
    <div class="dicas card">
      <div>✔ Folha inteira aparecendo, com as 4 pontas</div>
      <div>✔ Sem sombra do celular em cima</div>
      <div>✔ Celular paralelo à folha, sem inclinar</div>
    </div>
    <p class="note">A leitura acontece no próprio celular. A foto não é enviada para lugar nenhum.</p>
  </div>`;

const ajustar = () => `
  <div class="wrap flow">
    <h2>Ajuste as pontas</h2>
    <p>Arraste os 4 círculos até as pontas da folha.</p>
    <div class="scan"><svg id="editor" role="img" aria-label="Foto do mandado com as pontas marcadas"></svg></div>
    <div class="two" style="margin-top:12px">
      <button class="btn small" type="button" data-act="girar">Girar</button>
      <button class="btn small" type="button" data-act="outra-foto">Outra foto</button>
    </div>
    <div class="stack"><button class="btn sol" type="button" data-act="processar">${ICONES.digitalizar}Digitalizar e ler</button></div>
  </div>`;

const lendo = () => `
  <div class="wrap flow">
    <h2>Lendo o mandado…</h2>
    <div class="lendo"><img id="digitalizada" src="${midia.foto}" alt="Mandado digitalizado"></div>
    <div class="card">
      <b id="progresso-texto">${esc(midia.progressoTxt || 'Endireitando a folha…')}</b>
      <div class="prog" style="margin-top:10px"><i id="progresso-barra" style="width:${midia.progressoPct}%"></i></div>
      <p class="note" style="margin-top:8px">Na primeira vez demora um pouco mais, porque o app prepara o leitor de texto.</p>
    </div>
  </div>`;

function resultado() {
  const L = S.lido || { lidos: [] };
  const linha = (campo, rotulo, valor) => `<div><span>${rotulo}</span>${L.lidos.includes(campo)
    ? `<b class="ok">${esc(valor)}</b>` : '<span class="nao">não encontrei</span>'}</div>`;
  const achou = L.lidos.length > 0;
  return `
  <div class="wrap"><div class="cols">
    <div class="fixo">${fotoMandado(midia.foto)}</div>
    <div>
      <h2>${achou ? 'Pronto, li o mandado' : 'Não consegui ler'}</h2>
      <p>${achou ? 'Confira o que encontrei. Na próxima tela você corrige o que estiver errado.'
        : 'A foto pode estar escura, tremida ou cortada. Tente outra foto ou digite os dados.'}</p>
      <div class="card lido-lista">
        ${linha('ato', 'Tipo', L.ato === 'intimacao' ? 'Intimação' : 'Citação')}
        ${linha('mandado', 'Mandado', L.mandado)}
        ${linha('processo', 'Processo', L.processo)}
        ${linha('nome', 'Pessoa', L.nome)}
        ${linha('end', 'Endereço', L.end)}
        ${linha('guia', 'Guia', L.guia)}
        ${linha('valor', 'Valor', L.valor ? 'R$ ' + L.valor : '')}
      </div>
      <div class="stack">
        <button class="btn pri" type="button" data-act="usar-leitura">Continuar</button>
        <button class="btn small" type="button" data-act="outra-foto">Tirar outra foto</button>
      </div>
    </div>
  </div></div>`;
}

const FASES = { escolher, ajustar, lendo, lido: resultado };
export const telaDigitalizar = () => FASES[S.fase]();
