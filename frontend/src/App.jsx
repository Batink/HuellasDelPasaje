import { BrowserRouter, Route, Routes } from 'react-router-dom'
import MainLayout from './layouts/MainLayout/MainLayout.jsx'
import HomePage from './pages/HomePage/HomePage.jsx'
import SearchPage from './pages/SearchPage/SearchPage.jsx'
import CategoryPage from './pages/CategoryPage/CategoryPage.jsx'
import ArchivePage from './pages/ArchivePage/ArchivePage.jsx'
import NotFoundPage from './pages/NotFoundPage/NotFoundPage.jsx'
import { categoryPages } from './data/categoryPages.js'
import { collectionPages } from './data/collectionPages.js'

export default function App() {
  return (
    // Sin transiciones: los filtros viven en la URL y el texto debe actualizarse al instante al escribir.
    <BrowserRouter useTransitions={false}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="busqueda-avanzada" element={<SearchPage />} />
          {categoryPages.map(({ id, title, banner }) => (
            <Route key={id} path={id} element={<CategoryPage key={id} type={id} title={title} banner={banner} />} />
          ))}
          {collectionPages.map(({ id, title, banner }) => (
            <Route
              key={id}
              path={`colecciones/${id}`}
              element={<CategoryPage key={id} collection={id} title={title} banner={banner} />}
            />
          ))}
          <Route path="archivo/:slug" element={<ArchivePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}