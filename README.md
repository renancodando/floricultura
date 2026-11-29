# RNCWEB — Demonstrativo de floricultura

Modelo demonstrativo da RNCWEB: buquês por ocasião, montador de buquê, sacola com pedido pelo WhatsApp e consulta de entrega por CEP.

## Rodando

```bash
npm install
npm run dev
```

Build de produção: `npm run build` (sai em `dist/`, pronto pra Vercel — o `vercel.json` já cuida das rotas).

## Onde mexer

- `src/dados/loja.ts` — nome, WhatsApp, cidade, redes e taxas de entrega
- `src/dados/produtos.ts` — buquês, preços e ocasiões
- `src/dados/ocasioes.ts` — textos e layout de cada ocasião
- `scripts/gerar-imagens.py` — recorta as ilustrações dos mockups em `referencias/` (`npm run imagens`)

Desenvolvido por RNCWEB.
