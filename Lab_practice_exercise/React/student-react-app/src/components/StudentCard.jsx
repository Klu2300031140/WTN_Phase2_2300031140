export default function StudentCard({ student, onDelete }) {
  return <article className="card"><h3>{student.studentName}</h3><p>ID: {student.studentId}</p><p>{student.department} · {student.email}</p><p>Marks: {student.marks}</p>{onDelete && <button onClick={() => onDelete(student.studentId)}>Delete</button>}</article>
}
