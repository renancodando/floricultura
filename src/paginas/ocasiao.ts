import { img } from '../dados/imagens'
import { loja } from '../dados/loja'
import { abasVitrine, ocasioes, outrasOcasioes, type Ocasiao } from '../dados/ocasioes'
import { daOcasiao, type Produto } from '../dados/produtos'
import { cartaoCatalogo, cartaoVitrine } from '../componentes/cartoes'
import { htmlRodape } from '../componentes/estrutura'
import { icone, linkWhats } from '../util/util'
import { decor, orbita } from './inicio'

const POR_PAGINA = 8

const floreio = `<svg class="floreio" viewBox="0 0 300 30" aria-hidden="true"><path d="M2 15h236c14 0 22-9 14-13s-14 7-4 11c8 3 16-2 20-6 3-3 7-4 10-1" pathLength="1"/></svg>`
const ornamentoCoracao = `<svg class="ornamento" viewBox="0 0 240 26" aria-hidden="true">
  <path d="M4 13h78c10 0 16-7 10-10s-10 5-2 9c6 3 13 1 18 1M236 13h-78c-10 0-16-7-10-10s10 5 2 9c-6 3-13 1-18 1" pathLength="1"/>
  <path class="ornamento__coracao" d="M120 21s-8.5-5.2-8.5-11a4.4 4.4 0 0 1 8.5-1.7 4.4 4.4 0 0 1 8.5 1.7c0 5.8-8.5 11-8.5 11Z" pathLength="1"/></svg>`
const swash = `<svg class="swash" viewBox="0 0 200 30" aria-hidden="true"><path d="M6 22c40-14 110-20 188-6-30-6-80-6-120 4" pathLength="1"/></svg>`

const ordens: Record<string, [string, (a: Produto, b: Produto) => number]> = {
  destaques: ['Destaques', () => 0],
  'menor-preco': ['Menor preço', (a, b) => a.preco - b.preco],
  'maior-preco': ['Maior preço', (a, b) => b.preco - a.preco],
  nome: ['Nome (A–Z)', (a, b) => a.nome.localeCompare(b.nome, 'pt-BR')],
}

const whats = (o: Ocasiao) => linkWhats(`Olá, ${loja.nome}! Quero um buquê para ${o.slug === 'todos' ? 'presentear' : o.nome.toLowerCase()} 💐`)

// títulos longos encolhem pra caber numa linha, igual ao respiro do mockup
const escala = (titulo: string, cabe: number) => `style="--escala:${Math.min(1, cabe / titulo.length).toFixed(3)}"`

const arte = (o: Ocasiao, classe: string) => `
  <div class="heroi__arte ${classe} arte--${o.heroi.imagem} camada" style="--prof:1">
    <img class="arte flutua" src="${img[o.heroi.imagem]}" alt="" fetchpriority="high" />
    ${orbita('orbita--ouro')}
  </div>`

function heroiVitrine(o: Ocasiao) {
  return `<section class="heroi heroi--vitrine" data-paralaxe>
    ${decor('romance-heroi', true)}
    <div class="conteiner">
      <div class="heroi__texto">
        <nav class="migalhas entra" aria-label="Você está em">${icone('casa')}<a href="/ocasioes" data-link>Ocasiões</a>${icone('chevron-dir')}<span aria-current="page">${o.nome}</span></nav>
        <h1 class="titulo-ouro heroi__titulo linha-revela" ${escala(o.heroi.titulo, 10)}>${o.heroi.titulo}</h1>
        ${ornamentoCoracao}
        <p class="heroi__frase entra" style="--d:.3s">${o.heroi.frase}</p>
        <p class="heroi__desc entra" style="--d:.42s">${o.heroi.texto}</p>
        <a class="botao botao--ouro entra" style="--d:.55s" href="${whats(o)}" target="_blank" rel="noopener">${icone('whatsapp')} Fale no WhatsApp ${icone('seta')}</a>
      </div>
      ${arte(o, 'heroi__arte--vitrine')}
    </div>
  </section>`
}

function heroiCatalogo(o: Ocasiao) {
  return `<section class="heroi heroi--catalogo" data-paralaxe>
    ${decor('aniversario-heroi', true)}
    <div class="conteiner">
      <div class="heroi__texto">
        <p class="selo-linhas entra">${o.heroi.selo}</p>
        <h1 class="titulo-ouro titulo-ouro--italico heroi__titulo linha-revela" ${escala(o.heroi.titulo, 11)}>${o.heroi.titulo}</h1>
        ${swash}
        <p class="heroi__desc entra" style="--d:.35s">${o.heroi.texto}</p>
        <a class="botao botao--ouro entra" style="--d:.5s" href="#produtos" data-rolar>${icone('whatsapp')} Escolher um buquê ${icone('seta')}</a>
      </div>
      ${arte(o, 'heroi__arte--catalogo')}
    </div>
  </section>`
}

const aba = (o: Ocasiao, atual: string, ic: string) =>
  `<a class="aba${o.slug === atual ? ' ativa' : ''}" href="${o.slug === 'todos' ? '/ocasioes' : `/ocasioes/${o.slug}`}" data-link data-manter-rolagem ${o.slug === atual ? 'aria-current="page"' : ''}>${icone(ic)}<span>${o.rotulo}</span></a>`

const faixaOuro = (itens: string[][], classe: string) =>
  `<ul class="faixa-ouro ${classe}" data-revelar>${itens.map(([ic, t], i) => `<li style="--i:${i}">${icone(ic)}<span>${t}</span></li>`).join('')}</ul>`

function paginaVitrine(o: Ocasiao) {
  const lista = daOcasiao(o.slug)
  return `
  ${heroiVitrine(o)}
  <section class="vitrine" id="produtos">
    <div class="conteiner">
      <nav class="abas abas--vitrine" aria-label="Ocasiões">${abasVitrine(o.slug).map((a) => aba(a, o.slug, a.slug === 'aniversario' ? 'bolo' : a.iconeAba)).join('')}</nav>
      <header class="cabeca-secao" data-revelar>
        <div class="cabeca-secao__emblema">${floreio}${icone('rosa')}${floreio}</div>
        <h2 class="titulo-ouro">${o.secao.titulo}</h2>
        <p>${o.secao.subtitulo}</p>
      </header>
      <div class="grade grade--vitrine">${lista.map(cartaoVitrine).join('')}</div>
      ${faixaOuro([['caminhao', 'Entrega rápida<br>e segura'], ['selo', 'Qualidade<br>premium'], ['cartao', 'Pagamento<br>facilitado'], ['folha', 'Arranjos<br>exclusivos']], 'faixa-ouro--pilula')}
    </div>
  </section>
  <section class="mais-ocasioes">
    ${decor('romance-mais')}
    <div class="conteiner">
      <h2 class="titulo-ouro" data-revelar>Mais ocasiões especiais</h2>
      <p class="mais-ocasioes__sub" data-revelar>Encontre o arranjo ideal para cada momento da sua vida.</p>
      <nav class="pilulas" data-revelar>${outrasOcasioes(o.slug).map((x) => `<a class="pilula" href="/ocasioes/${x.slug}" data-link>${icone(x.slug === 'agradecimento' ? 'aperto-coracao' : x.icone)}${x.rotulo}</a>`).join('')}</nav>
      <div class="banner banner--romance" data-revelar style="--arte-banner:url(${img['banner-romance']})">
        <span class="banner__coracao" aria-hidden="true"></span>
        <div class="banner__texto"><h2 class="titulo-ouro">Surpreenda quem você ama</h2><p>Fale com a gente e monte um arranjo único, do seu jeito.</p></div>
        <button class="botao botao--ouro botao--grande" data-acao="montar">${icone('whatsapp')} Montar meu Buquê ${icone('seta')}</button>
      </div>
    </div>
  </section>
  </main>${htmlRodape('vitrine')}`
}

export function htmlGradeCatalogo(o: Ocasiao, q: URLSearchParams) {
  const ordem = ordens[q.get('ordem') ?? ''] ? q.get('ordem')! : 'destaques'
  const lista = [...daOcasiao(o.slug)].sort(ordens[ordem][1])
  const total = Math.max(1, Math.ceil(lista.length / POR_PAGINA))
  const pagina = Math.min(total, Math.max(1, Number(q.get('pagina')) || 1))
  const fatia = lista.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA)
  const num = (n: number) => `<button class="pag${n === pagina ? ' ativa' : ''}" data-acao="pagina" data-pagina="${n}" ${n === pagina ? 'aria-current="page"' : ''}>${n}</button>`
  return `
    <div class="grade grade--catalogo${q.get('vista') === 'lista' ? ' grade--lista' : ''}" data-grade>${fatia.map(cartaoCatalogo).join('')}</div>
    ${total > 1 ? `<nav class="paginacao" aria-label="Páginas">
      <button class="pag pag--seta" data-acao="pagina" data-pagina="${pagina - 1}" ${pagina === 1 ? 'disabled' : ''} aria-label="Anterior">${icone('chevron-esq')}</button>
      ${Array.from({ length: total }, (_, i) => num(i + 1)).join('')}
      <button class="pag pag--seta" data-acao="pagina" data-pagina="${pagina + 1}" ${pagina === total ? 'disabled' : ''} aria-label="Próxima">${icone('chevron-dir')}</button>
    </nav>` : ''}`
}

function paginaCatalogo(o: Ocasiao, q: URLSearchParams) {
  const ordem = q.get('ordem') ?? 'destaques'
  const lista = q.get('vista') === 'lista'
  return `
  ${heroiCatalogo(o)}
  <section class="catalogo" id="produtos">
    ${decor('aniversario-meio')}
    <div class="conteiner">
      <nav class="abas abas--catalogo" aria-label="Ocasiões">${ocasioes.map((a) => aba(a, o.slug, a.icone === 'anel' ? 'aneis' : a.icone === 'coracao-mais' ? 'aperto-coracao' : a.icone)).join('')}</nav>
      <header class="cabeca-secao cabeca-secao--catalogo" data-revelar>
        ${icone('tulipa', 'cabeca-secao__tulipa')}
        <h2 class="titulo-ouro titulo-ouro--italico">${o.secao.titulo}</h2>
        <p>${o.secao.subtitulo}</p>
      </header>
      <div class="ferramentas">
        <label class="seletor"><span>Ordenar por:</span>
          <select data-acao-mudar="ordem">${Object.entries(ordens).map(([k, [t]]) => `<option value="${k}" ${k === ordem ? 'selected' : ''}>${t}</option>`).join('')}</select>
          ${icone('chevron-baixo')}</label>
        <div class="vistas" role="group" aria-label="Modo de exibição">
          <button data-acao="vista" data-vista="grade" aria-pressed="${!lista}" aria-label="Grade">${icone('grade')}</button>
          <button data-acao="vista" data-vista="lista" aria-pressed="${lista}" aria-label="Lista">${icone('lista')}</button>
        </div>
      </div>
      <div data-catalogo>${htmlGradeCatalogo(o, q)}</div>
      ${faixaOuro([['caminhao', 'Entrega<br>rápida e segura'], ['escudo', 'Qualidade<br>garantida'], ['presente', 'Embalagem<br>especial'], ['tulipa', 'Flores sempre<br>frescas']], 'faixa-ouro--caixa')}
    </div>
  </section>
  <section class="monte-banner">
    <div class="conteiner">
      <div class="banner banner--monte" data-revelar style="--arte-banner:url(${img['banner-aniversario']})">
        <p class="selo-linhas">Personalize do seu jeito</p>
        <h2 class="titulo-ouro titulo-ouro--italico">Monte seu Buquê</h2>
        <p>Escolha as flores, as cores e o estilo ideal<br>para ${o.fraseMonte}.</p>
        <button class="botao botao--ouro botao--brilho" data-acao="montar">Personalizar agora ${icone('seta')}</button>
      </div>
    </div>
  </section>
  </main>${htmlRodape('catalogo')}`
}

export const htmlOcasiao = (o: Ocasiao, q: URLSearchParams) =>
  `<main id="conteudo" class="pagina pagina--ocasiao pagina--${o.layout} oc--${o.slug}">${o.layout === 'vitrine' ? paginaVitrine(o) : paginaCatalogo(o, q)}`
// RNCWEB
