import coverTall from './assets/lapet/cover-tall.webp'
import coverWide from './assets/lapet/cover-wide.webp'

export type Kind = 'Card games' | 'Board games' | 'Online games' | 'Downloads' | 'Merch'

export interface Game {
  slug: string // the page address: 'lapet' is fireflame.games/lapet/
  name: string
  kind: Kind
  // early: collecting emails. preorder and buy: need price and buyUrl. free: play online.
  status: 'early' | 'preorder' | 'buy' | 'free'
  price?: string // as customers should read it, for example '$20'
  buyUrl?: string
  ships?: string // for pre-orders, for example 'Ships in March'
  url?: string // only if the game's page is not at /slug/
  coverTall: string // 5:7 picture, used in rows
  coverWide?: string // 7:5 picture, used while a row has only two or three games
}

// The first game is the one featured at the top of the homepage.
// Add a new game to this list and the homepage makes room for it.
export const games: Game[] = [
  {
    slug: 'lapet',
    name: 'Lapet!',
    kind: 'Card games',
    status: 'early',
    url: import.meta.env.VITE_LAPET_URL,
    coverTall,
    coverWide,
  },
]

export const kinds: Kind[] = ['Card games', 'Board games', 'Online games', 'Downloads', 'Merch']

export const pageOf = (g: Game) => g.url ?? `/${g.slug}/`

export const labelOf = (g: Game) =>
  g.status === 'early' ? 'Early price'
  : g.status === 'preorder' ? `Pre-order${g.price ? `, ${g.price}` : ''}`
  : g.status === 'free' ? 'Play free'
  : (g.price ?? '')

export function actionOf(g: Game) {
  if (g.status === 'early') return { text: 'Get the early price', href: '#signup', note: 'Not out yet. Leave your email and pay less than on launch day.' }
  if (g.status === 'free') return { text: 'Play now', href: pageOf(g), note: 'Free to play in your browser.' }
  const verb = g.status === 'preorder' ? 'Pre-order' : 'Buy'
  return { text: g.price ? `${verb} for ${g.price}` : verb, href: g.buyUrl ?? pageOf(g), note: g.ships ?? '' }
}
