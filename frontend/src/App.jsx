import { BrowserRouter, Route, Routes } from 'react-router-dom'
import MainLayout from './layouts/MainLayout/MainLayout.jsx'
import HomePage from './pages/HomePage/HomePage.jsx'
import SearchPage from './pages/SearchPage/SearchPage.jsx'
import CategoryPage from './pages/CategoryPage/CategoryPage.jsx'
import NotFoundPage from './pages/NotFoundPage/NotFoundPage.jsx'
import { categoryPages } from './data/categoryPages.js'

export default function App() {
  return (
    // Sin transiciones: los filtros viven en la URL y el texto debe actualizarse al instante al escribir.
    <BrowserRouter useTransitions={false}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="busqueda-avanzada" element={<SearchPage />} />
          {categoryPages.map((category) => (
            <Route key={category.id} path={category.id} element={<CategoryPage key={category.id} {...category} />} />
          ))}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}