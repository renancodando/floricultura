import { reduzMovimento } from '../util/util'

// RNCWEB — "Magia": as ilustrações viram milhares de partículas de luz na GPU.
// Cada estágio é uma imagem da página; o scroll dissolve a atual em poeira que espirala
// até a próxima e se remonta nela. Tudo calculado no vertex shader: o JS só passa
// retângulos, progresso, mouse e tempo. Uma draw call por quadro.

const VERT = `
attribute vec2 aUvA; attribute vec3 aCorA; attribute vec2 aUvB; attribute vec3 aCorB; attribute vec4 aSem;
uniform vec4 uRectA; uniform vec4 uRectB; uniform vec2 uRes; uniform vec2 uMouse; uniform vec3 uPulso;
uniform float uT; uniform float uTempo; uniform float uDpr; uniform float uOpA; uniform float uOpB; uniform float uEntrada;
varying vec3 vCor; varying float vAlfa;
const float PI = 3.14159265;
void main() {
  float s = aSem.x;
  float t = smoothstep(s * 0.45, s * 0.45 + 0.55, uT);
  vec2 a = uRectA.xy + aUvA * uRectA.zw;
  vec2 b = uRectB.xy + aUvB * uRectB.zw;
  float arco = sin(t * PI);
  vec2 eixo = b - a;
  vec2 normal = vec2(-eixo.y, eixo.x) / max(length(eixo), 1.0);
  vec2 redemoinho = vec2(sin(s * 41.0 + uTempo * 0.7 + t * 7.0), cos(s * 29.0 + uTempo * 0.6 + t * 6.0));
  vec2 p = mix(a, b, t);
  p += redemoinho * arco * (45.0 + aSem.z * 120.0);
  p += normal * arco * (sin(t * 6.2831 + s * 3.0) * 150.0 + (aSem.w - 0.5) * 160.0);
  p += vec2(sin(uTempo * 1.3 + s * 90.0), cos(uTempo * 1.1 + s * 70.0)) * (0.8 + aSem.z * 1.6);

  // entrada: a poeira vem de longe e condensa na forma
  float e = smoothstep(s * 0.5, s * 0.5 + 0.5, uEntrada);
  vec2 longe = vec2(cos(s * 6.2831 * 7.0), sin(s * 6.2831 * 7.0)) * (260.0 + aSem.z * 700.0) + vec2(0.0, -200.0 * aSem.w);
  p += longe * e * e;

  vec2 d = p - uMouse; float l = length(d);
  float raio = exp(-l * l / (7000.0 + aSem.z * 9000.0));
  vec2 dir = d / max(l, 1.0);
  vec2 desl = (dir * (40.0 + aSem.w * 70.0) + vec2(-dir.y, dir.x) * (aSem.z - 0.3) * 90.0) * raio;
  float dt = uTempo - uPulso.z; vec2 dp = p - uPulso.xy; float lp = length(dp);
  float onda = exp(-pow(lp - dt * 560.0, 2.0) / 6000.0) * exp(-dt * 1.4) * step(0.0, dt);
  desl += dp / max(lp, 1.0) * onda * 120.0;
  p += desl;

  float solta = smoothstep(2.0, 26.0, length(desl));
  float forma = mix(1.0 - uOpA, 1.0 - uOpB, t);
  vAlfa = clamp(max(max(forma, arco * 1.3), max(solta, e * 1.4)), 0.0, 1.0);
  vCor = mix(aCorA, aCorB, t) * (0.6 + arco * 0.5 + solta * 0.4 + e * 0.6);

  gl_PointSize = aSem.y * uDpr * (1.0 + arco * 0.9 + solta * 0.6 + e);
  vec2 clip = p / uRes * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
}`

const FRAG = `
precision mediump float;
varying vec3 vCor; varying float vAlfa;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = dot(c, c) * 4.0;
  float a = exp(-d * 3.5) * vAlfa;
  if (a < 0.01) discard;
  gl_FragColor = vec4(vCor * a, a);
}`

interface Forma { buffer: WebGLBuffer; el: HTMLElement }

const aleat = Math.random

async function amostrar(img: HTMLImageElement, n: number) {
  if (!img.complete) await img.decode().catch(() => undefined)
  const w = 180, h = Math.max(1, Math.round((img.naturalHeight / img.naturalWidth) * w))
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d', { willReadFrequently: true })!
  g.drawImage(img, 0, 0, w, h)
  const px = g.getImageData(0, 0, w, h).data
  const pesos = new Float32Array(w * h)
  let soma = 0
  for (let i = 0; i < w * h; i++) {
    const a = px[i * 4 + 3] / 255
    const lum = (px[i * 4] + px[i * 4 + 1] + px[i * 4 + 2]) / 765
    soma += a > 0.18 ? a ** 1.6 * (0.25 + lum) : 0
    pesos[i] = soma
  }
  const dados = new Float32Array(n * 5)
  for (let k = 0; k < n; k++) {
    const alvo = aleat() * soma
    let lo = 0, hi = w * h - 1
    while (lo < hi) { const m = (lo + hi) >> 1; pesos[m] < alvo ? (lo = m + 1) : (hi = m) }
    const x = lo % w, y = (lo / w) | 0
    dados.set([(x + aleat()) / w, (y + aleat()) / h,
      Math.min(1, (px[lo * 4] / 255) ** 0.8 * 1.15), Math.min(1, (px[lo * 4 + 1] / 255) ** 0.8 * 1.15), Math.min(1, (px[lo * 4 + 2] / 255) ** 0.8 * 1.15)], k * 5)
  }
  return dados
}

const suave = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

export function iniciarMagia(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true })
  if (!gl) return { montar: async () => {}, pulso: () => {} }

  const shader = (tipo: number, src: string) => { const s = gl.createShader(tipo)!; gl.shaderSource(s, src); gl.compileShader(s); return s }
  const prog = gl.createProgram()!
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  gl.useProgram(prog)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE)

  const loc = (n: string) => gl.getUniformLocation(prog, n)
  const u = Object.fromEntries(['uRectA', 'uRectB', 'uRes', 'uMouse', 'uPulso', 'uT', 'uTempo', 'uDpr', 'uOpA', 'uOpB', 'uEntrada'].map((n) => [n, loc(n)]))
  const at = Object.fromEntries(['aUvA', 'aCorA', 'aUvB', 'aCorB', 'aSem'].map((n) => [n, gl.getAttribLocation(prog, n)]))
  Object.values(at).forEach((a) => gl.enableVertexAttribArray(a))

  const leve = () => document.documentElement.classList.contains('leve') || innerWidth < 760
  let N = 0
  const sementes = gl.createBuffer()!
  const prepararSementes = () => {
    N = leve() ? 3200 : 7500
    const d = new Float32Array(N * 4)
    for (let i = 0; i < N; i++) {
      const estrela = aleat() < 0.025
      d.set([aleat(), estrela ? 5 + aleat() * 4 : 1.2 + aleat() * 2.2, aleat(), aleat()], i * 4)
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, sementes)
    gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW)
  }

  let formas: Forma[] = []
  let geracao = 0
  let mouse = [-9999, -9999], pulso = [-9999, -9999, -99], entradaIni = 0
  let dpr = 1, rodando = false, ativo = false
  const t0 = performance.now()
  const tempo = () => (performance.now() - t0) / 1000

  const medir = () => {
    dpr = Math.min(devicePixelRatio || 1, 2)
    canvas.width = Math.round(innerWidth * dpr)
    canvas.height = Math.round(innerHeight * dpr)
    gl.viewport(0, 0, canvas.width, canvas.height)
  }

  const ligar = (buf: WebGLBuffer, uv: number, cor: number) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 20, 0)
    gl.vertexAttribPointer(cor, 3, gl.FLOAT, false, 20, 8)
  }

  // progresso entre o estágio k e o k+1: começa quando o centro do k cruza o meio da tela
  // (ou logo no primeiro scroll, se já estiver acima) e termina com o k+1 centralizado
  const estado = () => {
    const vh = innerHeight, y = scrollY
    const fins = formas.map((f) => { const r = f.el.getBoundingClientRect(); return r.top + y + r.height / 2 - vh * 0.5 })
    for (let k = 0; k < formas.length - 1; k++) {
      const ini = Math.max(0, fins[k]) + vh * 0.04
      const fim = Math.max(ini + 1, fins[k + 1])
      if (y < fim || k === formas.length - 2) return { k, p: Math.min(1, Math.max(0, (y - ini) / (fim - ini))) }
    }
    return { k: 0, p: 0 }
  }

  const quadro = () => {
    if (!rodando) return
    requestAnimationFrame(quadro)
    if (formas.length < 2 || !ativo) return
    const { k, p } = estado()
    const A = formas[k], B = formas[k + 1]
    const ra = A.el.getBoundingClientRect(), rb = B.el.getBoundingClientRect()
    const agora = tempo()
    const entrada = entradaIni ? 1 - suave(0, 2.6, agora - entradaIni) : 0
    const opA = (1 - suave(0, 0.22, p)) * (1 - suave(0.15, 0.9, entrada))
    const opB = suave(0.8, 1, p)
    formas.forEach((f, i) => (f.el.style.opacity = i === k ? String(opA) : i === k + 1 ? String(opB) : i < k ? '0' : ''))

    const perto = (r: DOMRect) => mouse[0] > r.left - 120 && mouse[0] < r.right + 120 && mouse[1] > r.top - 120 && mouse[1] < r.bottom + 120
    const pulsando = agora - pulso[2] < 3
    gl.clear(gl.COLOR_BUFFER_BIT)
    if (p === 0 && !entrada && !pulsando && !perto(ra)) return
    if (p === 1 && !pulsando && !perto(rb)) return

    gl.uniform4f(u.uRectA, ra.left, ra.top, ra.width, ra.height)
    gl.uniform4f(u.uRectB, rb.left, rb.top, rb.width, rb.height)
    gl.uniform2f(u.uRes, innerWidth, innerHeight)
    gl.uniform2f(u.uMouse, mouse[0], mouse[1])
    gl.uniform3f(u.uPulso, pulso[0], pulso[1], pulso[2])
    gl.uniform1f(u.uT, p)
    gl.uniform1f(u.uTempo, agora)
    gl.uniform1f(u.uDpr, dpr)
    gl.uniform1f(u.uOpA, opA)
    gl.uniform1f(u.uOpB, opB)
    gl.uniform1f(u.uEntrada, entrada)
    ligar(A.buffer, at.aUvA, at.aCorA)
    ligar(B.buffer, at.aUvB, at.aCorB)
    gl.bindBuffer(gl.ARRAY_BUFFER, sementes)
    gl.vertexAttribPointer(at.aSem, 4, gl.FLOAT, false, 16, 0)
    gl.drawArrays(gl.POINTS, 0, N)
  }

  addEventListener('resize', medir, { passive: true })
  addEventListener('pointermove', (e) => (mouse = [e.clientX, e.clientY]), { passive: true })
  document.addEventListener('pointerleave', () => (mouse = [-9999, -9999]))
  document.addEventListener('visibilitychange', () => {
    rodando = !document.hidden && ativo
    if (rodando) requestAnimationFrame(quadro)
  })
  medir()

  return {
    async montar(elementos: (HTMLElement | null)[], comEntrada: number) {
      const minha = ++geracao
      formas.forEach((f) => (f.el.style.opacity = ''))
      formas.forEach((f) => gl.deleteBuffer(f.buffer))
      formas = []
      ativo = false
      gl.clear(gl.COLOR_BUFFER_BIT)
      const els = elementos.filter((e): e is HTMLElement => !!e)
      if (reduzMovimento.matches || els.length < 2) return
      prepararSementes()
      const dados = await Promise.all(els.map((el) => amostrar(el.querySelector('img') ?? (el as HTMLImageElement), N)))
      if (minha !== geracao) return
      formas = dados.map((d, i) => {
        const buffer = gl.createBuffer()!
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
        gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW)
        return { buffer, el: els[i] }
      })
      entradaIni = comEntrada >= 0 ? tempo() + comEntrada : 0
      ativo = true
      if (!rodando && !document.hidden) (rodando = true), requestAnimationFrame(quadro)
    },
    pulso(x: number, y: number) { pulso = [x, y, tempo()] },
  }
}
