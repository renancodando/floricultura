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

export type Loja = typeof loja
