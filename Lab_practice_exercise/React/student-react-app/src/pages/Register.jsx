import { useState } from 'react'
import { useStudents } from '../context/StudentContext'
const empty = { studentName: '', rollNumber: '', email: '', department: '', gender: '', marks: '' }
export default function Register() {
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const { addStudent } = useStudents()
  const update = e => setForm({ ...form, [e.target.name]: e.target.value })
  function submit(e) {
    e.preventDefault()
    const next = {}
    if (!form.studentName.trim()) next.studentName = 'Name is required'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email'
    if (!form.rollNumber.trim()) next.rollNumber = 'Roll number is required'
    if (!form.department.trim()) next.department = 'Department is required'
    if (form.marks === '' || Number(form.marks) < 0 || Number(form.marks) > 100) next.marks = 'Marks must be 0–100'
    setErrors(next)
    if (Object.keys(next).length) return
    addStudent({ ...form, marks: Number(form.marks), email: form.email })
    setMessage('Student registered')
    setForm(empty)
  }
  return <section><h2>Student Registration</h2><form className="form" onSubmit={submit}>
    {['studentName','rollNumber','email','department','gender','marks'].map(name => <label key={name}>{name}<input name={name} value={form[name]} onChange={update} /></label>)}
    {Object.entries(errors).map(([k,v]) => <small className="error" key={k}>{k}: {v}</small>)}
    <button type="submit">Register</button>{message && <p>{message}</p>}
  </form></section>
}
