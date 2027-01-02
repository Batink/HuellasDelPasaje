import BrowsePage from '../../components/BrowsePage/BrowsePage.jsx'
import PeriodRange from '../../components/PeriodRange/PeriodRange.jsx'
import { FIRST_YEAR, LAST_YEAR } from '../../data/browseOptions.js'
import { useArchiveBrowser } from '../../hooks/useArchiveBrowser.js'
import './CategoryPage.css'

/**
 * Página de un tipo de archivo (`type`) o de una colección (`collection`): una versión simple de la búsqueda
 * avanzada, solo con orden, vista y período.
 */
export default function CategoryPage({ type, collection, title, banner }) {
  const browser = useArchiveBrowser({ type, collection })
  const { imageSrc, alt, character } = banner

  return (
    <BrowsePage
      browser={browser}
      title={title}
      emptyText={
        browser.hasPeriod
          ? 'No hay archivos de esos años. Prueba con un período más amplio.'
          : 'Aún no hay archivos publicados aquí.'
      }
      illustration={
        <div className="category-banner">
          <img className="category-banner__image" src={imageSrc} alt={alt} width="1114" height="554" />
          <img
            className="category-banner__character"
            src={character.src}
            alt=""
            width={character.width}
            height={character.height}
            style={{ '--w': character.width, '--x': character.left, '--y': character.top }}
          />
        </div>
      }
    >
      <div className="category-page__period">
        <PeriodRange
          min={FIRST_YEAR}
          max={LAST_YEAR}
          from={browser.from}
          to={browser.to}
          onChange={browser.updatePeriod}
        />
      </div>
      <p className="visually-hidden" role="status">
        {browser.data.status === 'ready' && `${browser.results.length} archivos.`}
      </p>
    </BrowsePage>
  )
}
