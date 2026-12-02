import { describe, expect, it } from 'vitest'
import { checkFiles, findRawValues, isScanned } from './raw-values.mjs'

const kinds = (text) => findRawValues(text).map((finding) => finding.kind)

describe('findRawValues', () => {
  it.each(['#fff', '#fffa', '#241c16', '#241C16cc'])('AC1: reports the hex colour %s', (hex) => {
    expect(findRawValues(`color: ${hex};`)).toEqual([{ line: 1, kind: 'hex colour', value: hex }])
  })

  it.each(['rgb(36 28 22)', 'rgba(0, 0, 0, 0.4)', 'hsl(30 20% 10%)', 'oklch(0.7 0.2 5)'])(
    'AC2: reports the colour function %s',
    (colour) => {
      expect(findRawValues(`fill="${colour}"`)).toEqual([{ line: 1, kind: 'colour function', value: colour }])
    },
  )

  it('AC2: leaves a colour built from tokens alone', () => {
    expect(kinds('color-mix(in oklab, var(--color-primary), transparent)')).toEqual([])
  })

  it.each(['11px', '0.5px', '.5px'])('AC3: reports the pixel length %s', (length) => {
    expect(findRawValues(`ctx.font = '${length} system-ui'`)).toEqual([{ line: 1, kind: 'pixel length', value: length }])
  })

  it.each(['text-[13px]', 'bg-[#241c16]', 'w-[calc(100%-2rem)]', 'hover:shadow-[0_0_0_4px_rgb(0_0_0)]'])(
    'AC4: reports the arbitrary value %s once',
    (utility) => {
      expect(findRawValues(`<p className="m-0 ${utility}" />`)).toEqual([
        { line: 1, kind: 'arbitrary value', value: utility },
      ])
    },
  )

  it('AC5: gives the line number, kind and value of every finding', () => {
    const text = ['const a = 1', "const b = '#fff'", "const c = 'border: 1px solid #000'"].join('\n')
    expect(findRawValues(text)).toEqual([
      { line: 2, kind: 'hex colour', value: '#fff' },
      { line: 3, kind: 'pixel length', value: '1px' },
      { line: 3, kind: 'hex colour', value: '#000' },
    ])
  })

  it.each([
    'text-primary h-control px-6 translate-y-px w-1/2 -translate-x-0.5',
    "const SA = 'C#3'",
    'style={{ width: `${percent}%` }}',
    'lineWidth = 2',
    'href="#root"',
  ])('AC6: reports nothing for %s', (text) => {
    expect(kinds(text)).toEqual([])
  })
})

describe('isScanned', () => {
  it.each([
    'src/pages/practice/PracticePage.tsx',
    'src/pages/practice/practice.css',
    'src/features/tanpura/helpers/playback.ts',
    'src/components/ui/button.tsx',
  ])('AC7: scans %s', (path) => {
    expect(isScanned(path)).toBe(true)
  })

  it.each([
    'src/app/theme.css',
    'src/domain/swaras.ts',
    'src/components/lib/cn.test.ts',
    'src/features/tanpura/helpers/playback.test.ts',
    'src/features/tanpura/README.md',
    'e2e/app.spec.ts',
  ])('AC7: does not scan %s', (path) => {
    expect(isScanned(path)).toBe(false)
  })
})

describe('checkFiles', () => {
  const dirty = { path: 'src/features/old/Old.tsx', text: "const c = '#fff'" }
  const clean = { path: 'src/features/new/New.tsx', text: 'const c = 1' }

  it('AC5: adds the path to each finding', () => {
    expect(checkFiles([dirty], []).findings).toEqual([{ path: dirty.path, line: 1, kind: 'hex colour', value: '#fff' }])
  })

  it('AC7: ignores files that are not scanned', () => {
    expect(checkFiles([{ path: 'src/app/theme.css', text: '--color-x: #fff;' }], [])).toEqual({ findings: [], stale: [] })
  })

  it('AC8: does not report findings in a file on the legacy list', () => {
    expect(checkFiles([dirty, clean], [dirty.path])).toEqual({ findings: [], stale: [] })
  })

  it('AC9: reports a legacy file that has become clean as stale', () => {
    expect(checkFiles([clean], [clean.path]).stale).toEqual([clean.path])
  })

  it('AC9: reports a legacy file that no longer exists as stale', () => {
    expect(checkFiles([clean], ['src/features/gone/Gone.tsx']).stale).toEqual(['src/features/gone/Gone.tsx'])
  })
})
