import { useEffect, useRef } from 'react'

/**
 * Hook personalizado que ignora a primeira execução do useEffect.
 *
 * @param effect - Função de efeito (como no useEffect).
 * @param deps - Array de dependências do useEffect.
 */
export function useEffectIgnoreFirst(
  effect: () => void | (() => void),
  deps: any[]
): void {
  const isFirstRender = useRef(true)

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false

      return
    }

    return effect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
