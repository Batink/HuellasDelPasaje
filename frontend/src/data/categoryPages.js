import cameraUrl from '../assets/images/characters/huellas-camara.svg'
import cassetteUrl from '../assets/images/characters/huellas-cassette.svg'
import flyerUrl from '../assets/images/characters/huellas-flyer.svg'
import magazineUrl from '../assets/images/characters/huellas-revista.svg'
import photosBannerUrl from '../assets/images/banners/fotografias.webp'
import flyersBannerUrl from '../assets/images/banners/flyers.webp'
import musicBannerUrl from '../assets/images/banners/material-musical.webp'
import magazinesBannerUrl from '../assets/images/banners/revistas.webp'
import pressBannerUrl from '../assets/images/banners/recortes-de-prensa.webp'

// Páginas de categoría. `id` es el slug del tipo en Strapi y también la dirección (/flyers).
// character: medidas y posición respecto de la foto, en px del mockup a 1440 px.
export const categoryPages = [
  {
    id: 'fotografias',
    title: 'Fotografías',
    banner: {
      imageSrc: photosBannerUrl,
      alt: 'Foto grupal de jóvenes posando',
      character: { src: cameraUrl, width: 157.5, height: 297, left: -103, top: -9 },
    },
  },
  {
    id: 'flyers',
    title: 'Flyers',
    banner: {
      imageSrc: flyersBannerUrl,
      alt: 'Flyer de la tienda Otra Vida: ilustración de una persona mezclando vinilos',
      character: { src: flyerUrl, width: 180, height: 313, left: -120, top: -22 },
    },
  },
  {
    id: 'material-musical',
    title: 'Material Musical',
    banner: {
      imageSrc: musicBannerUrl,
      alt: 'Arte de La Pozze Latina: un billete con un ojo al centro y la frase "Una nueva religión"',
      character: { src: cassetteUrl, width: 213, height: 311, left: -113, top: -20 },
    },
  },
  {
    id: 'revistas',
    title: 'Revistas',
    banner: {
      imageSrc: magazinesBannerUrl,
      alt: 'Portada de la revista de graffiti No Gratos número 2, mayo de 2002',
      character: { src: magazineUrl, width: 164, height: 305, left: -111, top: -10 },
    },
  },
  {
    // Provisional: esta categoría aún no tiene mockup, foto ni personaje propios.
    // El personaje va más a la derecha para no tapar el título, que es el más largo.
    id: 'recortes-de-prensa',
    title: 'Recortes de prensa',
    banner: {
      imageSrc: pressBannerUrl,
      alt: 'Nota de prensa de 2001 titulada "El dulce porvenir del Hip-Hop"',
      character: { src: magazineUrl, width: 164, height: 305, left: -68, top: -10 },
    },
  },
]
