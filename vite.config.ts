// RNCWEB
import { defineConfig, type Plugin } from 'vite'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const lucide: Record<string, string> = {
  presente: 'gift', coracao: 'heart', 'coracao-mais': 'heart-plus', 'aperto-coracao': 'heart-handshake',
  capelo: 'graduation-cap', calendario: 'calendar-days', broto: 'sprout', diamante: 'gem', caminhao: 'truck',
  flor: 'flower-2', paleta: 'palette', seta: 'arrow-right', 'chevron-dir': 'chevron-right',
  'chevron-esq': 'chevron-left', 'chevron-baixo': 'chevron-down', selo: 'badge-check', folha: 'leaf',
  pessoas: 'users', pino: 'map-pin', estrela: 'star', casa: 'house', sacola: 'shopping-bag',
  carrinho: 'shopping-cart', grade: 'layout-grid', lista: 'list', escudo: 'shield-check', cartao: 'credit-card',
  bolo: 'cake', fechar: 'x', mais: 'plus', menos: 'minus', menu: 'menu', confere: 'check', lixeira: 'trash-2',
  mensagem: 'message-circle-heart',
}

const marcas: Record<string, string> = { whatsapp: 'whatsapp', instagram: 'instagram', facebook: 'facebook', tiktok: 'tiktok' }

// lucide não tem anel de noivado nem tulipa-logo, então vão na mão mesmo
const proprios: Record<string, string> = {
  anel: '<circle cx="12" cy="15" r="6"/><path d="M9.6 9.5 8 6.6 9.8 4h4.4L16 6.6l-1.6 2.9"/><path d="M8 6.6h8M12 4v2.6"/>',
  aneis: '<circle cx="9" cy="14.5" r="5.5"/><circle cx="15" cy="14.5" r="5.5"/><path d="m13.2 6.3 1.8-2.3 1.8 2.3-1.8 1.8z"/>',
  tulipa: '<path d="M12 22v-8"/><path d="M12 14c-3.6 0-6-2.7-6-6.6V3.6l3 2.2L12 2.6l3 3.2 3-2.2v3.8c0 3.9-2.4 6.6-6 6.6Z"/><path d="M12 22c-3 0-6-2.2-7.6-5.6 3 .2 5.8 1.9 7.6 5.6Zm0 0c3 0 6-2.2 7.6-5.6-3 .2-5.8 1.9-7.6 5.6Z"/>',
  rosa: '<path d="M7 7.6c0 4.4 2.2 6.6 5 6.6s5-2.2 5-6.6c-1.7.9-3.4.5-5-2-1.6 2.5-3.3 2.9-5 2Z"/><path d="M12 5.6c1.4-1.6 3.2-2 4.4-1.4M12 5.6c-1.4-1.6-3.2-2-4.4-1.4M10.4 9.6c.6 1 2.6 1 3.2-.4"/><path d="M12 14.2V22"/><path d="M12 19c-2.2 0-3.8-1.2-4.4-3.2 2.2-.1 3.8 1.1 4.4 3.2Zm0-1.4c2.2 0 3.8-1.2 4.4-3.2-2.2-.1-3.8 1.1-4.4 3.2Z"/>',
  laco: '<path d="M12 11.5C10 8 5.6 6 4 7.6s1 5.6 8 3.9Zm0 0c2-3.5 6.4-5.5 8-3.9s-1 5.6-8 3.9Z"/><path d="m11 12.4-3 8.1 2.2-.9 1.2 2 .6-4.6m1-4.6 3 8.1-2.2-.9-1.2 2"/>',
  rato: '<rect x="7" y="3" width="10" height="16" rx="5"/><path d="M12 7v3" class="roda"/>',
}

function conteudoSvg(arq: string) {
  const txt = readFileSync(arq, 'utf8')
  return txt.slice(txt.indexOf('>', txt.indexOf('<svg')) + 1, txt.lastIndexOf('</svg>')).replace(/<title>.*?<\/title>/, '').trim()
}

function spriteIcones(): Plugin {
  return {
    name: 'sprite-icones',
    transformIndexHtml(html) {
      const tracejado = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"'
      const simbolos = [
        ...Object.entries(lucide).map(([id, n]) =>
          `<symbol id="i-${id}" ${tracejado}>${conteudoSvg(resolve('node_modules/lucide-static/icons', `${n}.svg`))}</symbol>`),
        ...Object.entries(proprios).map(([id, c]) => `<symbol id="i-${id}" ${tracejado}>${c}</symbol>`),
        ...Object.entries(marcas).map(([id, n]) =>
          `<symbol id="i-${id}" viewBox="0 0 24 24" fill="currentColor">${conteudoSvg(resolve('node_modules/simple-icons/icons', `${n}.svg`))}</symbol>`),
      ].join('').replace(/\s*\n\s*/g, ' ')
      return html.replace('<body>', `<body><svg width="0" height="0" style="position:absolute" aria-hidden="true">${simbolos}</svg>`)
    },
  }
}

export default defineConfig({
  plugins: [spriteIcones()],
  build: { target: 'es2020', cssMinify: 'lightningcss', assetsInlineLimit: 2048, modulePreload: { polyfill: false } },
  css: { preprocessorOptions: { scss: { api: 'modern-compiler' } } },
})
