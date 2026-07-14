import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Contract test for the app shell layout (FR-002 / FR-003).
// jsdom does not apply external stylesheets, so we assert the rule exists in
// the source stylesheet rather than reading computed styles. Vitest runs from
// the project root, so resolve the stylesheet relative to cwd.
const styleCss = readFileSync(resolve(process.cwd(), 'src/style.css'), 'utf-8')

describe('app shell layout', () => {
  it('.app-shell is a two-column flex container (US1)', () => {
    const block = styleCss.slice(styleCss.indexOf('.app-shell'))
    expect(block).toContain('display: flex')
  })

  it('.side-nav is a vertical column pinned sticky to the left (US1)', () => {
    const block = styleCss.slice(styleCss.indexOf('.side-nav'))
    expect(block).toContain('flex-direction: column')
    expect(block).toContain('position: sticky')
  })

  it('.content takes the remaining width (flex: 1) so width stays stable across page switches (US1 / FR-003)', () => {
    const block = styleCss.slice(styleCss.indexOf('.content'))
    expect(block).toContain('flex: 1')
  })

  it('.layout columns use minmax(0, 1fr) so the right response panel keeps a constant width across placeholder/result states (FR-006)', () => {
    const block = styleCss.slice(styleCss.indexOf('.layout'))
    expect(block).toContain('minmax(0, 1fr)')
    expect(block).not.toContain('grid-template-columns: 1fr 1fr')
  })

  it(':root reserves a scrollbar gutter so the layout width never shifts when the page scrollbar toggles (FR-006)', () => {
    const block = styleCss.slice(styleCss.indexOf(':root'))
    expect(block).toContain('scrollbar-gutter: stable')
  })
})
