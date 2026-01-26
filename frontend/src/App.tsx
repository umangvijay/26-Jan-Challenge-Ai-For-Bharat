import { useState } from 'react'
import { Dashboard } from './components/Dashboard'
import { NegotiationRoom } from './components/NegotiationRoom'
import { ThemeFooter } from './components'
import { SessionConfig } from './types'
import { AnimatePresence } from 'framer-motion'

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
      <AnimatePresence mode="wait">
        {currentView === 'dashboard' ? (
          <Dashboard key="dashboard" onStartNegotiation={handleStartNegotiation} />
        ) : sessionConfig ? (
          <NegotiationRoom
            key="negotiation"
            config={sessionConfig}
            onEndSession={handleResetSession}
          />
        ) : null}
      </AnimatePresence>
      <ThemeFooter />
    </div>
  )
}

export default App
