// RNCWEB
import { loja } from '../dados/loja'
import { ocasioes } from '../dados/ocasioes'
import { icone, linkWhats } from '../util/util'

export const marca = (classe = '') => `
  <a href="/" data-link class="marca ${classe}" aria-label="${loja.nome} ${loja.segmento} — início">
    ${icone('tulipa', 'marca__icone')}<span class="marca__divisor"></span>
    <span class="marca__texto"><strong>${loja.nome}</strong><small>${loja.segmento}</small></span>
  </a>`

const whatsGeral = () => linkWhats(`Olá, ${loja.nome}! Gostaria de informações sobre flores e presentes.`)

const links = [
  ['inicio', '/', 'Início'], ['ocasioes', '/ocasioes', 'Ocasiões'], ['monte', '/#monte', 'Monte seu Buquê'],
  ['sobre', '/#sobre', 'Sobre'], ['contato', '/#contato', 'Contato'],
]

export const htmlCabecalho = () => `
  <a class="pular" href="#conteudo">Pular para o conteúdo</a>
  <header class="cabecalho" id="cabecalho">
    <div class="cabecalho__barra">
      ${marca()}
      <nav class="nav" aria-label="Principal">
        ${links.map(([id, href, txt]) => id === 'ocasioes'
          ? `<div class="nav__grupo"><a href="${href}" data-link data-nav="${id}">${txt}</a>
              <div class="nav__menu">${ocasioes.map((o) => `<a href="/ocasioes/${o.slug}" data-link>${icone(o.icone)}<span>${o.rotulo}</span></a>`).join('')}</div></div>`
          : `<a href="${href}" data-link data-nav="${id}">${txt}</a>`).join('')}
        <span class="nav__indicador" aria-hidden="true"></span>
      </nav>
      <div class="cabecalho__acoes">
        <a class="pilula-whats" href="${whatsGeral()}" target="_blank" rel="noopener" aria-label="Conversar no WhatsApp">${icone('whatsapp')}</a>
        <button class="botao-sacola" data-acao="abrir-sacola" aria-label="Abrir sacola">${icone('sacola')}<span class="contador" hidden>0</span></button>
        <button class="botao-menu" data-acao="menu" aria-label="Menu" aria-expanded="false" aria-controls="menu-movel"><i></i><i></i><i></i></button>
      </div>
    </div>
  </header>
  <div class="menu-movel" id="menu-movel">
    <nav>${links.map(([, href, txt], i) => `<a href="${href}" data-link style="--i:${i}">${txt}</a>`).join('')}</nav>
    <div class="menu-movel__ocasioes">${ocasioes.map((o, i) => `<a href="/ocasioes/${o.slug}" data-link style="--i:${i + 5}">${icone(o.icone)}<span>${o.rotulo}</span></a>`).join('')}</div>
    <a class="botao botao--cheio" href="${whatsGeral()}" target="_blank" rel="noopener">${icone('whatsapp')} Fale no WhatsApp</a>
  </div>`

const redes = () => `<a href="${whatsGeral()}" target="_blank" rel="noopener" aria-label="WhatsApp Floricultura do Bairro">${icone('whatsapp')}</a>`

const navRodape = (extra = '') => `${links.map(([, href, txt]) => `<a href="${href}" data-link>${txt}</a>`).join('')}${extra}`
const ano = new Date().getFullYear()
const assinatura = `<p class="assinatura">Site demonstrativo · Desenvolvido por <strong>${loja.desenvolvedor}</strong></p>`

export function htmlRodape(variante: 'inicio' | 'vitrine' | 'catalogo') {
  if (variante === 'vitrine') {
    return `<footer class="rodape rodape--vitrine" id="contato">
      <div class="conteiner rodape__grade">
        ${marca('marca--grande')}
        <div class="rodape__bloco"><h3>Navegação</h3><nav class="rodape__colunas">${navRodape('<a href="#" data-acao="privacidade">Política de Privacidade</a>')}</nav></div>
        <div class="rodape__bloco"><h3>Fale conosco</h3>
          <a class="rodape__contato" href="${whatsGeral()}" target="_blank" rel="noopener">${icone('whatsapp')} ${loja.telefone}</a>
          <p class="rodape__contato">${icone('pino')} ${loja.cidade} – ${loja.uf}</p></div>
        <div class="rodape__bloco"><h3>Contato</h3><div class="redes">${redes()}</div><a class="rodape__contato" href="${whatsGeral()}" target="_blank" rel="noopener">${loja.telefone}</a><p>Rua Major Matheus, 766 — Vila dos Lavradores, Botucatu/SP · CEP 18609-083</p><p>Seg–sex 9h–19h · Sáb 9h–18h · Dom e feriados fechado</p><p><a href="tel:+551438153113">(14) 3815-3113</a> · <a href="mailto:alecestaseflores@gmail.com">E-mail</a></p><p><a href="https://www.instagram.com/floriculturadobairro/" target="_blank" rel="noopener">Instagram</a> · <a href="https://www.facebook.com/profile.php?id=61575494420565" target="_blank" rel="noopener">Facebook</a> · <a href="https://www.google.com/maps/search/?api=1&query=Rua+Major+Matheus+766+Botucatu+SP" target="_blank" rel="noopener">Como chegar</a></p><p>Catálogo, valores e entrega ilustrativos; confirme com a loja.</p></div>
      </div>
      ${assinatura}
    </footer>`
  }
  if (variante === 'catalogo') {
    return `<footer class="rodape rodape--catalogo" id="contato">
      <div class="conteiner rodape__grade">
        ${marca()}
        <div class="rodape__bloco"><h3>Navegação</h3><nav class="rodape__linha">${navRodape()}</nav></div>
        <div class="rodape__bloco"><h3>Atendimento</h3><a class="rodape__contato" href="${whatsGeral()}" target="_blank" rel="noopener">${icone('whatsapp')} ${loja.telefone}</a><p>Rua Major Matheus, 766 — Vila dos Lavradores, Botucatu/SP · CEP 18609-083</p><p>Seg–sex 9h–19h · Sáb 9h–18h · Dom e feriados fechado</p><p><a href="tel:+551438153113">(14) 3815-3113</a> · <a href="mailto:alecestaseflores@gmail.com">E-mail</a></p><p><a href="https://www.instagram.com/floriculturadobairro/" target="_blank" rel="noopener">Instagram</a> · <a href="https://www.facebook.com/profile.php?id=61575494420565" target="_blank" rel="noopener">Facebook</a> · <a href="https://www.google.com/maps/search/?api=1&query=Rua+Major+Matheus+766+Botucatu+SP" target="_blank" rel="noopener">Como chegar</a></p><p>Catálogo, valores e entrega ilustrativos; confirme com a loja.</p></div>
        <div class="rodape__bloco"><h3>Contato</h3><div class="redes">${redes()}</div><a class="rodape__contato" href="${whatsGeral()}" target="_blank" rel="noopener">${loja.telefone}</a><p>Rua Major Matheus, 766 — Vila dos Lavradores, Botucatu/SP · CEP 18609-083</p><p>Seg–sex 9h–19h · Sáb 9h–18h · Dom e feriados fechado</p><p><a href="tel:+551438153113">(14) 3815-3113</a> · <a href="mailto:alecestaseflores@gmail.com">E-mail</a></p><p><a href="https://www.instagram.com/floriculturadobairro/" target="_blank" rel="noopener">Instagram</a> · <a href="https://www.facebook.com/profile.php?id=61575494420565" target="_blank" rel="noopener">Facebook</a> · <a href="https://www.google.com/maps/search/?api=1&query=Rua+Major+Matheus+766+Botucatu+SP" target="_blank" rel="noopener">Como chegar</a></p><p>Catálogo, valores e entrega ilustrativos; confirme com a loja.</p></div>
      </div>
      <p class="rodape__copy"><span>© ${ano} ${loja.nome} ${loja.segmento}. Todos os direitos reservados.</span></p>
      ${assinatura}
    </footer>`
  }
  return `<footer class="rodape rodape--inicio">
    <div class="conteiner rodape__grade">
      ${marca()}
      <div class="rodape__bloco"><h3>Navegação</h3><nav class="rodape__linha">${navRodape()}</nav></div>
      <div class="rodape__bloco"><h3>Contato</h3><div class="redes">${redes()}</div><a class="rodape__contato" href="${whatsGeral()}" target="_blank" rel="noopener">${loja.telefone}</a><p>Rua Major Matheus, 766 — Vila dos Lavradores, Botucatu/SP · CEP 18609-083</p><p>Seg–sex 9h–19h · Sáb 9h–18h · Dom e feriados fechado</p><p><a href="tel:+551438153113">(14) 3815-3113</a> · <a href="mailto:alecestaseflores@gmail.com">E-mail</a></p><p><a href="https://www.instagram.com/floriculturadobairro/" target="_blank" rel="noopener">Instagram</a> · <a href="https://www.facebook.com/profile.php?id=61575494420565" target="_blank" rel="noopener">Facebook</a> · <a href="https://www.google.com/maps/search/?api=1&query=Rua+Major+Matheus+766+Botucatu+SP" target="_blank" rel="noopener">Como chegar</a></p><p>Catálogo, valores e entrega ilustrativos; confirme com a loja.</p></div>
    </div>
    ${assinatura}
  </footer>`
}

export const htmlDialogoPrivacidade = () => `
  <dialog class="dialogo dialogo--texto" id="privacidade" aria-labelledby="priv-titulo">
    <button class="dialogo__fechar" data-acao="fechar" aria-label="Fechar">${icone('fechar')}</button>
    <h2 id="priv-titulo" class="titulo-serif">Política de <em>Privacidade</em></h2>
    <p>Este site é demonstrativo. Use somente informações fictícias ao simular um pedido. O WhatsApp abre uma conversa com a Floricultura do Bairro. Não envie pedidos de teste sem combinar com a loja.</p>
    <p>A sacola e os favoritos ficam salvos só no seu navegador. Para pedir a exclusão de qualquer informação, é só chamar a gente no WhatsApp.</p>
  </dialog>`
