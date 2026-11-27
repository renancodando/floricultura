import { reduzMovimento } from '../util/util'

// Pétalas e faíscas num canvas só. Sprites pré-renderizados + transform por partícula,
// sem shadowBlur no loop (que é o que mata FPS em celular fraco).

interface Particula { x: number; y: number; vx: number; vy: number; giro: number; vg: number; fase: number; esc: number; sprite: number; faisca: boolean }

const paletas = {
  rosa: [['#ffb3c6', '#ff6d93', '#c2264f'], ['#ffd0dc', '#ff8fab', '#d63862'], ['#ff9fb6', '#e84a74', '#8e1238']],
  ouro: [['#ff8a8a', '#d11f35', '#6e0612'], ['#ffb08a', '#e0413f', '#7a0d16'], ['#ffd59a', '#e8a64b', '#8a5412']],
}

function criarSprite(cores: string[], faisca: boolean) {
  const c = document.createElement('canvas')
  const s = faisca ? 24 : 48
  c.width = c.height = s
  const g = c.getContext('2d')!
  if (faisca) {
    const r = g.createRadialGradient(12, 12, 0, 12, 12, 12)
    r.addColorStop(0, 'rgba(255,240,220,1)')
    r.addColorStop(0.25, cores[1] + 'cc')
    r.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = r
    g.fillRect(0, 0, s, s)
    return c
  }
  const grad = g.createLinearGradient(0, 4, 0, 44)
  grad.addColorStop(0, cores[0])
  grad.addColorStop(0.55, cores[1])
  grad.addColorStop(1, cores[2])
  g.fillStyle = grad
  g.beginPath()
  g.moveTo(24, 44)
  g.bezierCurveTo(4, 34, 6, 8, 24, 4)
  g.bezierCurveTo(42, 8, 44, 34, 24, 44)
  g.fill()
  g.globalCompositeOperation = 'source-atop'
  g.fillStyle = 'rgba(255,255,255,.28)'
  g.beginPath()
  g.ellipse(19, 18, 5, 11, -0.3, 0, Math.PI * 2)
  g.fill()
  return c
}

export function iniciarPetalas(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d', { alpha: true })!
  let sprites: HTMLCanvasElement[] = []
  let parts: Particula[] = []
  let w = 0, h = 0, dpr = 1, rodando = false, ultimo = 0, quadro = 0
  const vento = { x: 0, y: 0, px: -999, py: -999, vx: 0 }

  const nova = (topo: boolean): Particula => {
    const faisca = Math.random() < 0.3
    return {
      x: Math.random() * w, y: topo ? -30 - Math.random() * h * 0.3 : Math.random() * h,
      vx: (Math.random() - 0.5) * 0.3, vy: faisca ? -(0.1 + Math.random() * 0.25) : 0.35 + Math.random() * 0.55,
      giro: Math.random() * Math.PI * 2, vg: (Math.random() - 0.5) * 0.03, fase: Math.random() * Math.PI * 2,
      esc: faisca ? 0.3 + Math.random() * 0.5 : 0.28 + Math.random() * 0.42, sprite: Math.floor(Math.random() * 3) + (faisca ? 3 : 0), faisca,
    }
  }

  const medir = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5)
    w = innerWidth
    h = innerHeight
    canvas.width = w * dpr
    canvas.height = h * dpr
    const alvo = Math.round(Math.min(34, Math.max(10, (w * h) / 42000)) * (navigator.hardwareConcurrency <= 4 ? 0.6 : 1))
    while (parts.length < alvo) parts.push(nova(false))
    parts.length = alvo
  }

  const passo = (t: number) => {
    if (!rodando) return
    const dt = Math.min(3, (t - ultimo) / 16.67 || 1)
    ultimo = t
    quadro++
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    vento.vx *= 0.94
    for (const p of parts) {
      p.fase += 0.012 * dt
      const dx = p.x - vento.px, dy = p.y - vento.py
      const d2 = dx * dx + dy * dy
      if (d2 < 16000) {
        const f = (1 - d2 / 16000) * 0.6
        p.vx += (dx / Math.sqrt(d2 + 1)) * f
        p.vy += (dy / Math.sqrt(d2 + 1)) * f * 0.5
      }
      p.vx = p.vx * 0.985 + vento.vx * 0.002
      p.x += (p.vx + Math.sin(p.fase) * 0.45) * dt
      p.y += p.vy * dt
      p.giro += p.vg * dt
      if (!p.faisca) p.vy += (0.5 - p.vy) * 0.01
      if (p.y > h + 40 || p.y < -60 || p.x < -60 || p.x > w + 60) Object.assign(p, nova(!p.faisca), p.faisca ? { y: h + 20 } : {})
      const s = sprites[p.sprite]
      const vira = p.faisca ? 1 : Math.cos(p.fase * 2.2)
      const a = p.faisca ? 0.35 + 0.45 * Math.abs(Math.sin(p.fase * 3 + quadro * 0.02)) : 0.85
      ctx.globalAlpha = a
      ctx.setTransform(p.esc * vira * dpr, 0, 0, p.esc * dpr, p.x * dpr, p.y * dpr)
      ctx.rotate(p.giro)
      ctx.drawImage(s, -s.width / 2, -s.height / 2)
    }
    requestAnimationFrame(passo)
  }

  const ligar = () => {
    if (rodando || reduzMovimento.matches || document.hidden) return
    rodando = true
    ultimo = performance.now()
    requestAnimationFrame(passo)
  }
  const desligar = () => { rodando = false }

  addEventListener('resize', medir, { passive: true })
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return
    vento.vx += e.clientX - (vento.px < -900 ? e.clientX : vento.px)
    vento.px = e.clientX
    vento.py = e.clientY
  }, { passive: true })
  document.addEventListener('visibilitychange', () => (document.hidden ? desligar() : ligar()))
  reduzMovimento.addEventListener('change', () => (reduzMovimento.matches ? (desligar(), ctx.clearRect(0, 0, canvas.width, canvas.height)) : ligar()))

  return {
    tema(nome: keyof typeof paletas) {
      sprites = [...paletas[nome].map((c) => criarSprite(c, false)), ...paletas[nome].map((c) => criarSprite(c, true))]
      if (!w) medir()
      ligar()
    },
  }
}
// RNCWEB
