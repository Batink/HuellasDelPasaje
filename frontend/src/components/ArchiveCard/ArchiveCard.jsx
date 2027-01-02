import { Link } from 'react-router-dom'
import './ArchiveCard.css'

/**
 * Tarjeta de un archivo: imagen cuadrada, etiqueta de tipo, fecha y nombre. Enlaza a su página.
 * La imagen lleva alt vacío porque el nombre visible ya la explica.
 */
export default function ArchiveCard({ slug, imageSrc, tag, date, title }) {
  return (
    <Link className="archive-card" to={`/archivo/${slug}`}>
      <img className="archive-card__image" src={imageSrc} alt="" width="640" height="640" loading="lazy" />
      <div className="archive-card__body">
        <div className="archive-card__meta">
          <span className="archive-card__tag">{tag}</span>
          <span className="archive-card__date">{date}</span>
        </div>
        <h3 className="archive-card__title">{title}</h3>
      </div>
    </Link>
  )
}
