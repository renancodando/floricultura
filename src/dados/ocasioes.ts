export type Layout = 'vitrine' | 'catalogo'

export interface Ocasiao {
  slug: string
  nome: string
  rotulo: string
  icone: string
  iconeAba: string
  layout: Layout
  heroi: { imagem: string; titulo: string; frase?: string; texto: string; selo?: string }
  secao: { titulo: string; subtitulo: string }
  fraseMonte: string
}

export const ocasioes: Ocasiao[] = [
  {
    slug: 'aniversario', nome: 'Aniversário', rotulo: 'Aniversário', icone: 'presente', iconeAba: 'bolo', layout: 'catalogo',
    heroi: {
      imagem: 'presente-lirios', titulo: 'Aniversário', selo: 'Ocasiões especiais',
      texto: 'Celebre a vida de quem você ama com flores que expressam carinho, alegria e os melhores desejos.',
    },
    secao: { titulo: 'Buquês de Aniversário', subtitulo: 'Arranjos especiais para tornar o aniversário ainda mais inesquecível.' },
    fraseMonte: 'um aniversário inesquecível',
  },
  {
    slug: 'romance', nome: 'Romance', rotulo: 'Romance', icone: 'coracao', iconeAba: 'coracao', layout: 'vitrine',
    heroi: {
      imagem: 'cupula-romance', titulo: 'Romance', frase: 'Flores que falam o que o coração sente.',
      texto: 'Surpreenda em um encontro, comemore uma data especial ou simplesmente diga: eu te amo, com a beleza e o perfume das flores.',
    },
    secao: { titulo: 'Buquês Românticos', subtitulo: 'Escolhas especiais para declarar, celebrar e manter o amor sempre vivo.' },
    fraseMonte: 'uma declaração inesquecível',
  },
  {
    slug: 'agradecimento', nome: 'Agradecimento', rotulo: 'Agradecimento', icone: 'coracao-mais', iconeAba: 'aperto-coracao', layout: 'vitrine',
    heroi: {
      imagem: 'tulipa-rosa', titulo: 'Agradecimento', frase: 'Gratidão também floresce.',
      texto: 'Um gesto simples que diz muito: agradeça a quem esteve ao seu lado com flores escolhidas a dedo.',
    },
    secao: { titulo: 'Buquês de Gratidão', subtitulo: 'Flores que dizem obrigado com toda a delicadeza que o momento merece.' },
    fraseMonte: 'um obrigado inesquecível',
  },
  {
    slug: 'conquista', nome: 'Conquista', rotulo: 'Conquista', icone: 'capelo', iconeAba: 'capelo', layout: 'catalogo',
    heroi: {
      imagem: 'buque-dourado', titulo: 'Conquista', selo: 'Ocasiões especiais',
      texto: 'Formaturas, promoções e vitórias merecem flores que brilham tanto quanto o momento.',
    },
    secao: { titulo: 'Buquês de Conquista', subtitulo: 'Celebre vitórias, formaturas e novos começos com flores à altura.' },
    fraseMonte: 'celebrar cada conquista',
  },
  {
    slug: 'pedido-especial', nome: 'Pedido especial', rotulo: 'Pedido especial', icone: 'anel', iconeAba: 'aneis', layout: 'vitrine',
    heroi: {
      imagem: 'cupula-rosa', titulo: 'Pedido Especial', frase: 'Para o sim mais bonito da sua vida.',
      texto: 'Noivado, casamento ou aquele pedido ensaiado mil vezes: a gente cuida das flores, você cuida das palavras.',
    },
    secao: { titulo: 'Buquês para o Grande Pedido', subtitulo: 'Arranjos marcantes para o momento em que tudo muda.' },
    fraseMonte: 'um pedido inesquecível',
  },
  {
    slug: 'datas-especiais', nome: 'Datas especiais', rotulo: 'Datas Especiais', icone: 'calendario', iconeAba: 'calendario', layout: 'catalogo',
    heroi: {
      imagem: 'buque-rosa', titulo: 'Datas Especiais', selo: 'Ocasiões especiais',
      texto: 'Dia das Mães, Namorados, Natal e todas as datas que ficam guardadas no coração.',
    },
    secao: { titulo: 'Buquês para Datas Especiais', subtitulo: 'Do Dia das Mães ao Natal: flores para cada data que importa.' },
    fraseMonte: 'cada data especial',
  },
]

export const todos: Ocasiao = {
  slug: 'todos', nome: 'Todos', rotulo: 'Todos', icone: 'presente', iconeAba: 'presente', layout: 'catalogo',
  heroi: {
    imagem: 'presente-lirios', titulo: 'Nossos Buquês', selo: 'Catálogo completo',
    texto: 'Todos os nossos arranjos num só lugar, para cada ocasião e cada sentimento.',
  },
  secao: { titulo: 'Todos os Buquês', subtitulo: 'Nosso catálogo completo, feito à mão com flores sempre frescas.' },
  fraseMonte: 'qualquer momento especial',
}

export const buscarOcasiao = (slug?: string) => (!slug || slug === 'todos' ? todos : ocasioes.find((o) => o.slug === slug))

// a vitrine do mockup mostra "Todos" + 5 ocasiões; garanto que a atual sempre aparece
export function abasVitrine(atual: string) {
  const ordem = ['romance', 'aniversario', 'conquista', 'agradecimento', 'datas-especiais', 'pedido-especial']
  const lista = ordem.slice(0, 5)
  if (!lista.includes(atual) && atual !== 'todos') lista[4] = atual
  return [todos, ...lista.map((s) => buscarOcasiao(s)!)]
}

export function outrasOcasioes(atual: string) {
  return ['aniversario', 'conquista', 'agradecimento', 'datas-especiais', 'romance', 'pedido-especial']
    .filter((s) => s !== atual).slice(0, 4).map((s) => buscarOcasiao(s)!)
}
// RNCWEB
