// Funções pequenas de texto e data usadas no app todo.

export const $ = id => document.getElementById(id);

// Protege o texto digitado antes de colocar no HTML.
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const pad = n => String(n).padStart(2, '0');

export const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

// Data e hora de hoje no formato dos campos (2026-12-21 e 14:30).
export const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
export const agora = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };

// 2026-12-21 → 21/12/2026 e 14:30 → 14h30
export const dataBr = d => d ? d.split('-').reverse().join('/') : '';
export const horaBr = h => h ? h.replace(':', 'h') : '';

// 21 de dezembro de 2026
export const hojePorExtenso = () => { const d = new Date(); return `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`; };

export const dataCurta = () => new Date().toLocaleDateString('pt-BR');

// "João da Silva" → "JS"
export const iniciais = nome => {
  const partes = (nome || '').trim().split(/\s+/).filter(Boolean);
  if (!partes.length) return '?';
  return (partes[0][0] + (partes.length > 1 ? partes.at(-1)[0] : '')).toUpperCase();
};

export const saudacao = () => { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; };
