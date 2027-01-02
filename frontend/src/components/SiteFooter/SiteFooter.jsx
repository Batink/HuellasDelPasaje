import { Link } from 'react-router-dom'
import logoUrl from '../../assets/images/logo-huellas-del-pasaje.svg'
import characterUrl from '../../assets/images/huellas-apoyado.svg'
import { footerColumns } from '../../data/navigation.mock.js'
import './SiteFooter.css'

const CONTACT_EMAIL = 'contacto@huellasdelpasaje.cl'

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__brand">
        <img className="site-footer__logo" src={logoUrl} alt="Huellas del Pasaje" width="234" height="112" />
        <img className="site-footer__character" src={characterUrl} alt="" width="218" height="267" />
      </div>

      {footerColumns.map((column) => (
        <div key={column.id}>
          <h2 className="site-footer__title">{column.title}</h2>
          <ul className="site-footer__text" role="list">
            {column.links.map((link) => (
              <li key={link.id}>
                {/* TODO: enlazar los que faltan cuando existan sus páginas. */}
                {link.href ? (
                  <Link className="site-footer__link" to={link.href}>
                    {link.label}
                  </Link>
                ) : (
                  link.label
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}

      <div className="site-footer__contact">
        <h2 className="site-footer__title">Sé parte de nuestro archivo</h2>
        <p className="site-footer__text">
          ¿Tienes flyers, fotografías, cassettes, revistas u otros registros del hip hop chileno entre 1984 y
          2008? Compártelos con nosotros y ayúdanos a mantener viva esta memoria del hip hop chileno.
        </p>
        <a className="site-footer__email" href={`mailto:${CONTACT_EMAIL}`}>
          {CONTACT_EMAIL}
        </a>
      </div>
    </footer>
  )
}
