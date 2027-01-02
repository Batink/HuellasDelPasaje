import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import BackButton from '../../components/BackButton/BackButton.jsx'
import CommentsPlaceholder from '../../components/CommentsPlaceholder/CommentsPlaceholder.jsx'
import ImageViewer from '../../components/ImageViewer/ImageViewer.jsx'
import { useArchive } from '../../hooks/useArchive.js'
import { downloadFile } from '../../utils/download.js'
import './ArchivePage.css'

const ZOOM_LEVELS = [1, 1.5, 2, 3, 4]

// Nombre en singular de los tipos cuya etiqueta es una abreviatura.
const TYPE_LABELS = { 'material-musical': 'Material musical', 'recortes-de-prensa': 'Recorte de prensa' }

function ToolIcon({ path }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d={path} />
    </svg>
  )
}

const PLUS = 'M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5z'
const MINUS = 'M4 9.75h16v4.5H4z'
const DOWNLOAD = 'M9.5 2h5v6.5H19l-7 7-7-7h4.5zM3.5 18h17v4h-17z'

function Archive({ archive }) {
  const { title, type, date, place, description, source, images } = archive
  const [imageIndex, setImageIndex] = useState(0)
  const [zoomLevel, setZoomLevel] = useState(0)
  const [download, setDownload] = useState('idle') // 'idle' | 'loading' | 'error'
  const image = images[imageIndex]
  const zoom = ZOOM_LEVELS[zoomLevel]

  function selectImage(index) {
    setImageIndex(index)
    setZoomLevel(0)
    setDownload('idle')
  }

  async function handleDownload() {
    if (download === 'loading') return
    setDownload('loading')
    try {
      await downloadFile(image.fullSrc, image.fileName)
      setDownload('idle')
    } catch (error) {
      console.error('No se pudo descargar la imagen:', error)
      setDownload('error')
    }
  }

  // aria-disabled y no disabled: el botón conserva el foco al llegar al límite.
  const zoomButton = (label, path, target) => {
    const isDisabled = !ZOOM_LEVELS[target]
    return (
      <button
        type="button"
        className="archive-page__tool"
        aria-label={label}
        title={label}
        aria-disabled={isDisabled}
        onClick={() => !isDisabled && setZoomLevel(target)}
      >
        <ToolIcon path={path} />
      </button>
    )
  }

  const fields = [
    { label: 'Categoría', value: type && <Link to={`/${type.slug}`}>{TYPE_LABELS[type.slug] ?? type.label}</Link> },
    { label: 'Fecha', value: date },
    { label: 'Lugar', value: place },
    { label: 'Descripción', value: description },
    { label: 'Procedencia', value: source },
  ].filter(({ value }) => value)

  // El marco toma la proporción de la imagen más vertical, así no cambia de alto al pasar de una a otra.
  const ratio = Math.min(...images.map(({ width, height }) => width / height))

  return (
    <>
      <title>{`${title} — Huellas del Pasaje`}</title>

      <div className="archive-page__toolbar">
        <BackButton />
        {image && (
          <div className="archive-page__tools" role="group" aria-label="Herramientas de la imagen">
            {zoomButton('Acercar', PLUS, zoomLevel + 1)}
            {zoomButton('Alejar', MINUS, zoomLevel - 1)}
            <button
              type="button"
              className="archive-page__tool"
              aria-label="Descargar imagen"
              title="Descargar imagen"
              aria-busy={download === 'loading'}
              onClick={handleDownload}
            >
              <ToolIcon path={DOWNLOAD} />
            </button>
          </div>
        )}
        <p className="archive-page__status" role="status">
          {download === 'loading' && 'Descargando…'}
          {download === 'error' && 'No pudimos descargar la imagen. Inténtalo otra vez.'}
          {download === 'idle' && <span className="visually-hidden">{`Zoom ${zoom * 100} %`}</span>}
        </p>
      </div>

      <article className="archive-page__sheet">
        {image ? (
          <div className="archive-page__media" style={{ '--ratio': ratio }}>
            <ImageViewer key={image.id} image={image} alt={title} zoom={zoom} />
            {images.length > 1 && (
              <ul className="archive-page__thumbs" role="list" aria-label="Imágenes de este archivo">
                {images.map(({ id, thumbSrc }, index) => (
                  <li key={id}>
                    <button
                      type="button"
                      className="archive-page__thumb"
                      aria-label={`Imagen ${index + 1} de ${images.length}`}
                      aria-current={index === imageIndex ? 'true' : undefined}
                      onClick={() => selectImage(index)}
                    >
                      <img src={thumbSrc} alt="" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <p className="archive-page__media archive-page__empty">Este archivo aún no tiene imagen.</p>
        )}

        <div className="archive-page__info">
          <h1 className="archive-page__title">{title}</h1>
          <dl className="archive-page__fields">
            {fields.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}:</dt> <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </article>

      <CommentsPlaceholder />
    </>
  )
}

/** Página de un archivo: imagen con zoom y descarga, y su ficha. */
export default function ArchivePage() {
  const { slug } = useParams()
  const { status, archive, retry } = useArchive(slug)

  return (
    <div className="archive-page" aria-busy={status === 'loading'}>
      {status === 'ready' ? (
        <Archive archive={archive} />
      ) : (
        <>
          <title>
            {status === 'missing' ? 'Archivo no encontrado — Huellas del Pasaje' : 'Archivo — Huellas del Pasaje'}
          </title>
          <div className="archive-page__toolbar">
            <BackButton />
          </div>
          <div className="archive-page__sheet archive-page__message" role="status">
            {status === 'loading' && <p>Cargando archivo…</p>}
            {status === 'missing' && (
              <>
                <h1>Archivo no encontrado</h1>
                <p>Puede que lo hayan quitado o que la dirección esté mal escrita.</p>
                <Link className="archive-page__action" to="/busqueda-avanzada">
                  Buscar archivos
                </Link>
              </>
            )}
            {status === 'error' && (
              <>
                <p>No pudimos cargar este archivo.</p>
                <button type="button" className="archive-page__action" onClick={retry}>
                  Reintentar
                </button>
              </>
            )}
          </div>
        </>
      )}
    </div>
  )
}
