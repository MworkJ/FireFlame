import { useState, type FormEvent } from 'react'
import box from '../assets/lapet/box.jpg'
import { site } from '../site'

type State = 'ready' | 'sending' | 'joined' | 'failed' | 'closed'

export default function Signup() {
  const [state, setState] = useState<State>('ready')

  async function join(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!site.signupUrl) return setState('closed')
    const data = new FormData(e.currentTarget)
    setState('sending')
    try {
      const res = await fetch(site.signupUrl, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      setState(res.ok ? 'joined' : res.status === 503 ? 'closed' : 'failed')
    } catch {
      setState('failed')
    }
  }

  const instagram = <a href={site.instagramMessage}>message LAPET to @playlapet on Instagram</a>

  return (
    <section className="signup" id="signup">
      <div className="signup-panel">
        <img src={box} alt="The Lapet! box, with kites over rooftops and four of the cards" loading="lazy" />
        <div className="signup-text">
          <div>
            <h2>Get Lapet! for less</h2>
            <p>Join the Fireflame list for a lower price than launch day and the first message when Lapet! is ready. After that, you’ll hear about each new game.</p>
          </div>
          {state === 'joined' ? (
            <p className="joined" role="status">You’re on the list. We’ll write when Lapet! is ready.</p>
          ) : (
            <form onSubmit={join}>
              <label htmlFor="email">Your email</label>
              <div className="field">
                <input id="email" name="email" type="email" required autoComplete="email" placeholder="name@example.com" />
                <button className="button" disabled={state === 'sending'}>{state === 'sending' ? 'Joining…' : 'Join the list'}</button>
              </div>
              <input className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              <p className="note" role="status">
                {state === 'closed' && <>The email list isn’t open yet, so nothing was sent. For the early price, {instagram}.</>}
                {state === 'failed' && <>That didn’t go through. Please try again, or {instagram}.</>}
                {(state === 'ready' || state === 'sending') && <>You pay nothing now, and you can leave the list at any time. See <a href="/privacy/">Privacy</a>.</>}
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
