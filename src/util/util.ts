import { loja } from '../dados/loja'

const moedaFmt = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const moeda = (v: number) => moedaFmt.format(v)
export const reais = (v: number) => `R$ ${moeda(v)}`

export const icone = (nome: string, classe = '') =>
  `<svg class="icone ${classe}" aria-hidden="true"><use href="#i-${nome}"/></svg>`

const mapaEscape: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => mapaEscape[c])

export const linkWhats = (texto: string) => `https://wa.me/${loja.whatsapp}?text=${encodeURIComponent(texto + '\n\nFloricultura do Bairro — Rua Major Matheus, 766, Vila dos Lavradores, Botucatu/SP.\nWhatsApp: (14) 99776-4117\nMapa da loja: https://www.google.com/maps/search/?api=1&query=Rua+Major+Matheus+766+Botucatu+SP')}`

export const reduzMovimento = matchMedia('(prefers-reduced-motion: reduce)')
export const ponteiroFino = matchMedia('(hover: hover) and (pointer: fine)')

export const $ = <T extends Element = HTMLElement>(sel: string, raiz: ParentNode = document) => raiz.querySelector<T>(sel)
export const $$ = <T extends Element = HTMLElement>(sel: string, raiz: ParentNode = document) => [...raiz.querySelectorAll<T>(sel)]

export function guardar<T>(chave: string, valor?: T): T | undefined {
  try {
    if (valor === undefined) return JSON.parse(localStorage.getItem(chave) ?? 'null') ?? undefined
    localStorage.setItem(chave, JSON.stringify(valor))
  } catch { /* modo anônimo ou storage bloqueado, segue o jogo */ }
  return valor
}

// RNCWEB
