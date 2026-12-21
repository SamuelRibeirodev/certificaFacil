// Junta todas as telas num só lugar.
import { telaInicio } from './inicio.js';
import { telaHistorico, telaVer } from './historico.js';
import { telaPerfil } from './perfil.js';
import { telaMelhorias } from './melhorias.js';
import { telaDigitalizar } from './digitalizar.js';
import { TELAS_CERTIDAO } from './certidao.js';

export const TELAS = {
  inicio: telaInicio,
  historico: telaHistorico,
  ver: telaVer,
  perfil: telaPerfil,
  melhorias: telaMelhorias,
  digitalizar: telaDigitalizar,
  ...TELAS_CERTIDAO
};

// Qual item do menu fica aceso em cada tela.
export const ABA_DA_TELA = { inicio: 'inicio', digitalizar: 'inicio', historico: 'historico', ver: 'historico', melhorias: 'melhorias', perfil: 'perfil' };
