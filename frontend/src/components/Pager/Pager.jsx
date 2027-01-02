import ChevronIcon from '../icons/ChevronIcon.jsx'
import './Pager.css'

// Cuadrados visibles a la vez; con más páginas, la ventana se mueve con la actual.
const VISIBLE_PAGES = 6

export default function Pager({ page, pageCount, onChange }) {
  const count = Math.min(VISIBLE_PAGES, pageCount)
  const first = Math.min(Math.max(1, page - Math.floor(count / 2)), pageCount - count + 1)
  const pages = Array.from({ length: count }, (_, index) => first + index)

  // aria-disabled y no disabled: el botón conserva el foco al llegar a un extremo.
  const arrow = (direction, label, target) => {
    const isDisabled = target < 1 || target > pageCount
    return (
      <button
        type="button"
        className="pager__arrow"
        aria-label={label}
        aria-disabled={isDisabled}
        onClick={() => !isDisabled && onChange(target)}
      >
        <ChevronIcon direction={direction} />
      </button>
    )
  }

  return (
    <nav className="pager" aria-label="Páginas de resultados">
      {arrow('left', 'Página anterior', page - 1)}
      <ul className="pager__list" role="list">
        {pages.map((number) => (
          <li key={number}>
            <button
              type="button"
              className="pager__page"
              aria-label={`Página ${number} de ${pageCount}`}
              aria-current={number === page ? 'page' : undefined}
              title={`Página ${number} de ${pageCount}`}
              onClick={() => onChange(number)}
            />
          </li>
        ))}
      </ul>
      {arrow('right', 'Página siguiente', page + 1)}
    </nav>
  )
}
