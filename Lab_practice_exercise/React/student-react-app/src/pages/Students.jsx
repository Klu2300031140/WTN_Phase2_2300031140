import { useMemo, useState } from 'react'
import { useStudents } from '../context/StudentContext'
import StudentCard from '../components/StudentCard'
export default function Students() {
  const { students, deleteStudent } = useStudents()
  const [search, setSearch] = useState('')
  const filtered = useMemo(() => students.filter(s => s.studentName.toLowerCase().includes(search.toLowerCase())), [students, search])
  return <section><h2>Students</h2><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search student"/><div className="grid">{filtered.map(s => <StudentCard key={s.studentId} student={s} onDelete={deleteStudent}/>)}</div></section>
}
