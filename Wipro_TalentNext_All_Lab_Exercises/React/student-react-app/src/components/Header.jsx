import { Link } from 'react-router-dom'
export default function Header() {
  return <header className="header"><h1>Student Management</h1><nav><Link to="/">Home</Link><Link to="/students">Students</Link><Link to="/register">Register</Link><Link to="/about">About</Link></nav></header>
}
