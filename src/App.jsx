import './App.css'
import Game from './components/Game'

function App() {
  return (
    <div className="app">
      <h1>Flappy Fish</h1>
      <Game />
      <div className="instructions">
        <p>Click or press Space to make the fish jump</p>
        <p>Avoid the obstacles and try to get the highest score!</p>
      </div>
    </div>
  )
}

export default App
