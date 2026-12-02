import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

afterEach(() => {
  cleanup()
  sessionStorage.clear()
})

// jsdom no implementa matchMedia (lo usa el selector de tema)
window.matchMedia =
  window.matchMedia ||
  ((consulta) => ({ matches: false, media: consulta, addEventListener() {}, removeEventListener() {} }))
