import { MIC_PROBLEM, type MicProblem } from '@/constants'
import type { MicrophoneProblem } from '@/services/microphone'
import type { MicrophoneMessage } from '../types'

/** The message that says each cause and what to do about it. Specified in docs/specs/microphone.md, AC1. */
const MESSAGE: Record<MicProblem, MicrophoneMessage> = {
  [MIC_PROBLEM.BLOCKED]: 'blocked',
  [MIC_PROBLEM.NOT_FOUND]: 'notFound',
  [MIC_PROBLEM.IN_USE]: 'inUse',
  [MIC_PROBLEM.NOT_SECURE]: 'notSecure',
  [MIC_PROBLEM.CANNOT_CAPTURE]: 'cannotCapture',
  [MIC_PROBLEM.OTHER]: 'other',
}

/** What the alert says for a problem: the message's name and the browser's words for its place. Null when there is none. */
export const describeProblem = (problem: MicrophoneProblem | null): { message: MicrophoneMessage; reason: string } | null =>
  problem && { message: MESSAGE[problem.kind], reason: problem.reason }
