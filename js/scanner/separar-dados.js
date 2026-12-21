// Separa os dados do mandado no texto lido: tipo de ato, número, processo, nome, endereço, guia e valor.
const limpar = s => s.replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();
const titulo = s => s.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase())
  .replace(/\b(Da|De|Do|Das|Dos|E)\b/g, p => p.toLowerCase());

export function separarDados(bruto) {
  const t = limpar(bruto), um = t.replace(/\n/g, ' ');
  const r = { lidos: [] };
  const achou = (campo, valor) => { if (valor) { r[campo] = valor; r.lidos.push(campo); } };

  // Tipo de ato
  const ato = um.match(/MANDADO\s+DE\s+(CITA|INTIMA)/i);
  if (ato) achou('ato', /^cita/i.test(ato[1]) ? 'citacao' : 'intimacao');
  else if (/\bcita[çc][ãa]o\b/i.test(um) && !/\bintima[çc][ãa]o\b/i.test(um)) achou('ato', 'citacao');

  // Processo no padrão do CNJ
  const proc = um.match(/\b\d{7}\s?-\s?\d{2}\s?\.\s?\d{4}\s?\.\s?\d\s?\.\s?\d{2}\s?\.\s?\d{4}\b/);
  if (proc) achou('processo', proc[0].replace(/\s/g, ''));

  // Número do mandado
  let mand = um.match(/\b\d{3}\s?\.\s?\d{4}\s?\/\s?\d{5,7}\s?-\s?\d\b/);
  if (!mand) {
    const m2 = um.match(/mandado\s*(?:n[º°o.]*|n[úu]mero)\s*:?\s*([\d][\d./-]{4,})/i);
    if (m2) mand = [m2[1]];
  }
  if (mand) achou('mandado', mand[0].replace(/\s/g, '').replace(/[.-]$/, ''));

  // Destinatário: prefere o trecho "expedido em relação a"
  const rotulos = '(Executad[oa]|R[ée]u|R[ée]|Requerid[oa]|Citand[oa]|Intimand[oa]|Destinat[áa]ri[oa]|Reclamad[oa]|Testemunha|Investigad[oa]|Acusad[oa])';
  const reNome = new RegExp(rotulos + '\\s*[:\\-]\\s*([A-ZÀ-Ý][A-ZÀ-Ý\'´`.\\s]{4,80}?)(?=\\s*(?:,|\\bRG\\b|\\bCPF\\b|\\bCNPJ\\b|\\bportador|\\binscrit|\\bresidente|\\bcom endere|$))', 'g');
  const ini = Math.max(0, um.search(/em\s+rela[çc][ãa]o/i));
  const busca = um.slice(ini);
  let nm = reNome.exec(busca), desloc = ini;
  if (!nm) { reNome.lastIndex = 0; nm = reNome.exec(um); desloc = 0; }
  let posNome = 0;
  if (nm) {
    const nome = nm[2].replace(/\s+/g, ' ').trim();
    if (nome.split(' ').length >= 2) {
      achou('nome', titulo(nome));
      const rot = nm[1].toLowerCase();
      let gen = /a$/.test(rot) || rot === 'ré' || rot === 're' ? 'f' : /o$/.test(rot) || rot === 'réu' || rot === 'reu' ? 'm' : '';
      if (!gen || /testemunha|destinat/.test(rot)) gen = /a$/i.test(nome.split(' ')[0]) ? 'f' : 'm';
      achou('gen', gen);
      posNome = desloc + nm.index;
    }
  }

  // Endereço: primeiro logradouro depois do nome
  const reEnd = /\b(Rua|R\.|Avenida|Av\.|Alameda|Al\.|Travessa|Tv\.|Estrada|Estr\.|Rodovia|Rod\.|Pra[çc]a|P[çc]a\.|Largo|Viela|Beco)\s+[^\n]{3,160}?(?=\s*(?:-?\s*CEP\b|\.\s+[A-ZÀ-Ý]{3,}|\bDILIG|\bValor\b|\bPrazo\b|$))/i;
  const resto = um.slice(posNome);
  const en = resto.match(reEnd) || um.match(reEnd);
  if (en) {
    let e = en[0].replace(/\s+/g, ' ').replace(/[,;\s-]+$/, '');
    const cep = resto.slice(en.index + en[0].length).match(/^\s*-?\s*CEP:?\s*(\d{5}-?\d{3})/i);
    if (cep) e += ', CEP ' + cep[1];
    achou('end', e);
  }

  // Guia e valor da diligência
  const guia = um.match(/Guia\s*(?:n[º°o.]*|n[úu]mero)?\s*:?\s*(\d{3,})/i);
  if (guia) achou('guia', guia[1]);
  const valor = um.match(/R\$\s*([\d.]+,\d{2})/);
  if (valor) achou('valor', valor[1]);

  return r;
}

