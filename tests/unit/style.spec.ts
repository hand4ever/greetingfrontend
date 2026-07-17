import { describe, it, expect } from 'vitest'
import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

// jsdom does not apply external stylesheets, so we assert the rules/imports
// exist in the source files rather than reading computed styles. Vitest runs
// from the project root, so resolve files relative to cwd.
const styleCss = readFileSync(resolve(process.cwd(), 'src/style.css'), 'utf-8')
const mainTs = readFileSync(resolve(process.cwd(), 'src/main.ts'), 'utf-8')

describe('admin shell template resources (FR-001 / SC-003)', () => {
  it('bundles the official sb-admin-2 stylesheet asset', () => {
    expect(existsSync(resolve(process.cwd(), 'src/assets/sb-admin-2.css'))).toBe(true)
  })

  it('imports the official sb-admin-2 stylesheet in main.ts (shell chrome comes from the template, not hand-written CSS)', () => {
    expect(mainTs).toContain("import './assets/sb-admin-2.css'")
  })

  it('imports Font Awesome icons used by the sb-admin-2 sidebar/topbar', () => {
    expect(mainTs).toContain('@fortawesome/fontawesome-free/css/all.min.css')
  })
})

describe('module console layout', () => {
  it('.layout columns use fixed widths so the right response panel keeps a constant width across placeholder/result states (FR-006)', () => {
    const block = styleCss.slice(styleCss.indexOf('.layout'))
    expect(block).toContain('grid-template-columns: 400px 480px')
  })

  it(':root reserves a scrollbar gutter so the layout width never shifts when the page scrollbar toggles (FR-006)', () => {
    const block = styleCss.slice(styleCss.indexOf(':root'))
    expect(block).toContain('scrollbar-gutter: stable')
  })
})
