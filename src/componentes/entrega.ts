import { loja } from '../dados/loja'
import { $, esc, icone, linkWhats, reais } from '../util/util'

export const htmlDialogoEntrega = () => `
  <dialog class="dialogo dialogo--entrega" id="entrega" aria-labelledby="entrega-titulo">
    <button class="dialogo__fechar" data-acao="fechar" aria-label="Fechar">${icone('fechar')}</button>
    <div class="entrega-modal">
      <span class="entrega-modal__icone">${icone('caminhao')}</span>
      <h2 id="entrega-titulo" class="titulo-serif">Consultar <em>entrega</em></h2>
      <p>Digite seu CEP para localizar o endereço e consultar disponibilidade de entrega.</p>
      <label class="campo campo--cep">
        <span class="sr">CEP</span>
        ${icone('pino')}
        <input id="cep" inputmode="numeric" autocomplete="postal-code" placeholder="00000-000" maxlength="9" />
      </label>
      <div class="entrega-modal__resultado" aria-live="polite" data-resultado-cep></div>
      <p class="entrega-modal__cidades">Consulta ilustrativa de entrega — site demonstrativo.</p>
    </div>
  </dialog>`

let controle: AbortController | undefined

export function mascararCep(input: HTMLInputElement) {
  const d = input.value.replace(/\D/g, '').slice(0, 8)
  input.value = d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d
  const saida = $('[data-resultado-cep]')!
  if (d.length < 8) return void (saida.innerHTML = '')
  controle?.abort()
  controle = new AbortController()
  saida.innerHTML = `<span class="carregando"></span> Consultando…`
  fetch(`https://viacep.com.br/ws/${d}/json/`, { signal: controle.signal })
    .then((r) => r.json())
    .then((c: { erro?: boolean; localidade: string; uf: string; bairro: string }) => {
      if (c.erro) return void (saida.innerHTML = `<p class="aviso">CEP não encontrado. Confere os números?</p>`)
      const taxa = c.uf === loja.uf ? loja.entregas[c.localidade] : undefined
      const lugar = esc([c.bairro, `${c.localidade}/${c.uf}`].filter(Boolean).join(', '))
      saida.innerHTML = taxa !== undefined
        ? `<p class="ok">${icone('confere')} Entregamos em <strong>${lugar}</strong>!<br>Taxa: <strong>${taxa ? reais(taxa) : 'grátis'}</strong> · entrega no mesmo dia para pedidos até 15h.</p>`
        : `<p class="aviso">CEP localizado: <strong>${lugar}</strong>. Consulte prazo e taxa com a Floricultura do Bairro.</p>
           <a class="botao botao--contorno" target="_blank" rel="noopener" href="${linkWhats(`Olá, Floricultura do Bairro! Gostaria de consultar entrega para o CEP ${d}, ${c.bairro}, ${c.localidade}/${c.uf}. Qual o prazo e a taxa?`)}">${icone('whatsapp')} Perguntar no WhatsApp</a>`
    })
    .catch((e) => { if (e.name !== 'AbortError') saida.innerHTML = `<p class="aviso">Sem conexão agora. Tenta de novo em instantes.</p>` })
}
// RNCWEB
