import { img } from '../dados/imagens'
import type { Produto } from '../dados/produtos'
import { estado } from '../estado'
import { esc, icone, linkWhats, moeda } from '../util/util'

const favorito = (p: Produto) => {
  const ativo = estado.favoritos.has(p.id)
  return `<button class="favorito${ativo ? ' ativo' : ''}" data-acao="favoritar" data-id="${p.id}" aria-pressed="${ativo}" aria-label="Favoritar ${esc(p.nome)}">${icone('coracao')}</button>`
}

const imagem = (p: Produto, w: number, h: number, i: number) =>
  `<img class="produto__img" src="${img[p.imagem]}" alt="Buquê ${esc(p.nome)}" width="${w}" height="${h}" loading="${i < 4 ? 'eager' : 'lazy'}" decoding="async" />`

export const pedirWhats = (p: Produto) => linkWhats(`Olá! Quero pedir o buquê *${p.nome}* (R$ ${moeda(p.preco)}) 💐`)

export const cartaoVitrine = (p: Produto, i: number) => `
  <article class="produto produto--vitrine" data-revelar data-inclinar style="--i:${i % 3}">
    <div class="produto__brilho" aria-hidden="true"></div><span class="produto__borda" aria-hidden="true"></span>
    <div class="produto__arte" style="--img:url(${img[p.imagem]})">${imagem(p, 304, 304, i)}<span class="produto__reflexo" aria-hidden="true"></span></div>
    <div class="produto__info">
      <h3 class="produto__nome">${esc(p.nome)}</h3>
      <p class="produto__desc">${esc(p.descricao)}</p>
    </div>
    <p class="produto__preco"><small>R$</small>${moeda(p.preco)}</p>
    <a class="botao botao--mini" href="${pedirWhats(p)}" target="_blank" rel="noopener">${icone('whatsapp')} Pedir no WhatsApp ${icone('seta')}</a>
    ${favorito(p)}
    <button class="produto__add sr-foco" data-acao="adicionar" data-id="${p.id}" aria-label="Adicionar ${esc(p.nome)} à sacola">${icone('sacola')}</button>
  </article>`

export const cartaoCatalogo = (p: Produto, i: number) => `
  <article class="produto produto--catalogo" data-revelar data-inclinar style="--i:${i % 4}">
    <div class="produto__brilho" aria-hidden="true"></div><span class="produto__borda" aria-hidden="true"></span>
    <div class="produto__arte" style="--img:url(${img[p.imagem]})">${imagem(p, 372, i % 8 < 4 ? 280 : 256, i)}<span class="produto__reflexo" aria-hidden="true"></span></div>
    <div class="produto__info">
      <h3 class="produto__nome">${esc(p.nome)}</h3>
      <p class="produto__desc">${esc(p.descricao)}</p>
      <p class="produto__preco">R$ ${moeda(p.preco)}</p>
    </div>
    <button class="produto__carrinho" data-acao="adicionar" data-id="${p.id}" aria-label="Adicionar ${esc(p.nome)} à sacola">${icone('carrinho')}</button>
    ${favorito(p)}
  </article>`
// RNCWEB
