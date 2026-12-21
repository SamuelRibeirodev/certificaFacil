// Ordem das perguntas e o que cada uma exige antes de seguir.

// Todas as telas que fazem parte do passo a passo da certidão.
export const TELAS_DO_FLUXO = ['dados', 'resultado', 'pos-quando', 'pos-contrafe', 'pos-ciente', 'neg-tent', 'neg-motivo', 'neg-detalhe', 'diligencia', 'conferir'];

// Sequência para a certidão atual (muda entre positiva e negativa).
export function passosDa(c) {
  const meio = c.res === 'neg'
    ? ['neg-tent', 'neg-motivo', ...(c.neg.motivo && c.neg.motivo !== 'ausente' ? ['neg-detalhe'] : [])]
    : ['pos-quando', 'pos-contrafe', 'pos-ciente'];
  return ['dados', 'resultado', ...meio, 'diligencia', 'conferir'];
}

// Devolve a mensagem de erro, ou '' se pode seguir.
export function validar(tela, c) {
  switch (tela) {
    case 'dados':
      if (!c.mandado.trim()) return 'Digite o número do mandado.';
      if (!c.nome.trim()) return 'Digite o nome da pessoa.';
      if (!c.end.trim()) return 'Digite o endereço.';
      break;
    case 'resultado':
      if (!c.res) return 'Escolha Sim ou Não.';
      break;
    case 'pos-quando':
      if (!c.pos.data || !c.pos.hora) return 'Informe o dia e a hora.';
      break;
    case 'pos-contrafe':
      if (!c.pos.contrafe) return 'Toque em uma das opções.';
      break;
    case 'pos-ciente':
      if (!c.pos.ciente) return 'Toque em uma das opções.';
      break;
    case 'neg-tent':
      if (!c.neg.tent.some(t => t.data && t.hora)) return 'Informe pelo menos um dia e hora.';
      break;
    case 'neg-motivo':
      if (!c.neg.motivo) return 'Escolha o motivo.';
      break;
    case 'diligencia':
      if (!c.dil.tipo) return 'Escolha uma opção.';
      if (c.dil.tipo === 'guia' && !c.dil.guia.trim()) return 'Digite o número da guia.';
      break;
  }
  return '';
}

// Escolhas que já levam para a próxima tela, sem precisar tocar em Continuar.
export function avancaSozinho(caminho, valor) {
  if (caminho === 'res' || caminho === 'pos.contrafe' || caminho === 'pos.ciente') return true;
  if (caminho === 'neg.motivo') return valor !== 'ausente';
  if (caminho === 'dil.tipo') return valor !== 'guia';
  return false;
}
