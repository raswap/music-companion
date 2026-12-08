import { describe, expect, it } from 'vitest'
import english from '@/assets/locales/en.json'
import hindi from '@/assets/locales/hi.json'
import { RAGA_TIME } from '@/constants'
import { RAGA_TIME_NAME, SAPTAK_NAME, SWARA_NAME } from './names'
import { RAGAS } from './ragas'
import { SWARAS, type Saptak, type SwaraId } from './swaras'

const { music: en } = english
const { music: hi } = hindi

const swaraIn = (messages: typeof en, id: SwaraId) => messages[SWARA_NAME[id]]
const saptakIn = (messages: typeof en, saptak: Saptak) => messages[SAPTAK_NAME[saptak]]

describe('names of the swaras (i18n AC7)', () => {
  it('every swara has a name in English, with its form before the letter', () => {
    expect(SWARAS.map((swara) => swaraIn(en, swara.id))).toEqual([
      'Sa',
      'komal Re',
      'Re',
      'komal Ga',
      'Ga',
      'Ma',
      'tivra Ma',
      'Pa',
      'komal Dha',
      'Dha',
      'komal Ni',
      'Ni',
    ])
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

describe('what is said about the ragas (i18n AC7)', () => {
  it('every raga has a name in both languages', () => {
    expect(RAGAS.map((raga) => en[raga.words.name])).toEqual(['Yaman', 'Todi'])
    expect(RAGAS.map((raga) => hi[raga.words.name])).toEqual(['यमन', 'तोड़ी'])
  })

  it('every raga has a thaat and a description in both languages', () => {
    expect(RAGAS.map((raga) => [en[raga.words.thaat], hi[raga.words.thaat]])).toEqual([
      ['Kalyan', 'कल्याण'],
      ['Todi', 'तोड़ी'],
    ])
    expect(RAGAS.filter((raga) => !en[raga.words.description].endsWith('.'))).toEqual([])
    expect(RAGAS.filter((raga) => !hi[raga.words.description].endsWith('।'))).toEqual([])
  })

  it('every time of day has a name in both languages', () => {
    const times = Object.values(RAGA_TIME)
    expect(times.map((time) => en[RAGA_TIME_NAME[time]])).toEqual(['Late morning', 'Evening'])
    expect(times.map((time) => hi[RAGA_TIME_NAME[time]])).toEqual(['दिन का दूसरा प्रहर', 'शाम'])
  })
})
