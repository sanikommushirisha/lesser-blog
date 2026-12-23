import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { AskContact, AskResult } from '../lib/intercom'
import { BLOG_QUESTION_MAX } from '../../../shared/blog-questions'
import topographic from '../../../client/public/images/home-v2/cta-topographic.svg?url'

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/**
 * The blog's "ask" box: 5s into a post on desktop, after some scrolling on
 * phones (lib/intercom.ts decides when).
 * Styled like the website pop-ups, but it is a corner card: no backdrop and no
 * scroll lock, so the article stays readable. Send is never greyed out: pressing
 * it checks the form and says, under the field, what is missing or wrong.
 * Name and email are optional; with an email, our reply also reaches their inbox.
 * The question starts empty, so nobody can send one without their own words; the
 * page link on the chat shows which guide they were reading. After Send, the box
 * itself says that someone from the team will reach out. The box never takes
 * focus: the reader may be halfway through the article.
 */
export function AskQuestion({
  onSend,
  onOpenChat,
  onClose,
}: {
  onSend: (text: string, contact: AskContact) => Promise<AskResult>
  /** Opens the chat that Send started. */
  onOpenChat: () => void
  onClose: () => void
}) {
  const [text, setText] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | AskResult>('idle')
  // Messages appear once the reader has pressed Send, then follow what they type.
  const [tried, setTried] = useState(false)
  const questionRef = useRef<HTMLTextAreaElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)

  const questionError = text.trim().length === 0 ? 'Please type your question.' : null
  const emailEntered = email.trim().length > 0
  const emailError = emailEntered
    ? EMAIL_OK.test(email.trim())
      ? null
      : 'Enter a valid email address.'
    : status === 'email-needed'
      ? 'Chat is not available here. Add your email so we can reply.'
      : null

  const send = async () => {
    if (status === 'sending') return
    setTried(true)
    // The first problem gets the cursor, so the reader sees what to fix.
    if (questionError) return questionRef.current?.focus()
    if (emailEntered && emailError) return emailRef.current?.focus()
    setStatus('sending')
    const result = await onSend(text, { name, email })
    setStatus(result)
    if (result === 'email-needed') emailRef.current?.focus()
  }

  const sent = status === 'chat' || status === 'saved'
  const firstName = name.trim().split(/\s+/)[0]

  return createPortal(
    <form
      className="lsr-ask"
      noValidate
      role="dialog"
      aria-labelledby="lsr-ask-title"
      onSubmit={(e) => {
        e.preventDefault()
        void send()
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose()
      }}
    >
      <div className="lsr-ask-head">
        <img className="lsr-ask-art" src={topographic} alt="" />
        <button type="button" className="lsr-ask-close" aria-label="Close" onClick={onClose}>
          ×
        </button>
        <p id="lsr-ask-title" className="lsr-ask-title font-parafina">
          {sent ? 'We got your question' : 'Got a question about this guide?'}
        </p>
        {!sent && <p className="lsr-ask-intro">Ask the Lesser Tax team about your own situation.</p>}
      </div>
      {sent ? (
        <div className="lsr-ask-body">
          <p className="lsr-ask-done" role="status">
            Hi{firstName ? ` ${firstName}` : ''}, thanks for your message. Someone from our team will reach out soon
            {email.trim() ? ` at ${email.trim()}` : ''}.
          </p>
          {status === 'chat' && (
            <button type="button" className="lsr-ask-send" onClick={onOpenChat}>
              Open the chat
            </button>
          )}
        </div>
      ) : (
        <div className="lsr-ask-body">
          <label className="lsr-ask-label">
            Your question
            <textarea
              ref={questionRef}
              className="lsr-ask-input"
              rows={5}
              maxLength={BLOG_QUESTION_MAX}
              placeholder="Type your question here"
              aria-invalid={(tried && !!questionError) || undefined}
              aria-describedby={tried && questionError ? 'lsr-ask-q-error' : undefined}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  void send()
                }
              }}
            />
          </label>
          {tried && questionError && (
            <p id="lsr-ask-q-error" className="lsr-ask-error" role="alert">
              {questionError}
            </p>
          )}
          <div className="lsr-ask-fields">
            <div className="lsr-ask-cell">
              <label className="lsr-ask-label">
                <span>
                  Name <small>(optional)</small>
                </span>
                <input
                  className="lsr-ask-field"
                  type="text"
                  name="name"
                  autoComplete="name"
                  maxLength={80}
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
            </div>
            <div className="lsr-ask-cell">
              <label className="lsr-ask-label">
                <span>
                  Email <small>(optional)</small>
                </span>
                <input
                  ref={emailRef}
                  className="lsr-ask-field"
                  type="email"
                  name="email"
                  autoComplete="email"
                  maxLength={254}
                  placeholder="you@email.com"
                  aria-invalid={(!!emailError && (tried || status === 'email-needed')) || undefined}
                  aria-describedby={emailError && (tried || status === 'email-needed') ? 'lsr-ask-e-error' : undefined}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              {emailError && (tried || status === 'email-needed') && (
                <p id="lsr-ask-e-error" className="lsr-ask-error" role="alert">
                  {emailError}
                </p>
              )}
            </div>
          </div>
          <p className="lsr-ask-note">Add your email to get our reply in your inbox too.</p>
          {status === 'failed' && (
            <p className="lsr-ask-error" role="alert">We could not send that. Please try again.</p>
          )}
          <button type="submit" className="lsr-ask-send" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending…' : 'Send question'}
          </button>
          <p className="lsr-ask-privacy">
            We save this so we can reply. <a href="/privacy">Privacy policy</a>
          </p>
        </div>
      )}
    </form>,
    document.body
  )
}
