import { BrowserRouter, Route, Routes } from 'react-router'

import Layout from './Layout'
import HomePage from './pages/HomePage'
import StubPage from './pages/StubPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route
            path="book"
            element={
              <StubPage title="Запись на звонок" text="Скоро здесь будет выбор типа встречи." />
            }
          />
          <Route
            path="admin"
            element={
              <StubPage
                title="Админка"
                text="Скоро здесь будут типы встреч и предстоящие встречи."
              />
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
