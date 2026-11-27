import { $, $$, ponteiroFino, reduzMovimento } from '../util/util'

const observador = new IntersectionObserver((entradas) => {
  for (const e of entradas) {
    if (!e.isIntersecting) continue
    e.target.classList.add('visivel')
    observador.unobserve(e.target)
  }
}, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 })

export function revelar(raiz: ParentNode) {
  $$('[data-revelar]', raiz).forEach((el) => observador.observe(el))
}

// tilt 3D com brilho seguindo o mouse: escreve só CSS vars, uma vez por frame
export function iniciarInclinacao() {
  if (!ponteiroFino.matches) return
  let alvo: HTMLElement | null = null
  let ev: PointerEvent | null = null
  let agendado = false
  const aplicar = () => {
    agendado = false
    if (!alvo || !ev) return
    const r = alvo.getBoundingClientRect()
    const x = (ev.clientX - r.left) / r.width
    const y = (ev.clientY - r.top) / r.height
    alvo.style.setProperty('--mx', `${x * 100}%`)
    alvo.style.setProperty('--my', `${y * 100}%`)
    alvo.style.setProperty('--ry', `${(x - 0.5) * 10}deg`)
    alvo.style.setProperty('--rx', `${(0.5 - y) * 8}deg`)
  }
  document.addEventListener('pointerover', (e) => {
    const el = (e.target as Element).closest<HTMLElement>('[data-inclinar]')
    if (el === alvo) return
    if (alvo) alvo.classList.remove('inclinando')
    alvo = el
    alvo?.classList.add('inclinando')
  })
  document.addEventListener('pointermove', (e) => {
    if (!alvo || reduzMovimento.matches) return
    ev = e
    if (!agendado) (agendado = true), requestAnimationFrame(aplicar)
  }, { passive: true })
}

// parallax do herói: mouse desloca as camadas por profundidade, rolagem empurra a arte
export function iniciarParalaxe() {
  let mx = 0, my = 0, rol = 0, agendado = false
  const aplicar = () => {
    agendado = false
    const heroi = $('[data-paralaxe]')
    if (!heroi) return
    heroi.style.setProperty('--px', mx.toFixed(3))
    heroi.style.setProperty('--py', my.toFixed(3))
    heroi.style.setProperty('--rol', String(Math.min(rol, 800)))
  }
  const agendar = () => { if (!agendado && !reduzMovimento.matches) (agendado = true), requestAnimationFrame(aplicar) }
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return
    mx = e.clientX / innerWidth - 0.5
    my = e.clientY / innerHeight - 0.5
    agendar()
  }, { passive: true })
  addEventListener('scroll', () => { rol = scrollY; agendar() }, { passive: true })
}

export function iniciarCabecalho() {
  const cab = $('#cabecalho')!
  let ultimo = 0
  const checar = () => {
    const y = scrollY
    cab.classList.toggle('rolado', y > 24)
    cab.classList.toggle('escondido', y > 420 && y > ultimo + 4 && !document.body.classList.contains('menu-aberto'))
    if (y < ultimo - 4 || y < 420) cab.classList.remove('escondido')
    ultimo = y
  }
  addEventListener('scroll', checar, { passive: true })
  checar()
}

export function posicionarIndicador(link?: HTMLElement | null) {
  const nav = $('.nav')
  const ind = $('.nav__indicador')
  if (!nav || !ind) return
  const ativo = link ?? $('.nav a.ativo', nav)
  if (!ativo) return void (ind.style.opacity = '0')
  const a = ativo.getBoundingClientRect()
  const n = nav.getBoundingClientRect()
  ind.style.opacity = '1'
  ind.style.transform = `translateX(${a.left - n.left}px)`
  ind.style.width = `${a.width}px`
}

export function iniciarIndicador() {
  const nav = $('.nav')!
  nav.addEventListener('pointerover', (e) => {
    const a = (e.target as Element).closest<HTMLElement>('.nav > a, .nav__grupo > a')
    if (a) posicionarIndicador(a)
  })
  nav.addEventListener('pointerleave', () => posicionarIndicador())
  addEventListener('resize', () => posicionarIndicador(), { passive: true })
  document.fonts?.ready.then(() => posicionarIndicador())
}

export function iniciarCursor() {
  const brilho = $('#brilho-cursor')
  if (!brilho || !ponteiroFino.matches || reduzMovimento.matches) return
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, rodando = false
  const loop = () => {
    cx += (x - cx) * 0.14
    cy += (y - cy) * 0.14
    brilho.style.transform = `translate3d(${cx}px,${cy}px,0)`
    rodando = Math.abs(x - cx) + Math.abs(y - cy) > 0.5
    if (rodando) requestAnimationFrame(loop)
  }
  addEventListener('pointermove', (e) => {
    x = e.clientX
    y = e.clientY
    brilho.classList.add('ativo')
    if (!rodando) (rodando = true), requestAnimationFrame(loop)
  }, { passive: true })
  document.addEventListener('pointerleave', () => brilho.classList.remove('ativo'))
}

// carrossel em cima de scroll-snap nativo: arrastar, swipe e teclado de graça
export function iniciarCarrossel(raiz: ParentNode): (() => void) | undefined {
  const caixa = $('[data-carrossel]', raiz)
  if (!caixa) return
  const trilho = $('.carrossel__trilho', caixa)!
  const pontos = $('.carrossel__pontos', caixa)!
  const itens = $$('.depo', trilho)
  let paginas = 1, atual = 0, timer = 0

  const montarPontos = () => {
    const visiveis = Math.max(1, Math.round(trilho.clientWidth / itens[0].offsetWidth))
    paginas = itens.length - visiveis + 1
    pontos.innerHTML = Array.from({ length: paginas }, (_, i) => `<button role="tab" aria-label="Depoimento ${i + 1}" data-i="${i}"></button>`).join('')
    marcar()
  }
  const passo = () => itens[1].offsetLeft - itens[0].offsetLeft
  const marcar = () => {
    atual = Math.min(paginas - 1, Math.round(trilho.scrollLeft / passo()))
    $$('button', pontos).forEach((b, i) => b.setAttribute('aria-selected', String(i === atual)))
  }
  const ir = (i: number) => trilho.scrollTo({ left: passo() * ((i + paginas) % paginas), behavior: reduzMovimento.matches ? 'auto' : 'smooth' })
  const tocar = () => { clearInterval(timer); if (!reduzMovimento.matches) timer = window.setInterval(() => ir(atual + 1), 5200) }

  pontos.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button')
    if (b) ir(Number(b.dataset.i)), tocar()
  })
  trilho.addEventListener('scroll', () => requestAnimationFrame(marcar), { passive: true })
  caixa.addEventListener('pointerenter', () => clearInterval(timer))
  caixa.addEventListener('pointerleave', tocar)
  caixa.addEventListener('focusin', () => clearInterval(timer))

  // arrasto com mouse (touch já rola nativo)
  let inicio = -1, base = 0
  trilho.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return
    inicio = e.clientX
    base = trilho.scrollLeft
    trilho.setPointerCapture(e.pointerId)
    trilho.classList.add('arrastando')
  })
  trilho.addEventListener('pointermove', (e) => { if (inicio >= 0) trilho.scrollLeft = base - (e.clientX - inicio) })
  trilho.addEventListener('pointerup', () => {
    if (inicio < 0) return
    inicio = -1
    trilho.classList.remove('arrastando')
    ir(Math.round(trilho.scrollLeft / passo()))
  })

  const ro = new ResizeObserver(montarPontos)
  ro.observe(trilho)
  tocar()
  return () => { clearInterval(timer); ro.disconnect() }
}
// RNCWEB
