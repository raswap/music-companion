import { MIC_PROBLEM, type MicProblem } from '@/constants'
import type { MessageName } from '@/services/i18n'
import type { MicrophoneProblem } from '@/services/microphone'

/** The name of a message in the `microphone` group of the locale files. */
export type MicrophoneMessage = MessageName<'microphone'>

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
