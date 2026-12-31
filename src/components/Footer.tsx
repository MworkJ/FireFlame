import { site } from '../site'

export default function Footer() {
  return (
    <footer className="footer">
      <span>© {new Date().getFullYear()} Fireflame</span>
      <nav aria-label="Footer">
        <a href={site.instagram}>Instagram</a>
        <a href={site.youtube}>YouTube</a>
        {site.privacyUrl && <a href={site.privacyUrl}>Privacy</a>}
      </nav>
    </footer>
  )
}
