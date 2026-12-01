import '@testing-library/jest-dom/vitest'

// O jsdom não implementa o <dialog> modal: simula só o que o Modal usa.
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '')
    // como o navegador: o foco vai para o primeiro controle de dentro
    this.querySelector<HTMLElement>(
      'input, select, textarea, button, [href], [tabindex]',
    )?.focus()
  }
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open')
  }
}
