import { env } from '../config/env.js'

export interface EmailMessage {
  to: string
  subject: string
  text: string
}

/** Never throws: a failed email must not fail the request that triggered it. */
export async function sendEmail(message: EmailMessage): Promise<{ delivered: boolean }> {
  if (env.EMAIL_PROVIDER === 'none') return { delivered: false }

  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': env.BREVO_API_KEY ?? '', 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        sender: { name: 'CustomerFlow', email: env.EMAIL_FROM },
        to: [{ email: message.to }],
        subject: message.subject,
        textContent: message.text,
      }),
    })
    if (!res.ok) {
      console.error('Email provider rejected the message, status', res.status)
      return { delivered: false }
    }
    return { delivered: true }
  } catch (err) {
    console.error('Email send failed', err)
    return { delivered: false }
  }
}