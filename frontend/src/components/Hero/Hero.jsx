import RichText from '../RichText/RichText.jsx'
import './Hero.css'

/**
 * Hero rojo de portada: título + fecha + párrafo a la izquierda, composición a la derecha.
 * - titleLines: líneas del título (en desktop cada una va en su propia línea; en móvil fluyen).
 * - dateRange: texto bajo el título en tipografía graffiti, p. ej. "(1984-2008)".
 * - description: admite **negrita** (ver RichText).
 */
export default function Hero({ titleLines, dateRange, description, illustrationSrc, illustrationAlt }) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__text">
        <h1 id="hero-title" className="hero__title">
          {titleLines.map((line) => (
            <span key={line} className="hero__title-line">
              {line}{' '}
            </span>
          ))}
          {dateRange ? <span className="hero__date">{dateRange}</span> : null}
        </h1>
        <p className="hero__description">
          <RichText text={description} />
        </p>
      </div>

      {illustrationSrc ? (
        <img
          className="hero__illustration"
          src={illustrationSrc}
          alt={illustrationAlt}
          width="1284"
          height="954"
        />
      ) : null}
    </section>
  )
}
