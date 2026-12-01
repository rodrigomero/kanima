import { corpoDoErroDeFuncao, ERRO_PADRAO, mensagemDeErro } from './erros'

describe('mensagemDeErro', () => {
  it('usa a mensagem do erro (RPC/Postgrest)', () => {
    expect(
      mensagemDeErro({ message: 'Aula já registrada.', code: 'P0001' }),
    ).toBe('Aula já registrada.')
    expect(mensagemDeErro(new Error('Saldo insuficiente.'))).toBe(
      'Saldo insuficiente.',
    )
  })
  it('usa o texto padrão quando não há mensagem útil', () => {
    expect(mensagemDeErro(null)).toBe(ERRO_PADRAO)
    expect(mensagemDeErro(undefined)).toBe(ERRO_PADRAO)
    expect(mensagemDeErro({})).toBe(ERRO_PADRAO)
    expect(mensagemDeErro({ message: '  ' })).toBe(ERRO_PADRAO)
    expect(ERRO_PADRAO).toBe('Algo deu errado. Tente de novo.')
  })
  it('esconde mensagens técnicas de rede', () => {
    expect(mensagemDeErro(new TypeError('Failed to fetch'))).toBe(ERRO_PADRAO)
    expect(
      mensagemDeErro({
        message: 'Edge Function returned a non-2xx status code',
      }),
    ).toBe(ERRO_PADRAO)
  })
  it('aceita texto simples', () => {
    expect(mensagemDeErro('Falhou')).toBe('Falhou')
  })
})

describe('corpoDoErroDeFuncao', () => {
  it('lê o JSON da resposta da Edge Function', async () => {
    const context = new Response(JSON.stringify({ erro: 'credenciais' }), {
      status: 401,
    })
    expect(await corpoDoErroDeFuncao({ context })).toEqual({
      erro: 'credenciais',
    })
  })
  it('devolve null sem corpo legível', async () => {
    expect(
      await corpoDoErroDeFuncao({ context: new Response('oi') }),
    ).toBeNull()
    expect(await corpoDoErroDeFuncao(new Error('x'))).toBeNull()
    expect(await corpoDoErroDeFuncao(null)).toBeNull()
  })
})
