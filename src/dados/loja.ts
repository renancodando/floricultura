import { dadosAdmin } from './admin'
// RNCWEB · dados da loja num lugar só, troca aqui e o site inteiro acompanha
export const loja = {
  nome: 'RNCWEB',
  segmento: 'Flores & presentes',
  whatsapp: '5528992745086',
  telefone: '(28) 99274-5086',
  cidade: 'A combinar',
  uf: 'ES',
  redes: {
    instagram: '',
    facebook: '',
    tiktok: '',
  },
  // cidade -> taxa de entrega (0 = grátis)
  entregas: {} as Record<string, number>,
  desenvolvedor: 'RNCWEB',
}

if(dadosAdmin){loja.nome=dadosAdmin.config.nome;loja.whatsapp=dadosAdmin.config.whatsapp;loja.telefone=dadosAdmin.config.whatsapp;}
export type Loja = typeof loja
