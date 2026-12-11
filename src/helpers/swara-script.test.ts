import { describe, expect, it } from 'vitest'
import { LANGUAGE } from '@/constants'
import { SWARAS, SWARA_BY_ID } from '@/domain'
import { writeSwara } from './swara-script'

describe('writeSwara (swara script spec)', () => {
  it('AC5: in English a swara is its Latin label, which says komal and tivra itself, so no mark is drawn', () => {
    expect(writeSwara(SWARA_BY_ID.r, LANGUAGE.ENGLISH)).toEqual({ text: 'Re♭', mark: 'shuddh' })
    expect(writeSwara(SWARA_BY_ID.M, LANGUAGE.ENGLISH)).toEqual({ text: 'Ma♯', mark: 'shuddh' })
    expect(writeSwara(SWARA_BY_ID.S, LANGUAGE.ENGLISH)).toEqual({ text: 'Sa', mark: 'shuddh' })
  })

  it('AC1: in Hindi a swara is its Devanagari letter', () => {
    const yamanAroha = (['N', 'R', 'G', 'M', 'D', 'N', 'S'] as const).map((id) => writeSwara(SWARA_BY_ID[id], LANGUAGE.HINDI).text)
    expect(yamanAroha.join(' ')).toBe('नि रे ग म ध नि सा')
  })

  it('AC4: in Hindi a komal swara asks for the line below and tivra Ma for the stroke above; a shuddh swara for neither', () => {
    expect(writeSwara(SWARA_BY_ID.r, LANGUAGE.HINDI)).toEqual({ text: 'रे', mark: 'komal' })
    expect(writeSwara(SWARA_BY_ID.M, LANGUAGE.HINDI)).toEqual({ text: 'म', mark: 'tivra' })
    expect(writeSwara(SWARA_BY_ID.m, LANGUAGE.HINDI)).toEqual({ text: 'म', mark: 'shuddh' })
  })

  it('AC4: every swara has a way to be written in every language, and the mark is always its own form in Hindi', () => {
    const hindi = SWARAS.map((swara) => writeSwara(swara, LANGUAGE.HINDI))
    expect(hindi.map((written) => written.mark)).toEqual(SWARAS.map((swara) => swara.form))
    expect(SWARAS.every((swara) => writeSwara(swara, LANGUAGE.ENGLISH).text.length > 0)).toBe(true)
  })
})
