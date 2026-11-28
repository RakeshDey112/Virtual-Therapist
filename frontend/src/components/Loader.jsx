import { Brain } from 'lucide-react'

function Loader({ message = 'Loading...', size = 'md' }) {
  const sizeClasses = {
    sm: { icon: 'w-8 h-8', text: 'text-sm' },
    md: { icon: 'w-12 h-12', text: 'text-base' },
    lg: { icon: 'w-16 h-16', text: 'text-lg' }
  }
  
  const { icon, text } = sizeClasses[size]
  
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="relative">
        <Brain className={`${icon} text-primary-600 animate-pulse`} />
        <div className="absolute inset-0 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" 
             style={{ width: '150%', height: '150%', top: '-25%', left: '-25%' }} />
      </div>
      <p className={`${text} text-gray-600 mt-6 font-medium`}>{message}</p>
    </div>
  )
}

export default Loader
