import { createContext, useContext, useMemo, useState } from 'react'

const StudentContext = createContext(null)
const initialStudents = [
  { studentId: 1, studentName: 'Rahul', department: 'CSE', email: 'rahul@example.com', marks: 85 },
  { studentId: 2, studentName: 'Priya', department: 'ECE', email: 'priya@example.com', marks: 91 },
  { studentId: 3, studentName: 'Asha', department: 'CSE', email: 'asha@example.com', marks: 88 },
  { studentId: 4, studentName: 'Kiran', department: 'IT', email: 'kiran@example.com', marks: 76 },
  { studentId: 5, studentName: 'Manoj', department: 'AIDS', email: 'manoj@example.com', marks: 82 }
]

export function StudentProvider({ children }) {
  const [students, setStudents] = useState(initialStudents)
  const addStudent = student => setStudents(current => [...current, { ...student, studentId: Date.now() }])
  const deleteStudent = id => setStudents(current => current.filter(s => s.studentId !== id))
  const value = useMemo(() => ({ students, addStudent, deleteStudent }), [students])
  return <StudentContext.Provider value={value}>{children}</StudentContext.Provider>
}
export const useStudents = () => useContext(StudentContext)
