import { fullName } from './normalize'
// Builds the in-chat system notices from real consultation state (nothing is simulated).
export function clientNotices(c, { noAgent = false } = {}) {
  const intro = [],
    outro = []
  intro.push({ id: 'welcome', tone: 'info', text: 'Welcome to AAOC customer care.' })
  if (c?.staff_id)
    intro.push({
      id: 'joined',
      tone: 'join',
      text: `${fullName(c, 'staff_') || 'An agent'} has joined the consultation.`,
    })
  else if (c?.status !== 'closed')
    intro.push({
      id: 'wait',
      tone: 'wait',
      text: noAgent
        ? 'No agent is available right now. Please try again later, or book a meeting for another time.'
        : 'You’re awaiting an agent to join. Please hold on.',
    })
  if (c?.status === 'closed')
    outro.push({ id: 'closed', text: 'This consultation has been closed.' })
  return { intro, outro }
}
export function agentNotices(c, { clientLeft = false } = {}) {
  const outro = []
  if (clientLeft) outro.push({ id: 'left', text: 'The client’s session has ended.' })
  if (c?.status === 'closed')
    outro.push({ id: 'closed', text: 'This consultation has been closed.' })
  return {
    intro: [
      {
        id: 'you',
        tone: 'join',
        text: `You joined the consultation with ${fullName(c, 'client_') || 'the client'}.`,
      },
    ],
    outro,
  }
}
