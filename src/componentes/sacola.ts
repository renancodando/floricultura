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
      <p class="gaveta__nota">${icone('caminhao')} Taxa de entrega calculada pelo CEP no WhatsApp.</p>
      <a class="botao botao--cheio botao--largo" data-finalizar href="#" target="_blank" rel="noopener">${icone('whatsapp')} Finalizar pelo WhatsApp ${icone('seta')}</a>
      <button class="botao-texto" data-acao="fechar">Continuar escolhendo</button>
    </div>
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
  const fim = $<HTMLAnchorElement>('[data-finalizar]')!
  fim.classList.toggle('desativado', n === 0)
  fim.href = linkWhats(`Olá, ${loja.nome}! Quero fazer este pedido 💐\n\n${estado.carrinho
    .map((i) => `• ${i.qtd}x ${i.nome}${i.detalhes ? ` (${i.detalhes})` : ''} — ${reais(i.preco * i.qtd)}`).join('\n')}\n\nSubtotal: ${reais(totalValor())}`)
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
