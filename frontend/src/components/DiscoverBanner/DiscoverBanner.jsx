import './DiscoverBanner.css'

/** Banner "Descubre todo el material": composición a la izquierda, texto y botón a la derecha. */
export default function DiscoverBanner({
  title,
  graffitiTitle,
  description,
  ctaLabel,
  ctaHref,
  imageSrc,
  imageAlt,
}) {
  return (
    <section className="discover-banner" aria-labelledby="descubre-titulo">
      <div className="discover-banner__box">
        <img
          className="discover-banner__image"
          src={imageSrc}
          alt={imageAlt}
          width="1284"
          height="1034"
          loading="lazy"
        />
        <div className="discover-banner__text">
          <h2 id="descubre-titulo" className="discover-banner__title">
            {title} <span className="discover-banner__title-graffiti">{graffitiTitle}</span>
          </h2>
          <p className="discover-banner__description">{description}</p>
          <a className="discover-banner__cta" href={ctaHref}>
            {ctaLabel}
          </a>
        </div>
      </div>
    </section>
  )
}
