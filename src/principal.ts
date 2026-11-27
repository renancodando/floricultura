import '@fontsource/cormorant-garamond/500.css'
import '@fontsource/cormorant-garamond/600.css'
import '@fontsource/cormorant-garamond/500-italic.css'
import '@fontsource-variable/montserrat/wght.css'
import './estilos/principal.scss'

import { loja } from './dados/loja'
import { buscarOcasiao, type Ocasiao } from './dados/ocasioes'
import { porId } from './dados/produtos'
import { adicionar, alternarFavorito, assinar } from './estado'
import { htmlCabecalho, htmlDialogoPrivacidade } from './componentes/estrutura'
import { htmlDialogoEntrega, mascararCep } from './componentes/entrega'
import {
  abrirMontador, alternarPainel, escolher, htmlDialogoMontador, linkMontadorWhats, montadorParaSacola, sincronizar,
} from './componentes/montador'
import { animarParaSacola, htmlGavetaSacola, mudarQtd, renderSacola, tirar } from './componentes/sacola'
import { iniciarPetalas } from './efeitos/petalas'
import { iniciarMagia } from './efeitos/magia'
import { abertura, centro, iniciarGrao, iniciarMagnetismo, ondaClique } from './efeitos/cinema'
import {
  iniciarCabecalho, iniciarCarrossel, iniciarCursor, iniciarInclinacao, iniciarIndicador, iniciarParalaxe,
  posicionarIndicador, revelar,
} from './efeitos/interacoes'
import { htmlInicio } from './paginas/inicio'
import { htmlGradeCatalogo, htmlOcasiao } from './paginas/ocasiao'
import { $, $$, reduzMovimento } from './util/util'

const app = $('#app')!
app.innerHTML = `${htmlCabecalho()}<div id="pagina"></div>${htmlGavetaSacola()}${htmlDialogoMontador()}${htmlDialogoEntrega()}${htmlDialogoPrivacidade()}`
const pagina = $('#pagina')!
const petalas = iniciarPetalas($<HTMLCanvasElement>('#petalas')!)
const magia = iniciarMagia($<HTMLCanvasElement>('#magia')!)
let atrasoEntrada = 0.15

let ocasiaoAtual: Ocasiao | undefined
let limpezas: (() => void)[] = []
let espiao: IntersectionObserver | undefined

history.scrollRestoration = 'manual'

// aparelho modesto já começa no modo leve; o motor de pétalas também liga ele se o FPS cair
const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
if ((nav.deviceMemory ?? 8) <= 3 || navigator.hardwareConcurrency <= 3 || nav.connection?.saveData) document.documentElement.classList.add('leve')

function resolver(url: URL) {
  const caminho = url.pathname.replace(/\/+$/, '') || '/'
  if (caminho === '/') return { tema: 'rosa', layout: 'inicio', html: htmlInicio(), titulo: `${loja.nome} ${loja.segmento} | Mais que flores, sentimentos` }
  const m = caminho.match(/^\/ocasioes(?:\/([\w-]+))?$/)
  const o = m ? buscarOcasiao(m[1]) : undefined
  if (o) return { tema: 'ouro', layout: o.layout, html: htmlOcasiao(o, url.searchParams), titulo: `${o.secao.titulo} | ${loja.nome} ${loja.segmento}`, o }
  return {
    tema: 'ouro', layout: 'vitrine', titulo: `Página não encontrada | ${loja.nome}`,
    html: `<main id="conteudo" class="pagina pagina--404"><div class="conteiner"><h1 class="titulo-ouro">Essa flor murchou</h1><p>A página que você procurou não existe mais.</p><a class="botao botao--ouro" href="/" data-link>Voltar ao início</a></div></main>`,
  }
}

function render(url: URL, rolagem: number | 'manter' | 'topo' = 'topo') {
  const r = resolver(url)
  const trocar = () => {
    limpezas.forEach((f) => f())
    limpezas = []
    espiao?.disconnect()
    ocasiaoAtual = r.o
    document.documentElement.dataset.tema = r.tema
    document.documentElement.dataset.layout = r.layout
    document.title = r.titulo
    const antes = scrollY
    pagina.innerHTML = r.html
    revelar(pagina)
    const parar = iniciarCarrossel(pagina)
    if (parar) limpezas.push(parar)
    marcarNav(url)
    if (r.layout === 'inicio') espionarSecoes()
    petalas.tema(r.tema as 'rosa' | 'ouro')
    // estágios da "magia": a arte do topo vira poeira de luz e se remonta na próxima ao rolar
    const estagios = r.layout === 'inicio'
      ? [$('.heroi__arte .arte-viva'), $('.monte__arte'), $('.historia__arte .arte-viva')]
      : [$('.heroi__arte .arte-viva'), $('.produto__arte')]
    magia.montar(estagios, atrasoEntrada)
    atrasoEntrada = 0.15
    sincronizar()
    if (url.hash && rolagem === 'topo') requestAnimationFrame(() => rolarPara(url.hash, 'auto'))
    else scrollTo({ top: rolagem === 'manter' ? antes : rolagem === 'topo' ? 0 : rolagem, behavior: 'instant' })
  }
  if (document.startViewTransition && !reduzMovimento.matches && pagina.childElementCount) document.startViewTransition(trocar)
  else trocar()
}

function marcarNav(url: URL) {
  const id = url.pathname.startsWith('/ocasioes') ? 'ocasioes' : url.hash ? url.hash.slice(1).replace('destaques', 'inicio') : 'inicio'
  $$('.nav [data-nav]').forEach((a) => a.classList.toggle('ativo', a.dataset.nav === id))
  posicionarIndicador()
}

function espionarSecoes() {
  espiao = new IntersectionObserver((es) => {
    const v = es.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
    if (!v) return
    const id = v.target.id === 'monte' || v.target.id === 'sobre' ? v.target.id : v.target.classList.contains('cta') ? 'contato' : 'inicio'
    $$('.nav [data-nav]').forEach((a) => a.classList.toggle('ativo', a.dataset.nav === id))
    posicionarIndicador()
  }, { threshold: [0.35, 0.6] })
  $$('.heroi, #monte, #sobre, .cta', pagina).forEach((s) => espiao!.observe(s))
}

function rolarPara(hash: string, behavior: ScrollBehavior = 'smooth') {
  const alvo = hash === '#contato' ? $('#contato') ?? $('.cta') : $(hash)
  alvo?.scrollIntoView({ behavior: reduzMovimento.matches ? 'auto' : behavior, block: hash === '#contato' ? 'end' : 'start' })
}

function navegar(href: string, manter = false) {
  const url = new URL(href, location.href)
  fecharMenu()
  if (url.pathname === location.pathname && url.search === location.search && url.hash) {
    history.pushState(null, '', url)
    marcarNav(url)
    return rolarPara(url.hash)
  }
  history.replaceState({ y: scrollY }, '')
  history.pushState(null, '', url)
  render(url, manter ? 'manter' : 'topo')
}

addEventListener('popstate', (e) => render(new URL(location.href), (e.state as { y?: number } | null)?.y ?? 'topo'))

function atualizarCatalogo(muda: Record<string, string>, rolar = false) {
  if (!ocasiaoAtual) return
  const url = new URL(location.href)
  Object.entries(muda).forEach(([k, v]) => url.searchParams.set(k, v))
  history.replaceState(null, '', url)
  const alvo = $('[data-catalogo]')!
  const trocar = () => {
    alvo.innerHTML = htmlGradeCatalogo(ocasiaoAtual!, url.searchParams)
    revelar(alvo)
    $$('[data-acao="vista"]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.vista === (url.searchParams.get('vista') ?? 'grade'))))
  }
  if (document.startViewTransition && !reduzMovimento.matches) document.startViewTransition(trocar)
  else trocar()
  if (rolar) $('.ferramentas')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const abrir = (id: string) => {
  fecharMenu()
  $<HTMLDialogElement>(id)?.showModal()
}

function fechar(d: HTMLDialogElement) {
  if (reduzMovimento.matches) return d.close()
  d.classList.add('fechando')
  setTimeout(() => (d.classList.remove('fechando'), d.close()), 260)
}

function fecharMenu() {
  document.body.classList.remove('menu-aberto')
  $('.botao-menu')?.setAttribute('aria-expanded', 'false')
}

function explodirCoracao(b: HTMLElement) {
  for (let i = 0; i < 8; i++) {
    const s = document.createElement('i')
    s.className = 'faisca-coracao'
    s.style.setProperty('--a', `${i * 45}deg`)
    b.append(s)
    setTimeout(() => s.remove(), 700)
  }
}

const acoes: Record<string, (el: HTMLElement, e: Event) => void> = {
  'abrir-sacola': () => abrir('#sacola'),
  fechar: (el) => fechar(el.closest('dialog')!),
  menu: (el) => {
    const aberto = document.body.classList.toggle('menu-aberto')
    el.setAttribute('aria-expanded', String(aberto))
  },
  montar: () => (fecharMenu(), abrirMontador()),
  painel: (el) => alternarPainel(el),
  escolher: (el) => escolher(el.dataset.grupo!, el.dataset.valor!),
  'montador-sacola': (el) => {
    montadorParaSacola(el)
    setTimeout(() => fechar($<HTMLDialogElement>('#montador')!), 300)
  },
  'montador-whats': (el) => ((el as HTMLAnchorElement).href = linkMontadorWhats()),
  entrega: () => {
    abrir('#entrega')
    $<HTMLInputElement>('#cep')?.focus()
  },
  privacidade: (_, e) => (e.preventDefault(), abrir('#privacidade')),
  favoritar: (el) => {
    const ativo = alternarFavorito(el.dataset.id!)
    el.classList.toggle('ativo', ativo)
    el.setAttribute('aria-pressed', String(ativo))
    if (ativo) explodirCoracao(el), petalas.explodir(...centro(el), 8, 0.55)
  },
  adicionar: (el) => {
    const p = porId.get(el.dataset.id!)
    if (!p) return
    const imgEl = el.closest('.produto')?.querySelector<HTMLElement>('.produto__img') ?? el
    animarParaSacola(imgEl, () => adicionar({ chave: p.id, nome: p.nome, preco: p.preco, imagem: p.imagem, detalhes: p.descricao }))
  },
  qtd: (el) => mudarQtd(el.dataset.chave!, Number(el.dataset.delta)),
  remover: (el) => tirar(el.dataset.chave!),
  pagina: (el) => atualizarCatalogo({ pagina: el.dataset.pagina! }, true),
  vista: (el) => atualizarCatalogo({ vista: el.dataset.vista! }),
}

document.addEventListener('click', (e) => {
  const alvo = e.target as HTMLElement
  ondaClique(e)
  if (alvo.closest('.heroi__arte, .monte__palco, .historia__arte, .produto__arte')) magia.pulso(e.clientX, e.clientY)
  if (alvo.closest('a[href*="wa.me"]')) petalas.explodir(e.clientX, e.clientY, 14, 0.8)
  if (alvo instanceof HTMLDialogElement) return fechar(alvo)
  const acao = alvo.closest<HTMLElement>('[data-acao]')
  if (acao && acoes[acao.dataset.acao!]) return acoes[acao.dataset.acao!](acao, e)
  const rolar = alvo.closest<HTMLAnchorElement>('a[data-rolar]')
  if (rolar) return e.preventDefault(), rolarPara(rolar.hash)
  const link = alvo.closest<HTMLAnchorElement>('a[data-link]')
  if (!link || link.target || e.ctrlKey || e.metaKey || e.shiftKey || (e as MouseEvent).button) return
  e.preventDefault()
  const d = link.closest('dialog')
  if (d) d.close()
  navegar(link.href, link.hasAttribute('data-manter-rolagem'))
})

document.addEventListener('change', (e) => {
  const s = e.target as HTMLSelectElement
  if (s.dataset.acaoMudar === 'ordem') atualizarCatalogo({ ordem: s.value, pagina: '1' })
})
document.addEventListener('input', (e) => {
  const t = e.target as HTMLInputElement
  if (t.id === 'cep') mascararCep(t)
})
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharMenu() })
document.addEventListener('cancel', (e) => {
  if (!(e.target instanceof HTMLDialogElement)) return
  e.preventDefault()
  fechar(e.target)
}, true)

document.addEventListener('sacola:pousou', () => petalas.explodir(...centro($('.botao-sacola')!), 10, 0.6))

assinar(renderSacola)
renderSacola()
iniciarCabecalho()
iniciarIndicador()
iniciarInclinacao()
iniciarParalaxe()
iniciarCursor()
iniciarMagnetismo()
iniciarGrao()
if (abertura(petalas.explodir)) atrasoEntrada = 1.7
render(new URL(location.href))
// RNCWEB
