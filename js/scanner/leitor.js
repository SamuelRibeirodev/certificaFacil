// Leitura do mandado: reconhece o texto da imagem no próprio aparelho.
// Usa o Tesseract.js, carregado no index.html (variável global Tesseract).
let trabalhador = null, aoProgresso = () => {};

// O dicionário de português vem em texto (base64) para poder ser servido em qualquer lugar.
async function dicionario() {
  const r = await fetch(new URL('vendor/tesseract/lang/por-traineddata.txt', location.href));
  if (!r.ok) throw new Error('dicionário indisponível');
  const b = atob((await r.text()).trim()), u = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  return u;
}

export async function preparar() {
  if (trabalhador) return trabalhador;
  const base = new URL('./', location.href).href;
  trabalhador = dicionario().then(data => Tesseract.createWorker([{ code: 'por', data }], 1, {
    workerPath: base + 'vendor/tesseract/worker.min.js',
    corePath: base + 'vendor/tesseract/core',
    cacheMethod: 'none',
    workerBlobURL: false,
    logger: m => aoProgresso(m)
  })).catch(e => { trabalhador = null; throw e; });
  return trabalhador;
}

export async function lerTexto(canvas, progresso) {
  aoProgresso = progresso || (() => {});
  const w = await preparar();
  const r = await w.recognize(canvas);
  return r.data.text || '';
}
