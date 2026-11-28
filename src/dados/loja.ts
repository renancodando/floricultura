// RNCWEB · dados da loja num lugar só, troca aqui e o site inteiro acompanha
export const loja = {
  nome: 'Cantinho das Flores',
  segmento: 'Floricultura',
  whatsapp: '5531993597928',
  telefone: '(31) 99359-7928',
  cidade: 'Ibirité',
  uf: 'MG',
  redes: {
    instagram: 'https://instagram.com/',
    facebook: 'https://facebook.com/',
    tiktok: 'https://tiktok.com/',
  },
  // cidade -> taxa de entrega (0 = grátis)
  entregas: {} as Record<string, number>,
  desenvolvedor: 'RNCWEB',
}

export type Loja = typeof loja
