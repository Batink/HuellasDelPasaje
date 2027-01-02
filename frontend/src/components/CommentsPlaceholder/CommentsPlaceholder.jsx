import './CommentsPlaceholder.css'

// TODO: reemplazar por los comentarios reales cuando existan en el backend.
const PLACEHOLDERS = [1, 2]

/** Espacio reservado para los comentarios: muestra su diseño, sin personas ni textos inventados. */
export default function CommentsPlaceholder() {
  return (
    <section className="comments" aria-labelledby="comentarios-titulo">
      <h2 id="comentarios-titulo" className="comments__title">
        Comentarios
      </h2>
      <p className="visually-hidden">Los comentarios estarán disponibles próximamente.</p>
      <ul className="comments__list" role="list" aria-hidden="true">
        {PLACEHOLDERS.map((number) => (
          <li key={number} className="comments__card">
            <div className="comments__author">
              <span className="comments__avatar" />
              <div>
                <p className="comments__name">Nombre de usuario</p>
                <p className="comments__date">
                  <span>DD/MM/AAAA</span>
                  <span>00:00</span>
                </p>
              </div>
            </div>
            <p className="comments__text">Próximamente podrás leer y dejar comentarios sobre este archivo.</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
