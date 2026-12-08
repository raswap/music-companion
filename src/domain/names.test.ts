import { describe, expect, it } from 'vitest'
import english from '@/assets/locales/en.json'
import hindi from '@/assets/locales/hi.json'
import { SAPTAK_NAME, SWARA_NAME } from './names'
import { SWARAS, type Saptak, type SwaraId } from './swaras'

const { music: en } = english
const { music: hi } = hindi

const swaraIn = (messages: typeof en, id: SwaraId) => messages[SWARA_NAME[id]]
const saptakIn = (messages: typeof en, saptak: Saptak) => messages[SAPTAK_NAME[saptak]]

describe('names of the swaras (i18n AC7)', () => {
  it('every swara has a name in English, the one in the swara table', () => {
    expect(SWARAS.map((swara) => swaraIn(en, swara.id))).toEqual(SWARAS.map((swara) => swara.name))
  })

  it('every swara has a name in Hindi, with its form before the letter', () => {
    expect(SWARAS.map((swara) => swaraIn(hi, swara.id))).toEqual([
      'सा',
      'कोमल रे',
      'रे',
      'कोमल ग',
      'ग',
      'म',
      'तीव्र म',
      'प',
      'कोमल ध',
      'ध',
      'कोमल नि',
      'नि',
    ])
  })

  it('the Hindi name ends with the letter the swara table shows in Devanagari', () => {
    expect(SWARAS.filter((swara) => !swaraIn(hi, swara.id).endsWith(swara.devanagari))).toEqual([])
  })
})

describe('names of the saptaks (i18n AC7)', () => {
  const saptaks: Saptak[] = ['ati-mandra', 'mandra', 'madhya', 'taar', 'ati-taar']

  it('every saptak has a name in English and in Hindi', () => {
    expect(saptaks.map((saptak) => saptakIn(en, saptak))).toEqual(['ati mandra', 'mandra', 'madhya', 'taar', 'ati taar'])
    expect(saptaks.map((saptak) => saptakIn(hi, saptak))).toEqual(['अति मंद्र', 'मंद्र', 'मध्य', 'तार', 'अति तार'])
  })
})
