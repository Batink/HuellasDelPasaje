// TODO: reemplazar por los archivos reales. Imágenes y textos provienen del mockup.
// En `description`, los tramos entre **dobles asteriscos** van en negrita (ver RichText).
import fotografia1 from '../assets/images/archive/fotografia-1.webp'
import fotografia2 from '../assets/images/archive/fotografia-2.webp'
import fotografia3 from '../assets/images/archive/fotografia-3.webp'
import fotografia4 from '../assets/images/archive/fotografia-4.webp'
import flyer1 from '../assets/images/archive/flyer-1.webp'
import flyer2 from '../assets/images/archive/flyer-2.webp'
import flyer3 from '../assets/images/archive/flyer-3.webp'
import flyer4 from '../assets/images/archive/flyer-4.webp'
import musical1 from '../assets/images/archive/musical-1.webp'
import musical2 from '../assets/images/archive/musical-2.webp'
import musical3 from '../assets/images/archive/musical-3.webp'
import musical4 from '../assets/images/archive/musical-4.webp'
import revista1 from '../assets/images/archive/revista-1.webp'
import revista2 from '../assets/images/archive/revista-2.webp'
import revista3 from '../assets/images/archive/revista-3.webp'
import revista4 from '../assets/images/archive/revista-4.webp'

// theme: color de fondo de la sección ('dark' | 'light' | 'red').
export const archiveSections = [
  {
    id: 'fotografias',
    title: 'Fotografías',
    tag: 'Fotografía',
    theme: 'dark',
    items: [
      {
        id: 'fotografia-1',
        imageSrc: fotografia1,
        date: '1996',
        description: '**Gravedad Zero** en estudios de Jorge Pedreros.',
      },
      {
        id: 'fotografia-2',
        imageSrc: fotografia2,
        date: '1999',
        description: 'Registro de la **primera expedición** de graffiti brasilero en Chile.',
      },
      {
        id: 'fotografia-3',
        imageSrc: fotografia3,
        date: '1984',
        description: 'Fotografía Old School frente a un graffiti en **Bombero Ossa**.',
      },
      {
        id: 'fotografia-4',
        imageSrc: fotografia4,
        date: '1995',
        description: 'Registro de **b-boys en Coquimbo** bailando en piso de ajedrez.',
      },
    ],
  },
  {
    id: 'flyers',
    title: 'Flyers',
    tag: 'Flyer',
    theme: 'light',
    items: [
      {
        id: 'flyer-1',
        imageSrc: flyer1,
        date: '16/06/1990',
        description: 'Flyer del **primer evento de rap** en Chile en el Gimnasio Manuel Plaza.',
      },
      {
        id: 'flyer-2',
        imageSrc: flyer2,
        date: '24/07/1993',
        description: 'Flyer de rap pionero en La Florida en la **casa de la cultura**.',
      },
      {
        id: 'flyer-3',
        imageSrc: flyer3,
        date: '09/10/1999',
        description: 'Flyer de tocata de **Kultura Hip Hop** y tienda **Otra Vida**.',
      },
      {
        id: 'flyer-4',
        imageSrc: flyer4,
        date: '15/08/2003',
        description: 'Flyer de tokata hip hop del sindicato urbano de hip hop en **Macul**.',
      },
    ],
  },
  {
    id: 'material-musical',
    title: 'Material Musical',
    tag: 'M.Musical',
    theme: 'red',
    items: [
      {
        id: 'musical-1',
        imageSrc: musical1,
        date: '25/08/1997',
        description: 'Portada de **Ser Humano**, álbum debut del grupo **Tiro de Gracia**.',
      },
      {
        id: 'musical-2',
        imageSrc: musical2,
        date: '2001',
        description: 'Portada de **Subdemo**, primer trabajo musical del grupo de rap **FDA**.',
      },
      {
        id: 'musical-3',
        imageSrc: musical3,
        date: '2005',
        description: 'Portada de **Sabor Latino**, álbum solista de **Zaturno**.',
      },
      {
        id: 'musical-4',
        imageSrc: musical4,
        date: '1999',
        description: 'Portada del álbum homónimo de **La Frecuencia Rebelde**.',
      },
    ],
  },
  {
    id: 'revistas',
    title: 'Revistas',
    tag: 'Revista',
    theme: 'light',
    items: [
      {
        id: 'revista-1',
        imageSrc: revista1,
        date: '1998',
        description: 'Portada de la primera revista **Kultura Hip Hop**.',
      },
      {
        id: 'revista-2',
        imageSrc: revista2,
        date: '2002',
        description: 'Portada del Vol. 1 de la revista No Gratos de la tienda **Otra Vida**.',
      },
      {
        id: 'revista-3',
        imageSrc: revista3,
        date: '2000',
        description: 'Portada de edición limitada de la revista chilena **Zona de Graffitis**.',
      },
      {
        id: 'revista-4',
        imageSrc: revista4,
        date: '2005',
        description: 'Portada de la revista **Kultura Hip Hop** número 1 del año 2005.',
      },
    ],
  },
]
