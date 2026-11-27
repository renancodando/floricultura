// RNCWEB · dados da loja num lugar só, troca aqui e o site inteiro acompanha
export const loja = {
  nome: 'Florescer',
  segmento: 'Floricultura',
  whatsapp: '5528992745086',
  telefone: '(28) 99274-5086',
  cidade: 'Piúma',
  uf: 'ES',
  redes: {
    instagram: 'https://instagram.com/',
    facebook: 'https://facebook.com/',
    tiktok: 'https://tiktok.com/',
  },
  // cidade -> taxa de entrega (0 = grátis)
  entregas: { 'Piúma': 0, 'Iconha': 12, 'Anchieta': 15, 'Itapemirim': 15, 'Marataízes': 18, 'Rio Novo do Sul': 20 } as Record<string, number>,
  desenvolvedor: 'RNCWEB',
}

export type Loja = typeof loja
