import { reduzMovimento } from '../util/util'

// Motor de atmosfera: pétalas com rotação 3D real (projeção ortográfica de um plano = transform afim,
// então dá pra fazer no canvas 2D sem WebGL), 3 camadas de profundidade com desfoque, bokeh, brasas,
// vento com rajadas e explosões. Qualidade se ajusta sozinha se o FPS cair.

interface Petala {
  x: number; y: number; z: number; vx: number; vy: number
  rx: number; ry: number; rz: number; wx: number; wy: number; wz: number
  sprite: number; fase: number; vida: number; gravidade: number
}
interface Luz { x: number; y: number; z: number; vx: number; vy: number; fase: number; r: number; brasa: boolean }

const paletas = {
  rosa: { petalas: [['#ffd3de', '#ff7c9e', '#b81f4b'], ['#ffc2d1', '#f25a83', '#9d1640'], ['#ffe1e8', '#ff98b3', '#c93a63'], ['#ffb3c4', '#e8456f', '#8a1035']], luz: '255,120,160', brasa: '255,190,170' },
  ouro: { petalas: [['#ff9a9a', '#d61a35', '#5e0410'], ['#ffb39b', '#c8283a', '#6b0811'], ['#ff8f8f', '#b5122a', '#4f030c'], ['#ffd29a', '#e3a04a', '#7a4a10']], luz: '240,175,95', brasa: '255,210,150' },
}

const TAM = 96

function contornoPetala(g: CanvasRenderingContext2D) {
  g.beginPath()
  g.moveTo(48, 90)
  g.bezierCurveTo(18, 80, 2, 46, 13, 22)
  g.bezierCurveTo(21, 5, 40, 4, 48, 15)
  g.bezierCurveTo(56, 4, 75, 5, 83, 22)
  g.bezierCurveTo(94, 46, 78, 80, 48, 90)
  g.closePath()
}

function spritePetala([claro, medio, escuro]: string[], desfoque: number) {
  const c = document.createElement('canvas')
  c.width = c.height = TAM
  const g = c.getContext('2d')!
  if (desfoque) g.filter = `blur(${desfoque}px)`
  contornoPetala(g)
  const rad = g.createRadialGradient(46, 34, 2, 48, 46, 62)
  rad.addColorStop(0, claro)
  rad.addColorStop(0.45, medio)
  rad.addColorStop(1, escuro)
  g.fillStyle = rad
  g.fill()
  g.save()
  g.clip()
  // base clarinha, como pétala de rosa de verdade
  const base = g.createLinearGradient(48, 92, 48, 60)
  base.addColorStop(0, 'rgba(255,240,215,.55)')
  base.addColorStop(1, 'rgba(255,240,215,0)')
  g.fillStyle = base
  g.fillRect(0, 0, TAM, TAM)
  // nervuras
  g.strokeStyle = 'rgba(255,255,255,.09)'
  g.lineWidth = 1
  for (let i = -3; i <= 3; i++) {
    g.beginPath()
    g.moveTo(48, 88)
    g.quadraticCurveTo(48 + i * 7, 55, 48 + i * 11, 14 + Math.abs(i) * 4)
    g.stroke()
  }
  // dobra iluminada perto da borda
  g.fillStyle = 'rgba(255,255,255,.22)'
  g.beginPath()
  g.ellipse(32, 30, 7, 17, -0.45, 0, Math.PI * 2)
  g.fill()
  // sombra interna na borda (translucidez)
  g.shadowColor = 'rgba(40,0,10,.6)'
  g.shadowBlur = 10
  g.lineWidth = 6
  g.strokeStyle = 'rgba(40,0,10,.35)'
  contornoPetala(g)
  g.stroke()
  g.restore()
  g.lineWidth = 1.2
  g.strokeStyle = 'rgba(255,225,232,.35)'
  contornoPetala(g)
  g.stroke()
  return c
}

function spriteSombra(desfoque: number) {
  const c = document.createElement('canvas')
  c.width = c.height = TAM
  const g = c.getContext('2d')!
  if (desfoque) g.filter = `blur(${desfoque}px)`
  contornoPetala(g)
  g.fillStyle = '#16020a'
  g.fill()
  return c
}

function spriteLuz(rgb: string, nucleo: number) {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  r.addColorStop(0, `rgba(255,248,240,${nucleo})`)
  r.addColorStop(0.2, `rgba(${rgb},${nucleo * 0.8})`)
  r.addColorStop(0.55, `rgba(${rgb},.12)`)
  r.addColorStop(1, `rgba(${rgb},0)`)
  g.fillStyle = r
  g.fillRect(0, 0, 64, 64)
  return c
}

const aleat = (a: number, b: number) => a + Math.random() * (b - a)

export function iniciarPetalas(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!
  let nitidas: HTMLCanvasElement[] = [], borradas: HTMLCanvasElement[] = []
  let sombra: HTMLCanvasElement, sombraBorrada: HTMLCanvasElement, bokeh: HTMLCanvasElement, brasa: HTMLCanvasElement
  let petalas: Petala[] = [], extras: Petala[] = [], luzes: Luz[] = []
  const rastro: { x: number; y: number; vx: number; vy: number; vida: number; tam: number }[] = []
  let ultimoRastro = [0, 0]
  let w = 0, h = 0, dpr = 1, rodando = false, ultimo = 0, alvo = 0, qualidade = 1
  let lentos = 0, amostras = 0
  const vento = { base: 0, rajada: 0, alvoRajada: 0, proxima: 4000, mx: -999, my: -999, mvx: 0, mvy: 0 }

  const novaPetala = (topo: boolean): Petala => {
    const z = Math.random() < 0.12 ? aleat(1.05, 1.4) : Math.random() < 0.35 ? aleat(0.2, 0.45) : aleat(0.5, 0.95)
    return {
      x: aleat(-40, w + 40), y: topo ? aleat(-120, -30) : aleat(0, h), z,
      vx: aleat(-0.3, 0.3), vy: aleat(0.3, 0.8),
      rx: aleat(0, 6.28), ry: aleat(0, 6.28), rz: aleat(0, 6.28),
      wx: aleat(-0.03, 0.03), wy: aleat(-0.045, 0.045), wz: aleat(-0.02, 0.02),
      sprite: Math.floor(Math.random() * 4), fase: aleat(0, 6.28), vida: Infinity, gravidade: 0,
    }
  }
  const novaLuz = (brasa: boolean): Luz => ({
    x: aleat(0, w), y: brasa ? aleat(h * 0.5, h + 40) : aleat(0, h), z: aleat(0.3, 1.3),
    vx: aleat(-0.15, 0.15), vy: brasa ? aleat(-0.7, -0.25) : aleat(-0.12, 0.12), fase: aleat(0, 6.28),
    r: brasa ? aleat(0.12, 0.3) : aleat(0.9, 2.4), brasa,
  })

  const medir = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5)
    w = innerWidth
    h = innerHeight
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    alvo = Math.round(Math.min(46, Math.max(12, (w * h) / 30000)) * (navigator.hardwareConcurrency <= 4 ? 0.6 : 1) * qualidade)
    while (petalas.length < alvo) petalas.push(novaPetala(false))
    petalas.length = alvo
    const nLuzes = Math.round(alvo * 0.55)
    while (luzes.length < nLuzes) luzes.push(novaLuz(luzes.length % 2 === 0))
    luzes.length = nLuzes
  }

  const desenharPetala = (p: Petala, t: number) => {
    const cx = Math.cos(p.rx), sx = Math.sin(p.rx), cy = Math.cos(p.ry), sy = Math.sin(p.ry), cz = Math.cos(p.rz), sz = Math.sin(p.rz)
    const r00 = cz * cy, r01 = cz * sy * sx - sz * cx, r10 = sz * cy, r11 = sz * sy * sx + cz * cx
    const r02 = cz * sy * cx + sz * sx, r22 = cy * cx
    // arrasto aerodinâmico: pétala de frente cai devagar e plana pro lado em que está inclinada
    const deitada = Math.abs(r22)
    p.vy += ((0.35 + (1 - deitada) * 0.9) * (0.45 + p.z * 0.75) - p.vy) * 0.03 + p.gravidade
    p.vx += r02 * 0.025 * deitada
    const esc = (0.16 + p.z * 0.3) * dpr
    const frente = p.z > 1.02
    const s = frente ? borradas[p.sprite] : nitidas[p.sprite]
    const alfa = frente ? 0.5 : p.z < 0.45 ? 0.42 + p.z * 0.4 : 0.92
    ctx.setTransform(esc * r00, esc * r10, esc * r01, esc * r11, p.x * dpr, p.y * dpr)
    ctx.globalAlpha = alfa * Math.min(1, p.vida / 40)
    ctx.drawImage(s, -TAM / 2, -TAM / 2)
    // lado de trás e quina recebem menos luz
    const escuro = (1 - deitada) * 0.55 + (r22 < 0 ? 0.18 : 0) + (p.z < 0.45 ? 0.25 : 0)
    if (escuro > 0.04) {
      ctx.globalAlpha = alfa * escuro
      ctx.drawImage(frente ? sombraBorrada : sombra, -TAM / 2, -TAM / 2)
    }
    // brilho especular quando a face bate de frente pra "câmera"
    if (deitada > 0.9 && !frente) {
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = (deitada - 0.9) * 2.2 * (0.6 + 0.4 * Math.sin(t * 0.002 + p.fase))
      ctx.drawImage(s, -TAM / 2, -TAM / 2)
      ctx.globalCompositeOperation = 'source-over'
    }
  }

  const mover = (p: Petala, dt: number, t: number) => {
    const ondas = Math.sin(t * 0.00031 + p.y * 0.0045 + p.fase) * 0.35 + Math.sin(t * 0.0011 + p.x * 0.003) * 0.15
    const forca = (vento.base + ondas + vento.rajada) * (0.4 + p.z * 0.7)
    const dx = p.x - vento.mx, dy = p.y - vento.my, d2 = dx * dx + dy * dy
    if (d2 < 22000) {
      const f = 1 - d2 / 22000, d = Math.sqrt(d2) + 1
      p.vx += (dx / d) * f * 0.5 + vento.mvx * f * 0.05
      p.vy += (dy / d) * f * 0.35 + vento.mvy * f * 0.04
      p.wy += f * 0.004 * Math.sign(vento.mvx || 1)
    }
    p.vx += (forca - p.vx) * 0.02
    p.x += p.vx * dt
    p.y += p.vy * dt
    const turbulencia = 1 + Math.abs(vento.rajada) * 0.8
    p.rx += p.wx * dt * turbulencia
    p.ry += (p.wy + Math.sin(t * 0.0015 + p.fase) * 0.012) * dt * turbulencia
    p.rz += p.wz * dt
    p.wy *= 0.999
  }

  const quadro = (t: number) => {
    if (!rodando) return
    const bruto = t - ultimo
    const dt = Math.min(3, bruto / 16.67 || 1)
    ultimo = t
    // qualidade adaptativa: 45 quadros lentos seguidos e corto partícula
    if (++amostras > 30) {
      lentos = bruto > 24 ? lentos + 1 : Math.max(0, lentos - 1)
      if (lentos > 45 && qualidade > 0.4) {
        qualidade -= 0.2
        lentos = 0
        medir()
        if (qualidade < 0.7) document.documentElement.classList.add('leve')
      }
    }
    if ((vento.proxima -= bruto) < 0) {
      vento.alvoRajada = aleat(-2.2, 2.2)
      vento.proxima = aleat(6000, 13000)
      setTimeout(() => (vento.alvoRajada = 0), aleat(1200, 2600))
    }
    vento.rajada += (vento.alvoRajada - vento.rajada) * 0.012 * dt
    vento.base = Math.sin(t * 0.00007) * 0.25
    vento.mvx *= 0.9
    vento.mvy *= 0.9

    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // luzes: bokeh ao fundo e brasas subindo, somadas em modo aditivo
    ctx.globalCompositeOperation = 'lighter'
    for (const l of luzes) {
      l.fase += 0.02 * dt
      l.x += (l.vx + Math.sin(l.fase * 0.5) * 0.2 + vento.rajada * 0.15) * dt
      l.y += l.vy * dt
      if (l.y < -40 || l.y > h + 60 || l.x < -60 || l.x > w + 60) Object.assign(l, novaLuz(l.brasa), l.brasa ? { y: h + 20 } : {})
      const piscar = l.brasa ? 0.35 + 0.65 * Math.abs(Math.sin(l.fase * 2.3)) : 0.5 + 0.5 * Math.sin(l.fase * 0.6)
      const tam = (l.brasa ? 64 * l.r : 64 * l.r * (0.5 + l.z * 0.6)) * dpr
      ctx.globalAlpha = (l.brasa ? 0.9 : 0.1 + l.z * 0.06) * piscar
      ctx.drawImage(l.brasa ? brasa : bokeh, l.x * dpr - tam / 2, l.y * dpr - tam / 2, tam, tam)
    }
    // rastro de faíscas do cursor: tipo pó de fada, some em ~1s
    for (let i = rastro.length - 1; i >= 0; i--) {
      const f = rastro[i]
      f.vida -= dt
      if (f.vida <= 0) { rastro.splice(i, 1); continue }
      f.vy += 0.03 * dt
      f.x += f.vx * dt
      f.y += f.vy * dt
      const v = f.vida / 60
      const tam = f.tam * (0.4 + v * 0.6) * dpr
      ctx.globalAlpha = Math.min(1, v * 1.4)
      ctx.drawImage(brasa, f.x * dpr - tam / 2, f.y * dpr - tam / 2, tam, tam)
    }
    ctx.globalCompositeOperation = 'source-over'

    for (const p of petalas) {
      mover(p, dt, t)
      if (p.y > h + 60 || p.x < -90 || p.x > w + 90) Object.assign(p, novaPetala(true), p.x > w + 90 ? { x: -40, y: aleat(0, h * 0.6) } : p.x < -90 ? { x: w + 40, y: aleat(0, h * 0.6) } : {})
      desenharPetala(p, t)
    }
    for (let i = extras.length - 1; i >= 0; i--) {
      const p = extras[i]
      mover(p, dt, t)
      p.vx *= 0.985
      p.vida -= dt
      if (p.vida <= 0 || p.y > h + 60) { extras.splice(i, 1); continue }
      desenharPetala(p, t)
    }
    requestAnimationFrame(quadro)
  }

  const ligar = () => {
    if (rodando || reduzMovimento.matches || document.hidden || !sombra) return
    rodando = true
    ultimo = performance.now()
    requestAnimationFrame(quadro)
  }
  const desligar = () => { rodando = false }

  addEventListener('resize', medir, { passive: true })
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return
    if (vento.mx > -900) { vento.mvx = e.clientX - vento.mx; vento.mvy = e.clientY - vento.my }
    const dx = e.clientX - ultimoRastro[0], dy = e.clientY - ultimoRastro[1]
    if (dx * dx + dy * dy > 90 && !reduzMovimento.matches && brasa) {
      ultimoRastro = [e.clientX, e.clientY]
      for (let i = 0; i < 2; i++) rastro.push({ x: e.clientX + aleat(-4, 4), y: e.clientY + aleat(-4, 4), vx: aleat(-0.6, 0.6) - dx * 0.02, vy: aleat(-0.9, 0.2), vida: aleat(35, 60), tam: aleat(8, 22) })
      if (rastro.length > 120) rastro.splice(0, rastro.length - 120)
      ligar()
    }
    vento.mx = e.clientX
    vento.my = e.clientY
  }, { passive: true })
  document.addEventListener('pointerleave', () => (vento.mx = vento.my = -999))
  document.addEventListener('visibilitychange', () => (document.hidden ? desligar() : ligar()))
  reduzMovimento.addEventListener('change', () => (reduzMovimento.matches ? (desligar(), ctx.clearRect(0, 0, canvas.width, canvas.height)) : ligar()))

  return {
    tema(nome: keyof typeof paletas) {
      const p = paletas[nome]
      nitidas = p.petalas.map((c) => spritePetala(c, 0))
      borradas = p.petalas.map((c) => spritePetala(c, 5))
      sombra = spriteSombra(0)
      sombraBorrada = spriteSombra(5)
      bokeh = spriteLuz(p.luz, 0.5)
      brasa = spriteLuz(p.brasa, 1)
      if (!w) medir()
      ligar()
    },
    // chuva de pétalas saindo de um ponto (botões, sacola, abertura)
    explodir(x: number, y: number, n = 16, forca = 1) {
      if (reduzMovimento.matches) return
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + aleat(-0.3, 0.3)
        const v = aleat(2.5, 6.5) * forca
        extras.push({
          ...novaPetala(false), x, y, z: aleat(0.55, 1), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2.5 * forca,
          wx: aleat(-0.12, 0.12), wy: aleat(-0.16, 0.16), wz: aleat(-0.08, 0.08), vida: aleat(110, 190), gravidade: 0.012,
        })
      }
      if (extras.length > 90) extras.splice(0, extras.length - 90)
      ligar()
    },
  }
}
// RNCWEB
