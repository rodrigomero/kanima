/** Página provisória: só o título. Cada tela real entra na sua etapa. */
export function Pagina({ titulo }: { titulo: string }) {
  return <h1 style={{ margin: 0, font: 'var(--text-title-page)' }}>{titulo}</h1>
}
