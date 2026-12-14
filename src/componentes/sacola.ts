import { dadosAdmin } from '../dados/admin'
import { img } from '../dados/imagens'
import { loja } from '../dados/loja'
import { alterarQtd, estado, remover, totalItens, totalValor } from '../estado'
import { $, esc, icone, linkWhats, reais, reduzMovimento } from '../util/util'

export const htmlGavetaSacola = () => `
  <dialog class="gaveta" id="sacola" aria-labelledby="sacola-titulo">
    <div class="gaveta__topo">
      <h2 id="sacola-titulo" class="titulo-serif">${icone('sacola')} Sua sacola</h2>
      <button class="dialogo__fechar" data-acao="fechar" aria-label="Fechar">${icone('fechar')}</button>
    </div>
    <ul class="gaveta__lista" data-lista-sacola></ul>
    <div class="gaveta__rodape">
      <p class="gaveta__total"><span>Subtotal</span><strong data-total-sacola>R$ 0,00</strong></p>
      <p class="gaveta__nota">${icone('caminhao')} Frete confirmado pela floricultura antes do pagamento.</p>
      <button type="button" class="botao botao--cheio botao--largo" data-finalizar>Finalizar pedido ${icone('seta')}</button>
      <button class="botao-texto" data-acao="fechar">Continuar escolhendo</button>
    </div>
  </dialog>
  <dialog id="checkout" aria-labelledby="checkout-titulo" style="width:min(94vw,640px);max-height:90dvh;overflow:auto;padding:clamp(16px,4vw,32px);background:#241216;color:#fff;border:1px solid #a77b68;border-radius:16px;">
    <form id="pedido-form" style="display:grid;gap:16px">
      <h2 id="checkout-titulo" class="titulo-serif">Finalizar pedido</h2>
      <div data-resumo-pedido></div>
      ${campo("Mensagem do cartão","cartao",false,"textarea")}
      <h3>Quem paga</h3>
      ${campo("Nome","pagador")}${campo("WhatsApp","whatsapp",true,"tel")}
      <h3>Entrega</h3>
      ${campo("Data","data",true,"date")}
      <label>Período<select name="periodo" required style="${estiloCampo}"><option>Manhã</option><option>Tarde</option><option>A combinar</option></select></label>
      <h3>Quem recebe</h3>
      ${campo("Nome","recebedor")}${campo("Telefone","telefone",true,"tel")}
      <h3>Endereço</h3>
      ${campo("Cidade / UF","regiao")}${campo("CEP","cep")}${campo("Bairro","bairro")}${campo("Referência / localização (link do Maps opcional)","localizacao",false)}${campo("Endereço completo, número e complemento","endereco",true,"textarea")}${campo("Observações","observacao",false,"textarea")}
      <label>Pagamento preferido<select name="pagamento" style="${estiloCampo}"><option>Pix</option><option>Cartão (a confirmar)</option><option>Dinheiro (a confirmar)</option></select></label>
      <label><input type="checkbox" required> Estou ciente de que flores, cores e itens podem variar conforme estação e estoque.</label>
      <label><input type="checkbox" required> Entendo que os valores são ilustrativos e que estoque, entrega e pagamento serão confirmados com a loja.</label>
      <p>Nenhuma cobrança é realizada pelo site. Confirme todos os valores com a loja antes de pagar.</p>
      <button class="botao botao--cheio botao--largo" type="submit">Enviar pedido para confirmação</button>
      <button type="button" class="botao-texto" data-voltar-pedido>Voltar à sacola</button>
    </form>
  </dialog>`

export function renderSacola() {
  const n = totalItens()
  const contador = $('.botao-sacola .contador')
  if (contador) {
    contador.hidden = n === 0
    contador.textContent = String(n)
  }
  const lista = $('[data-lista-sacola]')
  if (!lista) return
  lista.innerHTML = estado.carrinho.length
    ? estado.carrinho.map((i) => `
      <li class="item-sacola">
        <img src="${img[i.imagem]}" style="filter:${i.filtro ?? ''}" alt="" width="72" height="72" loading="lazy" />
        <div class="item-sacola__info">
          <strong>${esc(i.nome)}</strong>
          ${i.detalhes ? `<small>${esc(i.detalhes)}</small>` : ''}
          <span>${reais(i.preco)}</span>
        </div>
        <div class="item-sacola__qtd">
          <button data-acao="qtd" data-chave="${i.chave}" data-delta="-1" aria-label="Diminuir">${icone('menos')}</button>
          <output>${i.qtd}</output>
          <button data-acao="qtd" data-chave="${i.chave}" data-delta="1" aria-label="Aumentar">${icone('mais')}</button>
        </div>
        <button class="item-sacola__remover" data-acao="remover" data-chave="${i.chave}" aria-label="Remover">${icone('lixeira')}</button>
      </li>`).join('')
    : `<li class="sacola-vazia">${icone('flor')}<p>Sua sacola ainda está sem flores.</p><a href="/ocasioes" data-link class="botao botao--contorno">Ver buquês ${icone('seta')}</a></li>`
  $('[data-total-sacola]')!.textContent = reais(totalValor())
  const fim = $<HTMLButtonElement>('[data-finalizar]')!
  fim.disabled = n === 0
  fim.classList.toggle('desativado', n === 0)
}

export const mudarQtd = (chave: string, delta: number) => alterarQtd(chave, delta)
export const tirar = (chave: string) => remover(chave)

// o buquê "voa" até a sacola num arco; quem tem reduced-motion só ganha o pulso no ícone
export function animarParaSacola(origem: HTMLElement, depois: () => void) {
  const alvo = $('.botao-sacola')
  if (!alvo || reduzMovimento.matches) return void (depois(), pulsar())
  const a = origem.getBoundingClientRect()
  const b = alvo.getBoundingClientRect()
  const clone = origem.cloneNode(true) as HTMLElement
  Object.assign(clone.style, {
    position: 'fixed', left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`,
    margin: '0', zIndex: '999', pointerEvents: 'none', mixBlendMode: 'screen',
  })
  document.body.append(clone)
  const dx = b.left + b.width / 2 - (a.left + a.width / 2)
  const dy = b.top + b.height / 2 - (a.top + a.height / 2)
  clone.animate([
    { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
    { transform: `translate(${dx * 0.35}px,${dy - 140}px) scale(.6) rotate(-12deg)`, opacity: 1, offset: 0.45 },
    { transform: `translate(${dx}px,${dy}px) scale(.08) rotate(20deg)`, opacity: 0.4 },
  ], { duration: 820, easing: 'cubic-bezier(.55,0,.35,1)' }).onfinish = () => {
    clone.remove()
    depois()
    pulsar()
  }
}

function pulsar() {
  document.dispatchEvent(new CustomEvent('sacola:pousou'))
  $('.botao-sacola')?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35) rotate(-8deg)' }, { transform: 'scale(1)' }], { duration: 480, easing: 'cubic-bezier(.3,1.6,.5,1)' })
}
// RNCWEB

const estiloCampo = 'display:block;width:100%;box-sizing:border-box;margin-top:6px;padding:12px;border:1px solid #a77b68;border-radius:8px;background:#321d22;color:#fff;font:inherit;color-scheme:dark'
function campo(label: string, nome: string, obrigatorio = true, tipo = 'text') {
  const attrs = `name="${nome}" ${obrigatorio ? 'required' : ''} style="${estiloCampo}"`
  return `<label>${label}${tipo === 'textarea' ? `<textarea ${attrs} rows="3" maxlength="500"></textarea>` : `<input ${attrs} type="${tipo}" ${tipo === 'date' ? '' : 'maxlength="120"'}></label>`}`
}
document.addEventListener('click', (e) => {
  const el = e.target as HTMLElement
  if (el.closest('[data-finalizar]') && totalItens()) {
    const texto = [ 'Olá, RNCWEB! Quero solicitar um pedido demonstrativo.', ...estado.carrinho.map(i => i.qtd + ' × ' + i.nome + ' — ' + reais(i.preco * i.qtd) + (i.detalhes ? ' — ' + i.detalhes : '')), 'Subtotal: ' + reais(totalValor()) ].join('\n')
    const caminho = '/rnc-checkout.js'
    import(/* @vite-ignore */ caminho).then(({ abrirCheckout }) => abrirCheckout({texto,telefone:loja.whatsapp,centavos:typeof dadosAdmin?.config.freteCentavos==='number'?Math.round(totalValor()*100)+dadosAdmin.config.freteCentavos:null,entrega:true,subtotalCentavos:Math.round(totalValor()*100),freteCentavos:dadosAdmin?.config.freteCentavos,escolherRecebimento:true})).catch(() => alert('Não foi possível abrir o checkout. Tente novamente.'))
  }
  if (el.closest('[data-voltar-pedido]')) {
    $<HTMLDialogElement>('#checkout')?.close()
    $<HTMLDialogElement>('#sacola')?.showModal()
  }
})
document.addEventListener('submit', (e) => {
  const form = e.target as HTMLFormElement
  if (form.id !== 'pedido-form') return
  e.preventDefault()
  if (!totalItens() || !form.reportValidity()) return
  const dados = new FormData(form)
  const v = (k: string) => String(dados.get(k) ?? '').trim() || 'Não informado'
  const id = Date.now().toString(36).toUpperCase()
  const mensagem = [
    `Olá, ${loja.nome}! Gostaria de consultar este pedido e confirmar valores e disponibilidade:`,
    `*Pedido #${id}*`, '',
    ...estado.carrinho.map(i => `• ${i.qtd}x ${i.nome} (${reais(i.preco*i.qtd)})${i.detalhes ? ' — '+i.detalhes : ''}`),
    `Produtos: ${reais(totalValor())}`, `Frete (${v('regiao')}): a confirmar`,
    '_Ciente: flores, cores e itens podem variar conforme a estação e o estoque._',
    `*Subtotal: ${reais(totalValor())} + frete a confirmar*`, `Pagamento: ${v('pagamento')}`, '',
    `Mensagem do cartão: "${v('cartao')}"`, '', '*Quem paga*',
    `Nome: ${v('pagador')}`, `WhatsApp: ${v('whatsapp')}`, '',
    '*Entrega*', `${v('data').split('-').reverse().join('/')}, ${v('periodo')}`, '',
    '*Quem recebe*', `Nome: ${v('recebedor')}`, `Telefone: ${v('telefone')}`, '',
    '*Endereço*', `Cidade/UF: ${v('regiao')}`, `CEP: ${v('cep')}`, `Bairro: ${v('bairro')}`, `Endereço: ${v('endereco')}`, `Referência/localização: ${v('localizacao')}`, '',
    `Observação: ${v('observacao')}`, '', 'Solicitação de pedido — confirmar estoque, frete, valor final e pagamento antes de qualquer cobrança.'
  ].join('\n')
  window.location.href = linkWhats(mensagem)
})
