import { porId } from './dados/produtos'
import { guardar } from './util/util'

export interface ItemCarrinho {
  chave: string
  nome: string
  preco: number
  imagem: string
  filtro?: string
  detalhes?: string
  qtd: number
}

type Ouvinte = () => void
const ouvintes = new Set<Ouvinte>()

export const estado = {
  carrinho: (guardar<ItemCarrinho[]>('florescer:carrinho') ?? []).flatMap(i=>{if(i.chave.startsWith('montado--'))return [i];const p=porId.get(i.chave);return p?[{...i,nome:p.nome,preco:p.preco,imagem:p.imagem,detalhes:p.descricao}]:[]}),
  favoritos: new Set<string>(guardar<string[]>('florescer:favoritos') ?? []),
}

export const assinar = (fn: Ouvinte) => (ouvintes.add(fn), () => ouvintes.delete(fn))

function emitir() {
  guardar('florescer:carrinho', estado.carrinho)
  guardar('florescer:favoritos', [...estado.favoritos])
  ouvintes.forEach((fn) => fn())
}

export function adicionar(item: Omit<ItemCarrinho, 'qtd'>, qtd = 1) {
  const existente = estado.carrinho.find((i) => i.chave === item.chave)
  if (existente) existente.qtd += qtd
  else estado.carrinho.push({ ...item, qtd })
  emitir()
}

export function alterarQtd(chave: string, delta: number) {
  const item = estado.carrinho.find((i) => i.chave === chave)
  if (!item) return
  item.qtd += delta
  if (item.qtd <= 0) estado.carrinho = estado.carrinho.filter((i) => i !== item)
  emitir()
}

export function remover(chave: string) {
  estado.carrinho = estado.carrinho.filter((i) => i.chave !== chave)
  emitir()
}

export function limpar() {
  estado.carrinho = []
  emitir()
}

export function alternarFavorito(id: string) {
  const ativo = !estado.favoritos.has(id)
  ativo ? estado.favoritos.add(id) : estado.favoritos.delete(id)
  emitir()
  return ativo
}

export const totalItens = () => estado.carrinho.reduce((s, i) => s + i.qtd, 0)
export const totalValor = () => estado.carrinho.reduce((s, i) => s + i.qtd * i.preco, 0)
// RNCWEB
