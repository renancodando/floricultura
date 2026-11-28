import { loja } from '../dados/loja'
import { icone, ponteiroFino, reduzMovimento } from '../util/util'

// granulação de película: textura gerada uma vez em runtime, animada só com background-position (barato)
export function iniciarGrao() {
  const c = document.createElement('canvas')
  c.width = c.height = 180
  const g = c.getContext('2d')!
  const dados = g.createImageData(180, 180)
  for (let i = 0; i < dados.data.length; i += 4) {
    const v = Math.random() * 255
    dados.data[i] = dados.data[i + 1] = dados.data[i + 2] = v
    dados.data[i + 3] = 26
  }
  g.putImageData(dados, 0, 0)
  const grao = document.createElement('div')
  grao.id = 'grao'
  grao.setAttribute('aria-hidden', 'true')
  grao.style.backgroundImage = `url(${c.toDataURL()})`
  document.body.append(grao)
}

// abertura: logo se desenha, nome surge, pétalas explodem e a cortina abre em círculo
export function abertura(explodir: (x: number, y: number, n: number, f: number) => void) {
  if (reduzMovimento.matches) return false
  try { if (sessionStorage.getItem('cantinho-das-flores:abertura')) return false; sessionStorage.setItem('cantinho-das-flores:abertura', '1') } catch { /* sem storage, mostra mesmo */ }
  const el = document.createElement('div')
  el.className = 'abertura'
  el.innerHTML = `<div class="abertura__miolo">${icone('tulipa', 'abertura__logo')}<p class="abertura__nome">${[...loja.nome].map((l, i) => `<span style="--i:${i}">${l}</span>`).join('')}</p><small>${loja.segmento}</small></div>`
  document.body.append(el)
  document.documentElement.classList.add('abrindo')
  const sair = () => {
    if (el.classList.contains('saindo')) return
    el.classList.add('saindo')
    document.documentElement.classList.remove('abrindo')
    explodir(innerWidth / 2, innerHeight / 2, 26, 1.3)
    setTimeout(() => el.remove(), 1100)
  }
  el.addEventListener('click', sair)
  setTimeout(sair, 2100)
  return true
}

// botões magnéticos: puxam levemente em direção ao cursor
export function iniciarMagnetismo() {
  if (!ponteiroFino.matches) return
  let ativo: HTMLElement | null = null
  let ev: PointerEvent | null = null
  let agendado = false
  const aplicar = () => {
    agendado = false
    if (!ativo || !ev || reduzMovimento.matches) return
    const r = ativo.getBoundingClientRect()
    const x = (ev.clientX - (r.left + r.width / 2)) / r.width
    const y = (ev.clientY - (r.top + r.height / 2)) / r.height
    ativo.style.translate = `${x * 10}px ${y * 8}px`
    ativo.style.setProperty('--bx', `${(x + 0.5) * 100}%`)
  }
  document.addEventListener('pointerover', (e) => {
    const el = (e.target as Element).closest<HTMLElement>('.botao, .pilula-whats, .pilula, .produto__carrinho')
    if (el === ativo) return
    if (ativo) ativo.style.translate = ''
    ativo = el
  })
  document.addEventListener('pointermove', (e) => {
    if (!ativo) return
    ev = e
    if (!agendado) (agendado = true), requestAnimationFrame(aplicar)
  }, { passive: true })
}

export function ondaClique(e: MouseEvent) {
  const alvo = (e.target as Element).closest<HTMLElement>('.botao, .chip, .aba, .pilula, .pag')
  if (!alvo || reduzMovimento.matches) return
  const r = alvo.getBoundingClientRect()
  const onda = document.createElement('span')
  onda.className = 'onda'
  const d = Math.max(r.width, r.height) * 2.2
  Object.assign(onda.style, { width: `${d}px`, height: `${d}px`, left: `${e.clientX - r.left - d / 2}px`, top: `${e.clientY - r.top - d / 2}px` })
  alvo.append(onda)
  setTimeout(() => onda.remove(), 700)
}

export const centro = (el: Element) => {
  const r = el.getBoundingClientRect()
  return [r.left + r.width / 2, r.top + r.height / 2] as const
}

// RNCWEB
