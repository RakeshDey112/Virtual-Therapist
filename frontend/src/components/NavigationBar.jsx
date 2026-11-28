import { Link, useLocation } from 'react-router-dom'
import { Brain, Home, ClipboardCheck, BarChart3, MessageCircle, LayoutDashboard } from 'lucide-react'

function NavigationBar() {
  const location = useLocation()
  
  const navItems = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/assessment', label: 'Assessment', icon: ClipboardCheck },
    { path: '/results', label: 'Results', icon: BarChart3 },
    { path: '/therapist', label: 'Therapist', icon: MessageCircle },
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }
  ]
  
  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 text-primary-600 font-bold text-xl">
            <Brain className="w-8 h-8" />
            <span>MindScan</span>
          </Link>
          
          <div className="hidden md:flex items-center gap-1">
            {navItems.map(({ path, label, icon: Icon }) => (
              <Link
                key={path}
                to={path}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  location.pathname === path
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-sm font-medium">{label}</span>
              </Link>
            ))}
          </div>
          
          <div className="md:hidden">
            <div className="flex gap-2">
              {navItems.slice(0, 3).map(({ path, icon: Icon }) => (
                <Link
                  key={path}
                  to={path}
                  className={`p-2 rounded-lg ${
                    location.pathname === path
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-600'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default NavigationBar
