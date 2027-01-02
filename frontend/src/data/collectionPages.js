import bBoyUrl from '../assets/images/characters/huellas-b-boy.svg'
import magazineUrl from '../assets/images/characters/huellas-revista.svg'
import microphoneUrl from '../assets/images/characters/huellas-microfono.svg'
import sprayUrl from '../assets/images/characters/huellas-spray.svg'
import khhBannerUrl from '../assets/images/banners/khh-kalimba.webp'
import industryBannerUrl from '../assets/images/banners/industria-musical.webp'
import bBoyBannerUrl from '../assets/images/banners/cultura-b-boy.webp'
import graffitiBannerUrl from '../assets/images/banners/cultura-graffiti.webp'
import khhCoverUrl from '../assets/images/categories/khh-kalimba.webp'
import industryCoverUrl from '../assets/images/categories/industria-musical.webp'
import bBoyCoverUrl from '../assets/images/categories/cultura-b-boy.webp'
import graffitiCoverUrl from '../assets/images/categories/cultura-graffiti.webp'

// Colecciones destacadas de la portada y sus páginas. `id` es el slug de la colección en Strapi
// y también la dirección (/colecciones/cultura-b-boy).
// name y coverSrc: tarjeta de la portada. title y banner: su página (ver categoryPages.js).
export const collectionPages = [
  {
    id: 'kultura-hip-hop-y-kalimba-records',
    name: 'KHH / Kalimba',
    coverSrc: khhCoverUrl,
    title: 'KHH / Kalimba',
    banner: {
      imageSrc: khhBannerUrl,
      alt: 'Logo de Kultura Hip Hop en letras de graffiti rojas y amarillas',
      character: { src: magazineUrl, width: 164, height: 305, left: -141, top: -16 },
    },
  },
  {
    id: 'industria-musical',
    // El personaje va 20 px más a la derecha que en el mockup: la radio tapaba un botón por el ancho de la barra de scroll.
    name: 'Industria Musical',
    coverSrc: industryCoverUrl,
    title: 'Industria Musical',
    banner: {
      imageSrc: industryBannerUrl,
      alt: 'Retrato en blanco y negro de cuatro integrantes de un grupo frente a un puente ferroviario',
      character: { src: microphoneUrl, width: 245, height: 306, left: -126, top: -8 },
    },
  },
  {
    id: 'cultura-b-boy',
    name: 'Cultura B-Boy',
    coverSrc: bBoyCoverUrl,
    title: 'Cultura B-Boy',
    banner: {
      imageSrc: bBoyBannerUrl,
      alt: 'B-boy girando de cabeza sobre un escenario frente al público',
      character: { src: bBoyUrl, width: 336, height: 217, left: -98, top: 79 },
    },
  },
  {
    id: 'cultura-graffiti',
    name: 'Cultura Graffiti',
    coverSrc: graffitiCoverUrl,
    title: 'Graffiti',
    banner: {
      imageSrc: graffitiBannerUrl,
      alt: 'Persona posando frente a un muro cubierto de graffiti',
      character: { src: sprayUrl, width: 207, height: 319, left: -119, top: -21 },
    },
  },
]
