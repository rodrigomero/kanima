import { corDoAluno } from './cores'

describe('corDoAluno', () => {
  it('segue a regra: soma dos códigos % 10 + 1', () => {
    expect(corDoAluno('a')).toBe((97 % 10) + 1) // 8
    expect(corDoAluno('')).toBe(1)
    expect(corDoAluno('ab')).toBe(((97 + 98) % 10) + 1) // 6
  })
  it('é estável e fica entre 1 e 10', () => {
    const id = '3f2b8c1e-7a44-4c1d-9f3a-0d5e6a7b8c9d'
    expect(corDoAluno(id)).toBe(corDoAluno(id))
    for (const x of [id, 'zzz', '0000', 'ÿ']) {
      const c = corDoAluno(x)
      expect(c).toBeGreaterThanOrEqual(1)
      expect(c).toBeLessThanOrEqual(10)
    }
  })
})
