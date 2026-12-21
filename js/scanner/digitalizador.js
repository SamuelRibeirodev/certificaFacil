// Digitalização: acha as bordas do papel, endireita e deixa com cara de documento escaneado.
const TAMANHO_MAXIMO = 2000; // pixels do lado maior da foto

// Carrega a foto num canvas, reduzindo fotos muito grandes.
export async function carregar(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, erro) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = erro;
      i.src = url;
    });
    const k = Math.min(1, TAMANHO_MAXIMO / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k);
    c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function girar(src) {
  const c = document.createElement('canvas');
  c.width = src.height;
  c.height = src.width;
  const x = c.getContext('2d');
  x.translate(c.width, 0);
  x.rotate(Math.PI / 2);
  x.drawImage(src, 0, 0);
  return c;
}

// Procura o papel: a maior área clara da foto. Devolve 4 cantos [TL, TR, BR, BL].
export function acharCantos(src) {
  const W = 360, k = W / src.width, H = Math.round(src.height * k);
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d', { willReadFrequently: true });
  x.filter = 'blur(2px)';
  x.drawImage(src, 0, 0, W, H);
  const d = x.getImageData(0, 0, W, H).data;
  const g = new Uint8Array(W * H), hist = new Array(256).fill(0);
  for (let i = 0; i < W * H; i++) {
    const v = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) | 0;
    g[i] = v; hist[v]++;
  }
  // Limiar de Otsu
  let total = W * H, soma = 0, sB = 0, wB = 0, melhor = 0, lim = 128;
  for (let i = 0; i < 256; i++) soma += i * hist[i];
  for (let t = 0; t < 256; t++) {
    wB += hist[t]; if (!wB) continue;
    const wF = total - wB; if (!wF) break;
    sB += t * hist[t];
    const mB = sB / wB, mF = (soma - sB) / wF, v = wB * wF * (mB - mF) ** 2;
    if (v > melhor) { melhor = v; lim = t; }
  }
  // Maior região clara conectada
  const vis = new Int32Array(W * H).fill(-1), fila = new Int32Array(W * H);
  let maior = -1, tamMaior = 0;
  for (let s = 0; s < W * H; s++) {
    if (vis[s] !== -1 || g[s] <= lim) continue;
    let ini = 0, fim = 0; fila[fim++] = s; vis[s] = s;
    while (ini < fim) {
      const p = fila[ini++], px = p % W;
      const viz = [p - W, p + W, px > 0 ? p - 1 : -1, px < W - 1 ? p + 1 : -1];
      for (const q of viz) if (q >= 0 && q < W * H && vis[q] === -1 && g[q] > lim) { vis[q] = s; fila[fim++] = q; }
    }
    if (fim > tamMaior) { tamMaior = fim; maior = s; }
  }
  const padrao = () => {
    const m = 0.06;
    return [[src.width * m, src.height * m], [src.width * (1 - m), src.height * m],
            [src.width * (1 - m), src.height * (1 - m)], [src.width * m, src.height * (1 - m)]];
  };
  if (tamMaior < W * H * 0.12 || tamMaior > W * H * 0.97) return padrao();
  let tl, tr, br, bl, a = Infinity, b = -Infinity, cc = -Infinity, dd = Infinity;
  for (let p = 0; p < W * H; p++) {
    if (vis[p] !== maior) continue;
    const px = p % W, py = (p / W) | 0;
    if (px + py < a) { a = px + py; tl = [px, py]; }
    if (px + py > b) { b = px + py; br = [px, py]; }
    if (px - py > cc) { cc = px - py; tr = [px, py]; }
    if (px - py < dd) { dd = px - py; bl = [px, py]; }
  }
  return [tl, tr, br, bl].map(([px, py]) => [px / k, py / k]);
}

// Homografia: leva o retângulo de saída (W×H) para o quadrilátero da foto.
function homografia(q, W, H) {
  const s = [[0, 0], [W, 0], [W, H], [0, H]], A = [], B = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = s[i], [u, v] = q[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); B.push(v);
  }
  // Eliminação de Gauss
  for (let c = 0; c < 8; c++) {
    let p = c;
    for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]]; [B[c], B[p]] = [B[p], B[c]];
    for (let r = 0; r < 8; r++) {
      if (r === c) continue;
      const f = A[r][c] / A[c][c];
      for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k];
      B[r] -= f * B[c];
    }
  }
  return B.map((v, i) => v / A[i][i]);
}

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// Endireita e aplica o efeito de documento digitalizado.
export function digitalizar(src, q) {
  let W = Math.max(dist(q[0], q[1]), dist(q[3], q[2]));
  let H = Math.max(dist(q[0], q[3]), dist(q[1], q[2]));
  const k = Math.min(1, 1700 / W);
  W = Math.round(W * k); H = Math.round(H * k);
  const h = homografia(q, W, H);
  const sd = src.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, src.width, src.height).data;
  const sw = src.width, shh = src.height;
  const out = document.createElement('canvas');
  out.width = W; out.height = H;
  const ox = out.getContext('2d', { willReadFrequently: true });
  const img = ox.createImageData(W, H), o = img.data;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const z = h[6] * x + h[7] * y + 1;
      const u = (h[0] * x + h[1] * y + h[2]) / z, v = (h[3] * x + h[4] * y + h[5]) / z;
      const x0 = Math.max(0, Math.min(sw - 2, u | 0)), y0 = Math.max(0, Math.min(shh - 2, v | 0));
      const fx = u - x0, fy = v - y0, i = (y0 * sw + x0) * 4, j = (y * W + x) * 4;
      for (let c = 0; c < 3; c++) {
        const a = sd[i + c], b = sd[i + 4 + c], cc = sd[i + sw * 4 + c], dd = sd[i + sw * 4 + 4 + c];
        o[j + c] = (a * (1 - fx) + b * fx) * (1 - fy) + (cc * (1 - fx) + dd * fx) * fy;
      }
      o[j + 3] = 255;
    }
  }
  ox.putImageData(img, 0, 0);
  return clarear(out);
}

// Tira sombra e deixa o fundo branco: divide cada pixel pelo brilho médio da vizinhança.
function clarear(c) {
  const W = c.width, H = c.height;
  const f = document.createElement('canvas');
  f.width = Math.max(1, W >> 4); f.height = Math.max(1, H >> 4);
  const fx = f.getContext('2d');
  fx.filter = 'blur(3px)';
  fx.drawImage(c, 0, 0, f.width, f.height);
  const fundo = document.createElement('canvas');
  fundo.width = W; fundo.height = H;
  const bx = fundo.getContext('2d', { willReadFrequently: true });
  bx.imageSmoothingQuality = 'high';
  bx.drawImage(f, 0, 0, W, H);
  const bd = bx.getImageData(0, 0, W, H).data;
  const x = c.getContext('2d', { willReadFrequently: true });
  const im = x.getImageData(0, 0, W, H), d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    const g = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
    const bg = Math.max(40, bd[i] * 0.3 + bd[i + 1] * 0.59 + bd[i + 2] * 0.11);
    let v = (g / bg) * 255;
    v = v > 235 ? 255 : Math.max(0, (v - 60) * 1.35);
    d[i] = d[i + 1] = d[i + 2] = Math.min(255, v);
  }
  x.putImageData(im, 0, 0);
  return c;
}

// Desenha a foto com os 4 cantos arrastáveis dentro de um SVG.
export function editor(svg, src, cantos, mudou) {
  const W = src.width, H = src.height, r = Math.max(W, H) * 0.022;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = `<image href="${src.toDataURL('image/jpeg', 0.8)}" width="${W}" height="${H}"/>
    <polygon class="sc-area"/>` +
    cantos.map((_, i) => `<g class="sc-canto" data-i="${i}"><circle r="${r * 2.6}" fill="transparent"/><circle r="${r}" class="sc-ponto"/></g>`).join('');
  const poli = svg.querySelector('polygon'), gs = [...svg.querySelectorAll('.sc-canto')];
  const desenhar = () => {
    poli.setAttribute('points', cantos.map(p => p.join(',')).join(' '));
    poli.style.strokeWidth = r * 0.35;
    gs.forEach((g, i) => g.setAttribute('transform', `translate(${cantos[i][0]},${cantos[i][1]})`));
  };
  desenhar();
  let ativo = -1;
  const pt = e => {
    const m = svg.getScreenCTM().inverse(), p = svg.createSVGPoint();
    p.x = e.clientX; p.y = e.clientY;
    const q = p.matrixTransform(m);
    return [Math.max(0, Math.min(W, q.x)), Math.max(0, Math.min(H, q.y))];
  };
  gs.forEach((g, i) => g.addEventListener('pointerdown', e => {
    ativo = i; g.setPointerCapture(e.pointerId); e.preventDefault();
  }));
  svg.addEventListener('pointermove', e => {
    if (ativo < 0) return;
    cantos[ativo] = pt(e); desenhar(); mudou && mudou();
  });
  const soltar = () => { ativo = -1; };
  svg.addEventListener('pointerup', soltar);
  svg.addEventListener('pointercancel', soltar);
}

