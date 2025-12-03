import { Routes, Route } from 'react-router-dom'
import { AvatarCustomizer } from './components/avatar/AvatarCustomizer'
import { SplashScreen } from './components/splash/SplashScreen'
import type { AvatarConfig } from './types/avatar'

function App() {
  const handleSave = (config: AvatarConfig) => {
    console.log('Avatar saved:', config)
  }

  return (
    <div className="app">
      <Routes>
        <Route path="/start" element={<SplashScreen />} />
        <Route
          path="/"
          element={
            <div className="app__container">
              <img src="/jargonLogo.svg" alt="Jargon Logo" />
              <h1 className="app__title">Create your own Rocky!</h1>
              <AvatarCustomizer onSave={handleSave} />
            </div>
          }
        />
      </Routes>
    </div>
  )
}

export default App
