import { MeshProvider } from '@meshsdk/react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './lib/auth'
import Campaigns from './pages/Campaigns'
import Collect from './pages/Collect'
import Dashboard from './pages/Dashboard'
import Finance from './pages/Finance'
import Login from './pages/Login'
import Track from './pages/Track'

export default function App() {
  return (
    <MeshProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Campaigns />} />
            <Route path="/login" element={<Login />} />
            <Route path="/collect" element={<Collect />} />
            <Route path="/track/:code?" element={<Track />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/finance" element={<Finance />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </MeshProvider>
  )
}
