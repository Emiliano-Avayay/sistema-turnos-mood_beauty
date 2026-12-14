import { describe, expect, it } from 'vitest'
import { scrollDuration } from './smoothScroll'

describe('scrollDuration', () => {
  it('es fluida: entre 0,8 y 1,4 segundos', () => {
    expect(scrollDuration(100)).toBe(800)
    expect(scrollDuration(1500)).toBeGreaterThan(800)
    expect(scrollDuration(20000)).toBe(1400)
    expect(scrollDuration(-1500)).toBe(scrollDuration(1500))
  })
})
