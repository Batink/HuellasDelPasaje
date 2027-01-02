import { useId, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import SearchIcon from '../icons/SearchIcon.jsx'
import './SearchBox.css'

/** Buscador de la navbar: abre la búsqueda avanzada con el texto escrito. */
export default function SearchBox({
  label = 'Buscar en el repertorio',
  placeholder = 'Buscar en el repertorio...',
  onSearch,
}) {
  const inputId = useId()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const text = query.trim()
    navigate({ pathname: '/busqueda-avanzada', search: text ? `?${new URLSearchParams({ q: text })}` : '' })
    setQuery('')
    onSearch?.()
  }

  return (
    <form className="search-box" role="search" onSubmit={handleSubmit}>
      <label className="visually-hidden" htmlFor={inputId}>
        {label}
      </label>
      <input
        id={inputId}
        className="search-box__input"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        autoComplete="off"
      />
      <button className="search-box__submit" type="submit" aria-label="Buscar">
        <SearchIcon />
      </button>
    </form>
  )
}
