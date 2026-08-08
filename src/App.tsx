import { Routes, Route } from 'react-router-dom'
import { JobRequestForm } from './components/JobRequestForm'
import { ThankYouPage } from './components/ThankYouPage'
import './App.css'

function App() {
  return (
    <Routes>
      <Route path="/" element={<JobRequestForm />} />
      <Route path="/thank-you" element={<ThankYouPage />} />
    </Routes>
  )
}

export default App
