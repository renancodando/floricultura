import { faixa, img } from '../dados/imagens'
import { loja } from '../dados/loja'
import { ocasioes } from '../dados/ocasioes'
import { htmlPainelHome } from '../componentes/montador'
import { htmlRodape } from '../componentes/estrutura'
import { icone, linkWhats } from '../util/util'

export const decor = (nome: string, prioridade = false) =>
  `<img class="decor decor--${nome}" srcset="${faixa(nome)}" sizes="(min-width:1536px) 1536px, max(100vw, 760px)" alt="" aria-hidden="true" ${prioridade ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" />`

// anel de luz que gira em volta das artes — SVG puro, o navegador anima no compositor
export const orbita = (classe = '') => `
  <svg class="orbita ${classe}" viewBox="0 0 400 200" aria-hidden="true">
    <defs><linearGradient id="g-orbita${classe}" x1="0" x2="1"><stop offset="0" stop-color="var(--acento)" stop-opacity="0"/><stop offset=".5" stop-color="var(--acento-claro)"/><stop offset="1" stop-color="var(--acento)" stop-opacity="0"/></linearGradient></defs>
    <ellipse cx="200" cy="100" rx="190" ry="62" fill="none" stroke="url(#g-orbita${classe})" stroke-width="1.6" pathLength="100" stroke-dasharray="26 74"/>
  </svg>`

// arte "viva": bloom pulsando por trás, reflexo varrendo só onde tem pixel (máscara = a própria imagem)
export const arteViva = (src: string, alt: string, classe = '', extra = '') => `
  <div class="arte-viva ${classe}" style="--img:url(${src})">
    <span class="arte-viva__bloom" aria-hidden="true"></span>
    <img class="arte" src="${src}" alt="${alt}" ${extra} />
    <span class="arte-viva__brilho" aria-hidden="true"></span>
  </div>`

export const palco = (src: string, alt: string, extra = '') => `
  <span class="raios" aria-hidden="true"></span><span class="nevoa" aria-hidden="true"></span>
  ${arteViva(src, alt, 'flutua', extra)}`

const destaques = [['broto', 'Flores sempre frescas'], ['diamante', 'Arranjos exclusivos'], ['caminhao', 'Entrega com cuidado'], ['coracao', 'Atendimento humanizado']]

const depoimentos = [
  'Atendimento impecável e flores maravilhosas! Super recomendo!',
  'Fiz um pedido de última hora e deu tudo certo. Chegou lindo!',
  'Qualidade, cuidado e muito carinho em cada detalhe. Voltarei mais vezes!',
  'O buquê durou mais de uma semana, perfeito do começo ao fim.',
  'Montei meu buquê pelo site e ficou exatamente como imaginei.',
  'Entrega pontual e a embalagem é um show à parte. Amei!',
]

export const htmlInicio = () => `
<main id="conteudo" class="pagina pagina--inicio">
  <section class="heroi heroi--inicio" data-paralaxe>
    ${decor('inicio-heroi', true)}
    <div class="conteiner">
      <div class="heroi__texto">
        <h1 class="titulo-serif heroi__titulo"><span class="linha-revela">Mais que flores,</span><em class="linha-revela">sentimentos.</em></h1>
        <p class="heroi__desc entra" style="--d:.35s">Arranjos exclusivos, feitos para transformar momentos em lembranças inesquecíveis.</p>
        <a class="botao botao--contorno entra" style="--d:.5s" href="${linkWhats(`Olá, ${loja.nome}! Gostaria de conhecer este modelo de site para floriculturas.`)}" target="_blank" rel="noopener">${icone('whatsapp')} Fale conosco ${icone('seta')}</a>
      </div>
      <div class="heroi__arte heroi__arte--inicio camada" style="--prof:1">
        ${palco(img['cupula-rosa'], 'Rosa encantada em cúpula de vidro', 'width="660" height="630" fetchpriority="high"')}
        ${orbita()}
      </div>
      <a href="#destaques" class="rolar" aria-label="Rolar para baixo">${icone('rato')}<span></span></a>
    </div>
  </section>

  <section class="ocasioes-home" id="destaques">
    ${decor('inicio-ocasioes')}
    <div class="conteiner">
      <ul class="faixa-destaques" data-revelar>
        ${destaques.map(([ic, txt], i) => `<li style="--i:${i}">${icone(ic)}<span>${txt}</span></li>`).join('')}
      </ul>
      <h2 class="titulo-serif titulo-secao" data-revelar>Para cada ocasião,<em>uma flor especial.</em></h2>
      <ul class="cupulas">
        ${ocasioes.map((o, i) => `
          <li data-revelar style="--i:${i}">
            <a class="cupula" href="/ocasioes/${o.slug}" data-link data-inclinar>
              <span class="cupula__vidro">${icone(o.icone, 'cupula__icone')}<span class="cupula__nome">${o.rotulo}</span></span>
              <span class="cupula__base" aria-hidden="true"></span>
            </a>
          </li>`).join('')}
      </ul>
    </div>
  </section>

  <section class="monte" id="monte">
    ${decor('inicio-monte')}
    <div class="conteiner">
      <div class="monte__cartao" data-revelar>
        <div class="monte__texto">
          <p class="selo-texto">Experiência exclusiva</p>
          <h2 class="titulo-serif">Monte seu Buquê</h2>
          <p>Escolha as flores, as cores e o estilo do seu arranjo e crie algo único.</p>
          <button class="botao botao--contorno" data-acao="montar">Personalizar agora ${icone('seta')}</button>
        </div>
        <div class="monte__palco camada" style="--prof:.5">
          ${arteViva(img['buque-rosa'], 'Buquê de rosa iluminado', 'monte__arte flutua flutua--lento', 'width="470" height="436" loading="lazy"')}
        </div>
        ${htmlPainelHome()}
      </div>
    </div>
  </section>

  <section class="historia" id="sobre">
    ${decor('inicio-historia')}
    <div class="conteiner">
      <div class="historia__arte" data-revelar>${arteViva(img['tulipa-rosa'], '', 'balanca', 'width="510" height="306" loading="lazy"')}</div>
      <div class="historia__texto" data-revelar>
        <p class="selo-texto">Sobre a ${loja.nome}</p>
        <h2 class="titulo-serif">Sobre o demonstrativo</h2>
        <p>A RNCWEB desenvolve experiências digitais para empresas. Este modelo demonstra como uma floricultura pode apresentar seus buquês, personalizar arranjos e receber pedidos pelo WhatsApp.</p>
      </div>
      <ul class="historia__valores">
        ${[['selo', 'Qualidade e<br>cuidado'], ['folha', 'Beleza em<br>cada detalhe'], ['pessoas', 'Clientes<br>que confiam']]
          .map(([ic, t], i) => `<li data-revelar style="--i:${i}">${icone(ic)}<span>${t}</span></li>`).join('')}
      </ul>
    </div>
  </section>

  <section class="depoimentos">
    ${decor('inicio-depoimentos')}
    <div class="conteiner">
      <div class="entrega-barra" data-revelar>
        ${icone('caminhao', 'entrega-barra__icone')}
        <div><h2>Entregamos na sua região</h2><p>Mais praticidade, segurança e pontualidade.</p></div>
        <button class="botao botao--contorno botao--fino" data-acao="entrega">${icone('pino')} Consultar entrega ${icone('seta')}</button>
      </div>
      <h2 class="titulo-serif titulo-depo" data-revelar>Exemplos de <em>depoimentos</em></h2>
      <div class="carrossel" data-carrossel>
        <ul class="carrossel__trilho" tabindex="0" aria-label="Depoimentos">
          ${depoimentos.map((d) => `<li class="depo"><span class="depo__aspas" aria-hidden="true">“</span><p>“${d}”</p><span class="estrelas" aria-label="5 estrelas">★★★★★</span></li>`).join('')}
        </ul>
        <div class="carrossel__pontos" role="tablist" aria-label="Navegar depoimentos"></div>
      </div>
    </div>
  </section>

  <section class="cta">
    ${decor('inicio-cta')}
    <div class="conteiner">
      <h2 class="titulo-serif" data-revelar>Transforme um momento especial<em>em uma lembrança inesquecível.</em></h2>
      <a class="botao botao--contorno botao--grande pulsa" data-revelar href="${linkWhats(`Olá, ${loja.nome}! Tenho interesse em um site para minha floricultura.`)}" target="_blank" rel="noopener">${icone('whatsapp')} Fale no WhatsApp ${icone('seta')}</a>
    </div>
  </section>
</main>
${htmlRodape('inicio')}`
// RNCWEB
