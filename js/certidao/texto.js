// Monta o texto da certidão a partir das respostas. Só afirma o que foi respondido.
import { dataBr, horaBr, hojePorExtenso } from '../util/formatar.js';

// Quem deu a informação, no masculino e no feminino.
export const RELACOES = {
  morador: { rotulo: 'Mora no imóvel', m: 'morador do imóvel', f: 'moradora do imóvel' },
  vizinho: { rotulo: 'Vizinho(a)', m: 'vizinho', f: 'vizinha' },
  porteiro: { rotulo: 'Porteiro(a)', m: 'porteiro', f: 'porteira' },
  zelador: { rotulo: 'Zelador(a)', m: 'zelador', f: 'zeladora' },
  parente: { rotulo: 'Parente', m: 'parente', f: 'parente' }
};

function corpoPositivo(c, g) {
  const p = c.pos;
  const contrafe = p.contrafe === 'recebeu' ? 'aceitou a contrafé que lhe ofereci' : 'recusou-se a receber a contrafé que lhe ofereci';
  const ciente = p.ciente === 'assinou' ? 'exarou sua nota de ciente no mandado' : 'recusou-se a exarar a nota de ciente no mandado';
  return `no dia ${dataBr(p.data)}, às ${horaBr(p.hora)}, dirigi-me ao endereço ${c.end} e, aí sendo, ` +
    `${g.citacao ? 'CITEI' : 'INTIMEI'} ${g.tratamento} ${c.nome.toUpperCase()} de todo o conteúdo do mandado, ` +
    `cuja leitura lhe fiz, ${g.qual} ${contrafe} e ${ciente}.`;
}

function corpoNegativo(c, g) {
  const n = c.neg;
  const idas = n.tent.filter(t => t.data).map(t => `${dataBr(t.data)}, às ${horaBr(t.hora)}`);
  const quando = idas.length === 1 ? `no dia ${idas[0]},` : `nos dias ${idas.slice(0, -1).join(', ')} e ${idas.at(-1)},`;

  const motivos = {
    mudou: `tendo em vista que ${g.destinatario} mudou-se do local${n.novo ? `, residindo atualmente em ${n.novo}` : ', em lugar ignorado'}`,
    desconhecido: `tendo em vista que ${g.destinatario} é ${g.f ? 'desconhecida' : 'desconhecido'} no local`,
    naolocal: `tendo em vista que não localizei o endereço indicado no mandado${n.obs ? `: ${n.obs}` : ''}`,
    ausente: `tendo em vista que, nas oportunidades em que estive no local, não ${g.artigo} encontrei`,
    falecido: `tendo em vista que ${g.destinatario} faleceu${n.obs ? `, ${n.obs}` : ''}`
  };

  let informante = '';
  if (n.infNome && ['mudou', 'desconhecido', 'falecido'].includes(n.motivo)) {
    const fem = n.infGen === 'f';
    const rel = RELACOES[n.infRel];
    const quem = rel ? `, ${fem ? rel.f : rel.m}${n.infRel === 'parente' ? ` d${g.artigo} ${g.destinatario.split(' ')[1]}` : ''}` : '';
    informante = `, conforme informação prestada ${fem ? 'pela Sra.' : 'pelo Sr.'} ${n.infNome}${quem}`;
  }

  return `dirigi-me ${quando} ao endereço ${c.end} e, aí sendo, DEIXEI DE ${g.citacao ? 'CITAR' : 'INTIMAR'} ` +
    `${g.tratamento} ${c.nome.toUpperCase()}, ${motivos[n.motivo]}${informante}.`;
}

function linhaDiligencia(dil) {
  if (dil.tipo === 'guia') return `\n\nDiligência: guia nº ${dil.guia}${dil.valor ? ` – R$ ${dil.valor}` : ''}.`;
  if (dil.tipo === 'gratuito') return '\n\nAto gratuito.';
  return '';
}

export function gerarTexto(c, cfg) {
  const f = c.gen === 'f';
  const g = {
    f,
    citacao: c.ato === 'citacao',
    artigo: f ? 'a' : 'o',
    tratamento: f ? 'a Sra.' : 'o Sr.',
    destinatario: f ? 'a destinatária' : 'o destinatário',
    qual: f ? 'a qual' : 'o qual'
  };
  const abertura = `CERTIFICO eu, Oficial de Justiça, que em cumprimento ao mandado nº ${c.mandado}` +
    (c.processo ? `, extraído dos autos do processo nº ${c.processo}` : '');
  const corpo = c.res === 'pos' ? corpoPositivo(c, g) : corpoNegativo(c, g);
  const local = cfg.cidade ? `${cfg.cidade}, ` : '';
  const assinatura = cfg.oficial ? `${cfg.oficial}\n` : '';

  return `CERTIDÃO\n\n${abertura}, ${corpo} O referido é verdade e dou fé.${linhaDiligencia(c.dil)}` +
    `\n\n${local}${hojePorExtenso()}.\n\n${assinatura}Oficial de Justiça`;
}
