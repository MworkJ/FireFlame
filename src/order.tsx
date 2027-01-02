import { StrictMode, useEffect, useRef, useState, type FormEvent, type InputHTMLAttributes } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/geist'
import './styles.css'
import box from './assets/lapet/box.jpg'
import Footer from './components/Footer'
import Header from './components/Header'
import { rupees, shop, states, totalFor } from './shop'

interface Payment { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }
declare global {
  interface Window { Razorpay?: new (options: object) => { open(): void } }
}

const email = <a href="mailto:support@fireflame.games">support@fireflame.games</a>
const fixes: Record<string, string> = {
  boxes: 'Please choose how many boxes.', name: 'Please check your name.', email: 'Please check your email.', phone: 'Please enter a 10-digit Indian mobile number.',
  address: 'Please enter your full address.', city: 'Please check your city.', pin: 'Please enter a 6-digit PIN code.', state: 'Please choose your state.',
}

// Razorpay's payment window. Card and UPI details go straight to them, never to us.
const loadRazorpay = () => new Promise<void>((done, failed) => {
  if (window.Razorpay) return done()
  const s = document.createElement('script')
  s.src = 'https://checkout.razorpay.com/v1/checkout.js'
  s.onload = () => done()
  s.onerror = () => { s.remove(); failed() }
  document.head.append(s)
})

function Field({ label, hint, ...input }: { label: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label>{label}<input required {...input} />{hint && <small>{hint}</small>}</label>
  )
}

function Order() {
  const [shopState, setShop] = useState<'loading' | 'open' | 'test' | 'closed'>('loading')
  const [boxes, setBoxes] = useState(1)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const [done, setDone] = useState<{ number: string; confirmed: boolean }>()
  const thanks = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    fetch('/api/order').then((r) => r.json()).then((r: { result: 'open' | 'test' | 'closed' }) => setShop(r.result)).catch(() => setShop('closed'))
  }, [])
  useEffect(() => { if (done) { scrollTo(0, 0); thanks.current?.focus() } }, [done])

  async function pay(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    setBusy(true)
    setProblem('')
    const stop = (text: string) => { setBusy(false); setProblem(text) }
    try {
      const [res] = await Promise.all([fetch('/api/order', { method: 'POST', body: data }), loadRazorpay()])
      const made = await res.json() as { result: string; field?: string; number: string; order: string; key: string }
      if (made.result === 'invalid') {
        form.querySelector<HTMLElement>(`[name="${made.field}"]`)?.focus()
        return stop(fixes[made.field ?? ''] ?? 'Please check the form.')
      }
      if (made.result === 'wait') return stop('Too many tries. Please wait a minute, then press the button again.')
      if (made.result === 'closed') return setShop('closed')
      if (made.result !== 'made') return stop('That didn’t go through, and you haven’t paid anything. Please try again.')

      new window.Razorpay!({
        key: made.key, order_id: made.order, amount: totalFor(boxes) * 100, currency: 'INR', name: 'Fireflame',
        description: `${shop.product} × ${boxes}, order ${made.number}`,
        prefill: { name: data.get('name'), email: data.get('email'), contact: data.get('phone') },
        theme: { color: '#0b0c0e' },
        modal: { confirm_close: true, ondismiss: () => stop('You haven’t paid yet. Press the button to try again.') },
        handler: async (p: Payment) => {
          const body = new FormData()
          body.set('order', p.razorpay_order_id); body.set('payment', p.razorpay_payment_id); body.set('signature', p.razorpay_signature)
          const confirmed = await fetch('/api/order/paid', { method: 'POST', body }).then((r) => r.ok, () => false)
          setDone({ number: made.number, confirmed })
        },
      }).open()
    } catch {
      stop('That didn’t go through, and you haven’t paid anything. Check your connection and try again.')
    }
  }

  if (done) return (
    <main className="policy">
      <h1 ref={thanks} tabIndex={-1}>{done.confirmed ? 'Thank you!' : 'We’re checking your payment'}</h1>
      <p className="number">Order {done.number}</p>
      {shopState === 'test' && <p className="test">This was a test. No money was taken and nothing will be sent.</p>}
      {done.confirmed
        ? <p>We have your payment and your order for {boxes} {boxes === 1 ? 'box' : 'boxes'} of {shop.product} {shop.dispatch}</p>
        : <p>Your payment seems to have gone through, but we couldn’t confirm it here. Please don’t pay again. We’ll check with the payment company.</p>}
      <p>Keep your order number. For any question, write to {email}.</p>
      <p><a href="/">Back to Fireflame</a></p>
    </main>
  )
  if (shopState === 'loading') return <main className="policy" aria-busy="true" />
  if (shopState === 'closed') return (
    <main className="policy">
      <h1>Orders aren’t open yet</h1>
      <p>{shop.product} isn’t out yet. <a href="/#signup">Join the list</a> for a lower price than launch day.</p>
    </main>
  )
  return (
    <main className="order">
      <div className="order-item">
        <img src={box} alt={`The ${shop.product} box`} />
        <h1>Order {shop.product}</h1>
        <p>{rupees(shop.price)} a box, tax included. We deliver in India only.</p>
      </div>
      <form onSubmit={pay}>
        {shopState === 'test' && <p className="test">Test page. The price isn’t real, no money is taken and nothing will be sent.</p>}
        <label>How many boxes?
          <select name="boxes" value={boxes} onChange={(e) => setBoxes(Number(e.target.value))}>
            {Array.from({ length: shop.most }, (_, i) => <option key={i}>{i + 1}</option>)}
          </select>
        </label>
        <Field label="Full name" name="name" autoComplete="name" minLength={2} maxLength={100} />
        <Field label="Email" name="email" type="email" autoComplete="email" maxLength={254} />
        <Field label="Mobile number" name="phone" type="tel" autoComplete="tel" maxLength={18} hint="The courier may call this number." />
        <Field label="Address" name="address" autoComplete="street-address" minLength={8} maxLength={300} hint="House or flat, building, street and area" />
        <div className="pair">
          <Field label="City or town" name="city" autoComplete="address-level2" minLength={2} maxLength={80} />
          <Field label="PIN code" name="pin" inputMode="numeric" autoComplete="postal-code" pattern="\s*[1-9]\d{2}\s?\d{3}\s*" title="6 digits" maxLength={9} />
        </div>
        <label>State
          <select name="state" required defaultValue="" autoComplete="address-level1">
            <option value="" disabled>Choose your state</option>
            {states.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <dl>
          <div><dt>{boxes} {boxes === 1 ? 'box' : 'boxes'}</dt><dd>{rupees(boxes * shop.price)}</dd></div>
          <div><dt>Delivery</dt><dd>{shop.delivery ? rupees(shop.delivery) : 'Free'}</dd></div>
          <div className="total"><dt>Total</dt><dd>{rupees(totalFor(boxes))}</dd></div>
        </dl>
        <button className="button" disabled={busy}>{busy ? 'One moment…' : `Pay ${rupees(totalFor(boxes))}`}</button>
        <p className="problem" role="alert">{problem}</p>
        <p className="note">You pay in Razorpay’s secure window. By paying you agree to our <a href="/terms/">Terms</a> and <a href="/refunds/">refund rules</a>. See also <a href="/privacy/">Privacy</a>.</p>
      </form>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode><div className="page"><Header home="/" /><Order /><Footer /></div></StrictMode>,
)
