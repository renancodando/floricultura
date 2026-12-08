import { img } from '../dados/imagens'
import { adicionar } from '../estado'
import { $, $$, esc, guardar, icone, linkWhats, moeda, reais } from '../util/util'
import { animarParaSacola } from './sacola'

type Previa = [imagem: string, filtro?: string]
interface Opcao { id: string; nome: string; extra?: number }

const flores: (Opcao & { base: number; previas: Partial<Record<string, Previa>> })[] = [
  { id: 'rosas', nome: 'Rosas', base: 159.9, previas: { vermelho: ['romance-1'], rosa: ['aniversario-4'], colorido: ['romance-5'], branco: ['aniversario-4', 'saturate(.12) brightness(1.35)'] } },
  { id: 'tulipas', nome: 'Tulipas', base: 179.9, previas: { vermelho: ['romance-4'] } },
  { id: 'lirios', nome: 'Lírios', base: 169.9, previas: { vermelho: ['aniversario-8'], rosa: ['aniversario-2'], branco: ['aniversario-5'], colorido: ['romance-2'] } },
  { id: 'girassois', nome: 'Girassóis', base: 149.9, previas: { amarelo: ['aniversario-3'], vermelho: ['aniversario-3', 'hue-rotate(-42deg) saturate(1.5)'], rosa: ['aniversario-3', 'hue-rotate(-70deg) saturate(.8) brightness(1.2)'], branco: ['aniversario-3', 'saturate(.1) brightness(1.4)'], colorido: ['aniversario-6'] } },
  { id: 'mix', nome: 'Mix do campo', base: 139.9, previas: { colorido: ['aniversario-6'], vermelho: ['aniversario-7'], rosa: ['romance-5'], branco: ['romance-3'], amarelo: ['aniversario-3'] } },
]

const cores = [
  { id: 'vermelho', nome: 'Vermelho', tinta: '#d61f3c', filtro: '' },
  { id: 'rosa', nome: 'Rosa', tinta: '#f58fb0', filtro: 'hue-rotate(-24deg) saturate(.72) brightness(1.32)' },
  { id: 'branco', nome: 'Branco', tinta: '#f6efe4', filtro: 'saturate(.1) brightness(1.45)' },
  { id: 'amarelo', nome: 'Amarelo', tinta: '#f4c33b', filtro: 'hue-rotate(46deg) saturate(1.5) brightness(1.3)' },
  { id: 'colorido', nome: 'Colorido', tinta: 'conic-gradient(#f58fb0,#f4c33b,#d61f3c,#f6efe4,#f58fb0)', filtro: '' },
]

// filtro aplicado na arte do buquê da home, que nasceu rosa
const filtroHome: Record<string, string> = {
  vermelho: 'hue-rotate(-14deg) saturate(1.4)', rosa: '', branco: 'saturate(.14) brightness(1.35)',
  amarelo: 'hue-rotate(50deg) saturate(1.35) brightness(1.18)', colorido: '',
}

const lacos: Opcao[] = [
  { id: 'cetim', nome: 'Cetim' }, { id: 'veludo', nome: 'Veludo', extra: 12 },
  { id: 'organza', nome: 'Organza', extra: 8 }, { id: 'juta', nome: 'Juta rústica' },
]
const tamanhos: (Opcao & { hastes: number })[] = [
  { id: 'p', nome: 'P', hastes: 12 }, { id: 'm', nome: 'M', hastes: 18, extra: 45 }, { id: 'g', nome: 'G', hastes: 24, extra: 95 },
]

const grupos = { flores, cores, lacos, tamanhos } as const
type Grupo = keyof typeof grupos

const m = Object.assign({ flores: 'rosas', cores: 'rosa', lacos: 'cetim', tamanhos: 'm', mensagem: '' }, guardar<Record<string, string>>('florescer:montagem'))

const achar = <T extends Opcao>(lista: readonly T[], id: string) => lista.find((o) => o.id === id) ?? lista[0]

function previa(): Previa {
  const f = achar(flores, m.flores)
  const c = achar(cores, m.cores)
  return f.previas[c.id] ?? [Object.values(f.previas)[0]![0], c.filtro]
}

const preco = () => achar(flores, m.flores).base + (achar(tamanhos, m.tamanhos).extra ?? 0) + (achar(lacos, m.lacos).extra ?? 0)

const resumo = () => {
  const t = achar(tamanhos, m.tamanhos)
  return `${achar(flores, m.flores).nome} ${achar(cores, m.cores).nome.toLowerCase()} · laço ${achar(lacos, m.lacos).nome.toLowerCase()} · ${t.nome} (${t.hastes} hastes)`
}

const amostra = (c: (typeof cores)[number]) => `<i class="amostra" style="--tinta:${c.tinta}"></i>`

function chips(grupo: Grupo) {
  return (grupos[grupo] as readonly Opcao[]).map((o) => {
    const cor = grupo === 'cores' ? amostra(o as (typeof cores)[number]) : ''
    return `<button type="button" class="chip" data-acao="escolher" data-grupo="${grupo}" data-valor="${o.id}" aria-pressed="${m[grupo] === o.id}">${cor}${o.nome}${o.extra ? `<em>+${moeda(o.extra)}</em>` : ''}</button>`
  }).join('')
}

const pontosCores = `<span class="pontos-cores"><i></i><i></i><i></i><i></i></span>`

export function htmlPainelHome() {
  const linha = (grupo: Grupo, rotulo: string, ic: string) => `
    <div class="painel__item" data-grupo="${grupo}">
      <button type="button" class="painel__linha" data-acao="painel" aria-expanded="false">
        ${ic}<span>${rotulo}</span>${icone('chevron-dir', 'painel__seta')}
      </button>
      <div class="painel__opcoes"><div>${chips(grupo)}</div></div>
    </div>`
  return `<div class="painel">
    <p class="painel__titulo">Personalize do seu jeito</p>
    ${linha('flores', 'Flores', icone('flor'))}${linha('cores', 'Cores', pontosCores)}${linha('lacos', 'Estilo do laço', icone('laco'))}
  </div>`
}

export function htmlDialogoMontador() {
  const [arte, filtro] = previa()
  return `<dialog class="dialogo dialogo--montador" id="montador" aria-labelledby="montador-titulo">
    <button class="dialogo__fechar" data-acao="fechar" aria-label="Fechar">${icone('fechar')}</button>
    <div class="montador">
      <div class="montador__palco">
        <span class="montador__anel"></span><span class="montador__anel montador__anel--2"></span>
        <img class="montador__arte" src="${img[arte]}" style="filter:${filtro ?? ''}" alt="Prévia do seu buquê" width="304" height="304" />
        <p class="montador__resumo" data-resumo>${resumo()}</p>
      </div>
      <form class="montador__opcoes" data-acao-form="montador">
        <p class="selo-texto">Experiência exclusiva</p>
        <h2 id="montador-titulo" class="titulo-serif">Monte seu <em>Buquê</em></h2>
        <fieldset><legend>${icone('flor')} Flores</legend><div class="chips">${chips('flores')}</div></fieldset>
        <fieldset><legend>${pontosCores} Cores</legend><div class="chips">${chips('cores')}</div></fieldset>
        <fieldset><legend>${icone('laco')} Estilo do laço</legend><div class="chips">${chips('lacos')}</div></fieldset>
        <fieldset><legend>${icone('grade')} Tamanho</legend><div class="chips chips--segmento">${chips('tamanhos')}</div></fieldset>
        <label class="campo"><span>${icone('mensagem')} Mensagem do cartão <small>(opcional)</small></span>
          <textarea name="mensagem" rows="2" maxlength="180" placeholder="Escreva algo que vem do coração…">${esc(m.mensagem)}</textarea></label>
        <div class="montador__rodape">
          <p class="montador__preco"><small>Total</small><strong data-preco>${reais(preco())}</strong></p>
          <button type="button" class="botao botao--contorno" data-acao="montador-sacola">${icone('sacola')} Adicionar à sacola</button>
          <a class="botao botao--cheio" data-acao="montador-whats" href="#" target="_blank" rel="noopener">${icone('whatsapp')} Pedir no WhatsApp ${icone('seta')}</a>
        </div>
      </form>
    </div>
  </dialog>`
}

let precoExibido = 0
function contarPreco(el: HTMLElement, alvo: number) {
  const de = precoExibido || alvo
  const ini = performance.now()
  const passo = (t: number) => {
    const k = Math.min(1, (t - ini) / 450)
    el.textContent = reais(de + (alvo - de) * (1 - (1 - k) ** 3))
    if (k < 1) requestAnimationFrame(passo)
  }
  precoExibido = alvo
  requestAnimationFrame(passo)
}

function trocarArte(imagem: HTMLImageElement, src: string, filtro: string) {
  if (imagem.getAttribute('src') === src && imagem.style.filter === filtro) return
  imagem.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.9) rotate(-4deg)' }], { duration: 180, easing: 'ease-in' }).onfinish = () => {
    imagem.src = src
    imagem.style.filter = filtro
    imagem.animate([{ opacity: 0, transform: 'scale(1.08) rotate(3deg)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.2,.9,.3,1.3)' })
  }
}

export function sincronizar() {
  guardar('florescer:montagem', m)
  $$<HTMLButtonElement>('[data-acao="escolher"]').forEach((b) => b.setAttribute('aria-pressed', String(m[b.dataset.grupo as Grupo] === b.dataset.valor)))
  $$('[data-valor-de]').forEach((el) => (el.textContent = achar(grupos[el.dataset.valorDe as Grupo] as readonly Opcao[], m[el.dataset.valorDe as Grupo]).nome))
  const [arte, filtro = ''] = previa()
  const palco = $<HTMLImageElement>('.montador__arte')
  if (palco) trocarArte(palco, img[arte], filtro)
  const home = $<HTMLImageElement>('.monte__arte')
  if (home) {
    home.style.filter = filtroHome[m.cores] ?? ''
    home.classList.toggle('arco-iris', m.cores === 'colorido')
  }
  const r = $('[data-resumo]')
  if (r) r.textContent = resumo()
  const p = $('[data-preco]')
  if (p) contarPreco(p, preco())
}

export function escolher(grupo: string, valor: string) {
  m[grupo as Grupo] = valor
  sincronizar()
}

export function abrirMontador() {
  const d = $<HTMLDialogElement>('#montador')!
  sincronizar()
  d.showModal()
}

export function alternarPainel(botao: HTMLElement) {
  const item = botao.closest('.painel__item')!
  const aberto = botao.getAttribute('aria-expanded') === 'true'
  $$('.painel__item').forEach((i) => {
    i.classList.remove('aberto')
    $('.painel__linha', i)!.setAttribute('aria-expanded', 'false')
  })
  if (!aberto) {
    item.classList.add('aberto')
    botao.setAttribute('aria-expanded', 'true')
  }
}

const textoMensagem = () => ($<HTMLTextAreaElement>('#montador textarea')?.value ?? '').trim()

export function montadorParaSacola(origem: HTMLElement) {
  m.mensagem = textoMensagem()
  const [arte, filtro] = previa()
  const chave = `montado--${m.flores}-${m.cores}-${m.lacos}-${m.tamanhos}-${m.mensagem.length}`
  animarParaSacola($<HTMLImageElement>('.montador__arte') ?? origem, () =>
    adicionar({ chave, nome: 'Buquê personalizado', preco: preco(), imagem: arte, filtro, detalhes: resumo() + (m.mensagem ? ` · “${m.mensagem}”` : '') }))
}

export function linkMontadorWhats() {
  m.mensagem = textoMensagem()
  guardar('florescer:montagem', m)
  return linkWhats(`Olá, Floricultura do Bairro! Quero consultar um buquê personalizado 💐\n\n• ${resumo()}\n• Valor: ${reais(preco())}${m.mensagem ? `\n• Mensagem do cartão: “${m.mensagem}”` : ''}\n\nEntrega: a combinar. Confirme preço, estoque e frete, por favor.`)
}
/* RNCWEB */
