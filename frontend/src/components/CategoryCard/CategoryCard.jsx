import { Link } from 'react-router-dom'
import './CategoryCard.css'

/**
 * Tarjeta de colección: título arriba e imagen cuadrada debajo. Toda la tarjeta enlaza a su página.
 * La imagen es decorativa (el título ya nombra la colección), por eso su alt va vacío.
 */
export default function CategoryCard({ name, imageSrc, href }) {
  return (
    <Link className="category-card" to={href}>
      <h3 className="category-card__title">{name}</h3>
      <img className="category-card__image" src={imageSrc} alt="" width="640" height="640" loading="lazy" />
    </Link>
  )
}
