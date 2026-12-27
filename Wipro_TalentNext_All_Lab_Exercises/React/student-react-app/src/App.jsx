import { Routes, Route, Navigate, Link } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import FocusInput from './components/FocusInput'
import Home from './pages/Home'
import Students from './pages/Students'
import Register from './pages/Register'
import About from './pages/About'
import './styles.css'

function ProtectedRoute({ children }) {
  const loggedIn = sessionStorage.getItem('demo-login') === 'true'
  return loggedIn ? children : <Navigate to="/" replace />
}
function LoginDemo() {
  return <button onClick={() => { sessionStorage.setItem('demo-login', 'true'); window.location.href = '/students' }}>Demo login</button>
}
export default function App() {
  return <><Header/><main><LoginDemo/> <Link to="/protected">Protected dashboard</Link>
    <Routes>
      <Route path="/" element={<Home/>}/>
      <Route path="/students" element={<Students/>}/>
      <Route path="/register" element={<Register/>}/>
      <Route path="/about" element={<About/>}/>
      <Route path="/protected" element={<ProtectedRoute><Students/></ProtectedRoute>}/>
      <Route path="*" element={<Home/>}/>
    </Routes>
    <FocusInput/>
  </main><Footer/></>
}
