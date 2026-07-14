import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Contract test for the sticky top navigation (FR-005 / FR-006).
// jsdom does not apply external stylesheets, so we assert the rule exists in
// the source stylesheet rather than reading computed styles. Vitest runs from
// the project root, so resolve the stylesheet relative to cwd.
const styleCss = readFileSync(resolve(process.cwd(), 'src/style.css'), 'utf-8')

describe('top navigation sticky style', () => {
  it('.top-nav is pinned sticky to the top with no displacement (US3)', () => {
    const block = styleCss.slice(styleCss.indexOf('.top-nav'))
    expect(block).toContain('position: sticky')
    expect(block).toContain('top: 0')
  })
})
