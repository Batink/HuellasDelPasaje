import RichText from '../RichText/RichText.jsx'
import './ArchiveCard.css'

/**
 * Tarjeta de un archivo: imagen cuadrada, etiqueta de tipo, fecha y descripción.
 * La imagen lleva alt vacío porque la descripción visible ya la explica.
 * TODO: convertir en enlace cuando exista la página de cada archivo.
 */
export default function ArchiveCard({ imageSrc, tag, date, description }) {
  return (
    <article className="archive-card">
      <img className="archive-card__image" src={imageSrc} alt="" width="640" height="640" loading="lazy" />
      <div className="archive-card__body">
        <div className="archive-card__meta">
          <span className="archive-card__tag">{tag}</span>
          <span className="archive-card__date">{date}</span>
        </div>
        <p className="archive-card__description">
          <RichText text={description} />
        </p>
      </div>
    </article>
  )
}
