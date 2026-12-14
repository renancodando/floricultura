import '@fontsource/cormorant-garamond/500.css'
import '@fontsource/cormorant-garamond/600.css'
import '@fontsource/cormorant-garamond/500-italic.css'
import '@fontsource-variable/montserrat/wght.css'
import './estilos/principal.scss'
const pronto = (window as Window & { RNCPronto?: Promise<unknown> }).RNCPronto
void Promise.resolve(pronto).then(() => import('./principal'))
