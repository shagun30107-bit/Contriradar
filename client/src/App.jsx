import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import HomePage from './pages/HomePage'
import OrgDetailPage from './pages/OrgDetailPage'
import GuidePage from './pages/GuidePage'
import LoungePage from './pages/LoungePage'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/lounge" element={<LoungePage />} />
        <Route path="/" element={<HomePage />} />
        <Route path="/org/:slug" element={<OrgDetailPage />} />
        <Route path="/guide" element={<GuidePage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App