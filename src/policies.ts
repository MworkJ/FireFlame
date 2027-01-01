import { business } from './business'
import { site } from './site'

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
const b = Object.fromEntries(Object.entries(business).map(([k, v]) => [k, escape(String(v))])) as Record<keyof typeof business, string>

const email = `<a href="mailto:${b.email}">${b.email}</a>`
const phone = b.phone && `<a href="tel:${business.phone.replace(/[^+\d]/g, '')}">${b.phone}</a>`
const row = (name: string, value: string) => (value ? `<dt>${name}</dt><dd>${value}</dd>` : '')

export const policies = {
  contact: {
    title: 'Contact us',
    about: 'How to reach Fireflame about an order, a game or a complaint.',
    body: `
      <p>Write to us about an order, a game or anything else. If it’s about an order, include your order number.</p>
      <dl>
        <dt>Email</dt><dd>${email}</dd>
        ${row('Phone', phone)}
        ${row('Address', b.address)}
        ${row('Business', b.owner && `Fireflame, run by ${b.owner}`)}
        <dt>Website</dt><dd><a href="/">fireflame.games</a></dd>
      </dl>
      <h2>Complaints</h2>
      <p>${b.complaints && `${b.complaints} is our grievance officer. `}Write to ${email}${phone && ` or call ${phone}`} and tell us what went wrong. We’ll confirm that we have your complaint within 48 hours and settle it within one month.</p>`,
  },
  shipping: {
    title: 'Shipping',
    about: 'Where Fireflame delivers, what it costs and how long it takes.',
    body: `
      <p>We deliver ${b.deliverTo}. Any delivery charge is shown before you pay.</p>
      <h2>How long it takes</h2>
      <p>We send your order within ${b.dispatch} of payment. It then usually reaches you in ${b.delivery}. Remote places can take longer.</p>
      <h2>Pre-orders</h2>
      <p>A pre-order is sent when the game is ready. The expected date is shown before you pay. If it moves, we’ll email you the new date, and you can cancel for a full refund.</p>
      <h2>Tracking</h2>
      <p>We’ll send you a tracking link when your order leaves us.</p>
      <h2>If it doesn’t arrive</h2>
      <p>Write to ${email} with your order number. If the courier has lost it, we’ll send another or refund you in full. If it came back to us because the address was wrong or nobody could receive it, we’ll ask you to pay for delivery again, or refund the price of the game.</p>`,
  },
  refunds: {
    title: 'Refunds and cancellations',
    about: 'How to cancel a Fireflame order, return a game or get your money back.',
    body: `
      <h2>Cancel an order</h2>
      <p>You can cancel any order, including a pre-order, until we send it. You get all your money back. Write to ${email} with your order number.</p>
      <h2>Damaged, wrong or missing parts</h2>
      <p>Tell us within ${b.returnDays} days of delivery and send a photo. We’ll replace the game or the missing part, or refund you in full. You pay nothing for this, including any return postage.</p>
      <h2>Changed your mind</h2>
      <p>You can return an unopened game within ${b.returnDays} days of delivery. Write to us first. You pay the return postage, and we refund the price of the game once it reaches us. We can’t take back an opened game unless something is wrong with it.</p>
      <h2>When the money arrives</h2>
      <p>We start your refund within 2 working days of agreeing to it, or of receiving the returned game. It goes back to the card, UPI or bank account you paid with, usually in ${b.refundDays}.</p>
      <p>These rules don’t take away any right you have under consumer law.</p>`,
  },
  terms: {
    title: 'Terms',
    about: 'The terms for using fireflame.games and buying from Fireflame.',
    body: `
      <p>fireflame.games is run by ${b.owner ? `${b.owner}, trading as Fireflame` : 'Fireflame, a game studio in Surat, India'}${b.address && `, ${b.address}`}. By using this site or buying from us, you agree to these terms.</p>
      <h2>Ordering</h2>
      <p>Prices are in Indian rupees and include any tax. You see the full amount, with delivery, before you pay. Your order is accepted when we email you to confirm it. If we can’t supply it, or the price shown was plainly a mistake, we’ll tell you and refund everything you paid.</p>
      <p>If you’re under 18, ask a parent or guardian to order for you.</p>
      <h2>Paying</h2>
      <p>Payments are handled by a payment company. We never see or keep your full card number, UPI PIN or bank password.</p>
      <h2>Delivery, returns and refunds</h2>
      <p>See <a href="/shipping/">Shipping</a> and <a href="/refunds/">Refunds and cancellations</a>. They are part of these terms.</p>
      <h2>Our work</h2>
      <p>The games, rules, art, names and logos on this site belong to Fireflame. You may share links and photos of our games. Please don’t copy, print or sell them without our written permission.</p>
      <h2>If something goes wrong</h2>
      <p>If we make a mistake with your order, we’ll put it right as described in Refunds and cancellations. Nothing here limits a right or a responsibility that the law doesn’t allow us to limit.</p>
      <h2>Law</h2>
      <p>Indian law applies, and the courts in ${b.court} deal with disputes. This doesn’t stop you going to the consumer commission where you live.</p>
      <h2>Changes</h2>
      <p>The terms on this page on the day you order are the ones that apply to that order.</p>`,
  },
  privacy: {
    title: 'Privacy',
    about: 'What Fireflame keeps about you, why, and how to have it deleted.',
    body: `
      <p>${b.owner && `Fireflame is run by ${b.owner}. `}This page says what we keep about you and why. We don’t sell your details, and this site has no ads or ad trackers.</p>
      <h2>If you join our email list</h2>
      <p>We keep your email address to tell you about our games and the early price. You can leave at any time: use the link in any of our emails, or write to ${email}. We then delete your address from the list.</p>
      <h2>If you order</h2>
      <p>We keep your name, address, phone number, email and what you ordered, so we can deliver it and help you afterwards. We keep order records for as long as tax law requires, then delete them.</p>
      <p>The payment company takes your card, UPI or bank details on its own secure form. We only learn whether you paid, how and how much.</p>
      <h2>If you write to us</h2>
      <p>We keep your message for as long as we need it to help you.</p>
      <h2>When you visit</h2>
      <p>Our hosting company, Cloudflare, handles technical details such as your IP address to show the site and block abuse.</p>
      <h2>Who else handles your details</h2>
      <p>Only the companies we need to run the shop: Cloudflare (website), MongoDB (email list), our email provider, the payment company and the courier. Each gets only what its job needs. Some of them may store it outside India. We may also have to give details to the authorities if the law requires it.</p>
      <h2>Your choices</h2>
      <p>Write to ${email} to see, correct or delete what we hold about you, or to withdraw your consent. If you’re not happy with our answer, ${b.complaints ? `contact our grievance officer, ${b.complaints}, at the same address` : 'write to the same address and say it’s a complaint'}. You can also complain to the Data Protection Board of India.</p>
      <h2>Children</h2>
      <p>If you’re under 18, please don’t join the list or order by yourself. Ask a parent or guardian.</p>
      <h2>Changes</h2>
      <p>If we change how we use your details, we’ll update this page and the date above.</p>`,
  },
}

export type Policy = keyof typeof policies

const links = site.pages.map(([slug, name]) => `<a href="/${slug}/">${name}</a>`).join('')

// Plain HTML, so the pages can be read without JavaScript, including by the payment gateway's checks.
export const render = (slug: Policy) => `
    <div class="page">
      <header class="header">
        <a class="brand" href="/" aria-label="Fireflame, home"><img src="/favicon.svg" alt="" width="24" height="38">Fireflame</a>
        <nav aria-label="Main"><a href="/#games">Games</a><a href="/#about">About</a><a href="/#signup">Sign up</a></nav>
      </header>
      <main class="policy">
        <h1>${policies[slug].title}</h1>
        <p class="date">Updated ${b.updated}</p>${policies[slug].body}
      </main>
      <footer class="footer">
        <span>© ${new Date().getFullYear()} Fireflame</span>
        <nav aria-label="Footer">${links}<a href="${site.instagram}">Instagram</a><a href="${site.youtube}">YouTube</a></nav>
      </footer>
    </div>`
