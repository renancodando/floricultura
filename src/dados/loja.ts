// RNCWEB · dados da loja num lugar só, troca aqui e o site inteiro acompanha
export const loja = {
  nome: 'Floricultura do Bairro',
  segmento: 'Flores & presentes',
  whatsapp: '5514997764117',
  telefone: '(14) 99776-4117',
  cidade: 'Botucatu',
  uf: 'SP',
  redes: {
    instagram: 'https://www.instagram.com/floriculturadobairro/',
    facebook: 'https://www.facebook.com/profile.php?id=61575494420565',
    tiktok: '',
  },
  // cidade -> taxa de entrega (0 = grátis)
  entregas: {} as Record<string, number>,
  desenvolvedor: 'RNCWEB',
}

export type Loja = typeof loja
