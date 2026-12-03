import { urlDoComprovante } from '../../api/ficha'
import { mensagemDeErro } from '../../lib/erros'
import { useToast } from '../../ui'

/** Devolve a função que abre o comprovante (URL assinada de 60 s) numa aba nova. */
export function useVerComprovante() {
  const toast = useToast()
  return async function verComprovante(caminho: string) {
    // Abre a aba já no clique (senão o navegador bloqueia) e preenche depois.
    const aba = window.open('about:blank', '_blank')
    if (aba) aba.opener = null
    try {
      const url = await urlDoComprovante(caminho)
      if (aba) aba.location.href = url
      else window.location.assign(url)
    } catch (e) {
      aba?.close()
      toast.mostrar(mensagemDeErro(e))
    }
  }
}
