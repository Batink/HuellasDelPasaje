import CategoryCard from '../CategoryCard/CategoryCard.jsx'
import './CategoryGrid.css'

export default function CategoryGrid({ collections }) {
  return (
    <ul className="category-grid" role="list">
      {collections.map(({ id, name, coverSrc }) => (
        <li key={id}>
          <CategoryCard name={name} imageSrc={coverSrc} href={`/colecciones/${id}`} />
        </li>
      ))}
    </ul>
  )
}
