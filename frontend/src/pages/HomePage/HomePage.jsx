import Hero from '../../components/Hero/Hero.jsx'
import MarqueeBand from '../../components/MarqueeBand/MarqueeBand.jsx'
import CategoryGrid from '../../components/CategoryGrid/CategoryGrid.jsx'
import DiscoverBanner from '../../components/DiscoverBanner/DiscoverBanner.jsx'
import ArchiveSection from '../../components/ArchiveSection/ArchiveSection.jsx'
import heroImageUrl from '../../assets/images/composicion-hero.webp'
import discoverImageUrl from '../../assets/images/composicion-descubre.webp'
import { collectionPages } from '../../data/collectionPages.js'
import { archiveSections } from '../../data/archiveSections.js'
import { useArchiveCarousel } from '../../hooks/useArchiveCarousel.js'

const HERO_TITLE_LINES = ['Archivo visual', 'de los comienzos', 'del hip hop chileno']

const HERO_DESCRIPTION =
  '**Huellas del Pasaje** es un sitio que busca recopilar hasta los archivos más inéditos del hip hop chileno. Flyers de los primeros eventos, cassettes de artistas underground de los 90, fotografías de tocatas, hasta las míticas revistas hip hoperas. **¡Todo en una sola página!** Un viaje nostálgico para quienes vivieron el auge de esta cultura y un verdadero descubrimiento para las nuevas generaciones.'

const MARQUEE_ITEMS = [
  { id: 'sans', text: 'Colecciones destacadas', variant: 'sans' },
  { id: 'graffiti', text: 'Colecciones destacadas', variant: 'graffiti' },
]

function FeaturedSection(section) {
  const { retry, loadMore, ...archives } = useArchiveCarousel(section.id)
  return <ArchiveSection {...section} {...archives} onRetry={retry} onLoadMore={loadMore} />
}

export default function HomePage() {
  return (
    <>
      <Hero
        titleLines={HERO_TITLE_LINES}
        dateRange="(1984-2008)"
        description={HERO_DESCRIPTION}
        illustrationSrc={heroImageUrl}
        illustrationAlt="Collage: el personaje de Huellas del Pasaje revisa una caja de discos frente a una foto del público de una tocata y otra de una micro con graffiti"
      />

      <section aria-labelledby="colecciones-titulo">
        <h2 id="colecciones-titulo" className="visually-hidden">
          Colecciones destacadas
        </h2>
        <MarqueeBand items={MARQUEE_ITEMS} />
        <CategoryGrid collections={collectionPages} />
      </section>

      {/* TODO: "Ver todo" debe llevar a la página del archivo completo cuando exista. */}
      <DiscoverBanner
        title="Descubre todo"
        graffitiTitle="el material"
        description="Más de 200 archivos del hip hop chileno reunidos en un solo lugar. Explora, descubre y revive la historia a través de flyers, fotografías, cassettes y mucho más."
        ctaLabel="Ver todo"
        ctaHref="busqueda-avanzada"
        imageSrc={discoverImageUrl}
        imageAlt="Collage: el personaje de Huellas del Pasaje de espaldas frente a un muro con graffiti, junto a una foto grupal, un flyer y un jockey rojo"
      />

      {archiveSections.map((section) => (
        <FeaturedSection key={section.id} {...section} />
      ))}
    </>
  )
}
