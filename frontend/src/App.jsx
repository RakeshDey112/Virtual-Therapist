import { Routes, Route } from 'react-router-dom'
import NavigationBar from './components/NavigationBar'
import Home from './pages/Home'
import Assessment from './pages/Assessment'
import Results from './pages/Results'
import Therapist from './pages/Therapist'
import Dashboard from './pages/Dashboard'

function App() {
  return (
    <div className="min-h-screen">
      <NavigationBar />
      <main className="container mx-auto px-4 py-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/assessment" element={<Assessment />} />
          <Route path="/results" element={<Results />} />
          <Route path="/therapist" element={<Therapist />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
