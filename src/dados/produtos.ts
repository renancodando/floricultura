import { dadosAdmin } from './admin'
import { img } from './imagens'
// RNCWEB
export interface Produto {
  id: string
  nome: string
  descricao: string
  preco: number
  imagem: string
  ocasiao: string
}

type Linha = [nome: string, descricao: string, preco: number, imagem: string]

const tabela: Record<string, Linha[]> = {
  romance: [
    ['Clássico do Amor', 'Rosas vermelhas em um arranjo elegante e atemporal.', 189.9, 'romance-1'],
    ['Encanto', 'Lírios e rosas que transmitem paixão e cumplicidade.', 219.9, 'romance-2'],
    ['Para Sempre', 'Um arranjo sofisticado para momentos inesquecíveis.', 249.9, 'romance-3'],
    ['Primeiro Encontro', 'Tulipas delicadas que representam o início de uma linda história.', 169.9, 'romance-4'],
    ['Amor Perfeito', 'Combinação harmoniosa para quem ama surpreender.', 229.9, 'romance-5'],
    ['Declaração', 'Um arranjo marcante para dizer tudo o que o coração sente.', 299.9, 'romance-6'],
  ],
  aniversario: [
    ['Clássico Vermelho', 'Elegância e carinho em um arranjo atemporal.', 149.9, 'aniversario-1'],
    ['Doce Surpresa', 'Um presente delicado para um dia especial.', 159.9, 'aniversario-2'],
    ['Alegria do Dia', 'Cores vibrantes para celebrar a vida.', 169.9, 'aniversario-3'],
    ['Encanto Rosa', 'Delicadeza e amor em cada detalhe.', 179.9, 'aniversario-4'],
    ['Brilho Especial', 'Sofisticação para um aniversário marcante.', 189.9, 'aniversario-5'],
    ['Mix Festa', 'Um mix de flores que transmite alegria.', 199.9, 'aniversario-6'],
    ['Luxo Dourado', 'Imponente e sofisticado para uma data especial.', 249.9, 'aniversario-7'],
    ['Edição Premium', 'Um arranjo exclusivo para surpreender de verdade.', 299.9, 'aniversario-8'],
    ['Sol de Parabéns', 'Girassol radiante para começar um novo ciclo.', 139.9, 'aniversario-3'],
    ['Delicadeza', 'Lírios rosados com embalagem translúcida.', 129.9, 'aniversario-2'],
    ['Rosa Confete', 'Rosas em tons de rosa para um dia leve e feliz.', 154.9, 'aniversario-4'],
    ['Lírio Celebração', 'Lírios brancos que iluminam qualquer ambiente.', 174.9, 'aniversario-5'],
    ['Tulipas da Alegria', 'Tulipas vermelhas cheias de energia.', 189.9, 'romance-4'],
    ['Vermelho Intenso', 'Rosas colombianas de haste longa.', 199.9, 'romance-1'],
    ['Buquê Surpresa', 'Rosas, mosquitinhos e muito carinho.', 209.9, 'aniversario-6'],
    ['Festa Carmim', 'Lírios carmim com acabamento dourado.', 219.9, 'aniversario-8'],
    ['Doce Encanto', 'Rosas em dois tons para um abraço em forma de flor.', 229.9, 'romance-5'],
    ['Grande Celebração', 'Nosso maior arranjo de aniversário.', 319.9, 'aniversario-7'],
  ],
  agradecimento: [
    ['Gratidão', 'Lírios brancos para agradecer com elegância.', 159.9, 'aniversario-5'],
    ['Obrigado de Coração', 'Rosas cor-de-rosa cheias de ternura.', 169.9, 'aniversario-4'],
    ['Gentileza', 'Lírios delicados para gestos que ficam.', 149.9, 'aniversario-2'],
    ['Reconhecimento', 'Girassol para quem ilumina os seus dias.', 179.9, 'aniversario-3'],
    ['Laço de Carinho', 'Mix de rosas para retribuir o cuidado.', 199.9, 'romance-5'],
    ['Sincero', 'Rosas vermelhas para um obrigado à altura.', 189.9, 'aniversario-1'],
  ],
  conquista: [
    ['Vitória Dourada', 'Rosas vermelhas com papel dourado de presente.', 249.9, 'aniversario-7'],
    ['Sol do Sucesso', 'Girassol vibrante para celebrar resultados.', 169.9, 'aniversario-3'],
    ['Formatura', 'Lírios brancos para fechar um ciclo com chave de ouro.', 199.9, 'aniversario-5'],
    ['Nova Fase', 'Mix de flores para novos começos.', 189.9, 'aniversario-6'],
    ['Mérito', 'Rosas e mosquitinhos para quem chegou lá.', 259.9, 'romance-3'],
    ['Brilho de Conquista', 'Lírios carmim com acabamento dourado.', 279.9, 'aniversario-8'],
    ['Primeiro Lugar', 'Rosas vermelhas imponentes.', 229.9, 'romance-1'],
    ['Aplausos', 'Lírios rosados para comemorar juntos.', 159.9, 'aniversario-2'],
  ],
  'pedido-especial': [
    ['Diga Sim', 'Coração de rosas vermelhas para o grande pedido.', 349.9, 'romance-6'],
    ['Eterno', 'Rosas e mosquitinhos para um amor sem fim.', 299.9, 'romance-3'],
    ['Promessa', 'Rosas vermelhas clássicas para selar o momento.', 259.9, 'romance-1'],
    ['Para a Vida Toda', 'Rosas em dois tons para começar uma nova história.', 279.9, 'romance-5'],
    ['Noivado', 'Lírios brancos símbolo de pureza e compromisso.', 239.9, 'aniversario-5'],
    ['Aliança', 'Lírios e rosas que falam de cumplicidade.', 249.9, 'romance-2'],
  ],
  'datas-especiais': [
    ['Dia das Mães', 'Rosas cor-de-rosa para quem é puro amor.', 189.9, 'aniversario-4'],
    ['Dia dos Namorados', 'Coração de rosas para o dia mais romântico.', 299.9, 'romance-6'],
    ['Dia da Mulher', 'Lírios delicados para homenagear.', 159.9, 'aniversario-2'],
    ['Natal Encantado', 'Lírios carmim com detalhes dourados.', 229.9, 'aniversario-8'],
    ['Páscoa Florida', 'Girassol que renova a esperança.', 149.9, 'aniversario-3'],
    ['Ano Novo', 'Lírios brancos para recomeços iluminados.', 199.9, 'aniversario-5'],
    ['Dia dos Professores', 'Lírios e rosas para quem ensina com amor.', 179.9, 'romance-2'],
    ['Bodas', 'Rosas com papel dourado para celebrar anos juntos.', 269.9, 'aniversario-7'],
  ],
}

const normalizar = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, '-')

const originais: Produto[] = Object.entries(tabela).flatMap(([ocasiao, linhas]) =>
  linhas.map(([nome, descricao, preco, imagem]) => ({ id: `${ocasiao}--${normalizar(nome)}`, nome, descricao, preco, imagem, ocasiao })),
)

export const produtos: Produto[] = dadosAdmin ? dadosAdmin.produtos.filter(p=>p.ativo).map(p=>{ const imagem=p.foto?'admin-'+p.id:p.imagem; if(p.foto){img[imagem]=p.foto;img[imagem+'-1024']=p.foto;}return {id:p.id,nome:p.nome,descricao:p.descricao,preco:p.precos[0]!/100,imagem,ocasiao:p.categoria}; }) : originais
export const porId = new Map(produtos.map((p) => [p.id, p]))
export const daOcasiao = (slug: string) => (slug === 'todos' ? produtos : produtos.filter((p) => p.ocasiao === slug))
