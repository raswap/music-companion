import { describe, expect, it } from 'vitest'
import { messageProblems } from './parity'

const english = { inTune: 'In tune', notUsed: '{{swara}} is not used in {{raga}}.' }

describe('AC12: the two languages hold the same messages', () => {
  it('finds nothing wrong when the messages and their places match', () => {
    expect(messageProblems(english, { inTune: 'सुर में', notUsed: '{{raga}} में {{swara}} नहीं लगता।' })).toEqual([])
  })

  it('reports a message missing from the other language', () => {
    expect(messageProblems(english, { inTune: 'सुर में' })).toEqual(['notUsed: missing'])
  })

  it('reports a message only the other language has', () => {
    const problems = messageProblems(english, { ...english, extra: 'कुछ और' })
    expect(problems).toEqual(['extra: not in English'])
  })

  it('reports a message whose places differ', () => {
    const problems = messageProblems(english, { inTune: 'सुर में', notUsed: '{{raga}} में {{note}} नहीं लगता।' })
    expect(problems).toEqual(['notUsed: places differ (raga, swara / note, raga)'])
  })

  it('reports an empty message', () => {
    expect(messageProblems(english, { ...english, inTune: ' ' })).toEqual(['inTune: empty'])
  })
})
