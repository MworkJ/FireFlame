import { site } from '../site'

export default function Footer() {
  return (
    <footer className="footer">
      <span>© {new Date().getFullYear()} Fireflame</span>
      <nav aria-label="Footer">
        {site.pages.map(([slug, name]) => <a key={slug} href={`/${slug}/`}>{name}</a>)}
        <a href={site.instagram}>Instagram</a>
        <a href={site.youtube}>YouTube</a>
      </nav>
    </footer>
  )
}
