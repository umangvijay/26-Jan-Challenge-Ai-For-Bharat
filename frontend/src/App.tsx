import { useState } from 'react'
import { Dashboard } from './components/Dashboard'
import { ThemeFooter } from './components'
import { SessionConfig } from './types'

function App() {
  const [currentView, setCurrentView] = useState<'dashboard' | 'negotiation'>('dashboard')
  const [sessionConfig, setSessionConfig] = useState<SessionConfig | null>(null)

  const handleStartNegotiation = (config: SessionConfig) => {
    setSessionConfig(config)
    setCurrentView('negotiation')
  }

  const handleResetSession = () => {
    setSessionConfig(null)
    setCurrentView('dashboard')
  }

  return (
    <div className="min-h-screen flex flex-col">
      {currentView === 'dashboard' ? (
        <Dashboard onStartNegotiation={handleStartNegotiation} />
      ) : (
        <div className="flex-1 flex items-center justify-center bg-gray-100">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">Negotiation Room</h2>
            <p className="text-gray-600 mb-4">Coming soon...</p>
            <button
              onClick={handleResetSession}
              className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      )}
      <ThemeFooter />
    </div>
  )
}

export default App
