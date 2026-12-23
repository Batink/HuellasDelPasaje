import './CategoryCard.css'

/**
 * Tarjeta de colección: título arriba e imagen cuadrada debajo.
 * La imagen es decorativa (el título ya nombra la colección), por eso su alt va vacío.
 * TODO: convertir en enlace cuando exista la página de cada colección.
 */
export default function CategoryCard({ name, imageSrc }) {
  return (
    <article className="category-card">
      <h3 className="category-card__title">{name}</h3>
      <img className="category-card__image" src={imageSrc} alt="" width="640" height="640" loading="lazy" />
    </article>
  )
}
