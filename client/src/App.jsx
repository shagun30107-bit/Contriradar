import { BrowserRouter, Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import OrgDetailPage from './pages/OrgDetailPage'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/org/:slug" element={<OrgDetailPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App