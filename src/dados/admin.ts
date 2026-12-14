export type DadosAdmin = { config: { nome:string; whatsapp:string; freteCentavos:number|null }, produtos: { id:string; nome:string; descricao:string; categoria:string; precos:number[]; imagem:string; foto:string; ativo:boolean }[] }
export const dadosAdmin = (window as Window & { RNCAdmin?: DadosAdmin }).RNCAdmin
