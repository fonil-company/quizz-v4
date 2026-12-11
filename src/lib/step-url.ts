const PROCESSING_STEP = 12;

/**
 * Caminho exibido na URL em cada tela: boas-vindas = "/", nome = "/etapa1", ...,
 * formulário final = "/etapa11", resultado = "/etapa12".
 * A tela de processamento não é uma etapa do usuário e mantém "/etapa11".
 */
export function stepPath(step: number): string {
  if (step <= 0) return '/';
  return `/etapa${step >= PROCESSING_STEP ? step - 1 : step}`;
}
