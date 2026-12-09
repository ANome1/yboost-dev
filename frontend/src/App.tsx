import { Routes, Route } from 'react-router'
import Navbar from '@/components/Navbar'
import Home from '@/pages/Home'
import RecipeDetail from '@/pages/RecipeDetail'

function App() {
  return (
    <div className="min-h-screen bg-papier text-lg text-encre">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/recette/:id" element={<RecipeDetail />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
