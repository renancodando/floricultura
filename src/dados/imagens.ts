const arquivos = import.meta.glob<string>('../assets/img/*.webp', { eager: true, query: '?url', import: 'default' })

export const img: Record<string, string> = Object.fromEntries(
  Object.entries(arquivos).map(([caminho, url]) => [caminho.split('/').pop()!.replace('.webp', ''), url]),
)

export const faixa = (nome: string) => `${img[`${nome}-1024`]} 1024w, ${img[nome]} 2048w`
// RNCWEB
