interface Person {
  id: number
  name: string
  department: string
  marks: number
}

class Student implements Person {
  constructor(
    public id: number,
    public name: string,
    public department: string,
    public marks: number
  ) {}

  result(): string {
    return this.marks >= 40 ? 'Pass' : 'Fail'
  }
}

class GraduateStudent extends Student {
  constructor(id: number, name: string, department: string, marks: number, public project: string) {
    super(id, name, department, marks)
  }
}

const students: Student[] = [
  new Student(1, 'Rahul', 'CSE', 85),
  new Student(2, 'Priya', 'ECE', 91),
  new GraduateStudent(3, 'Asha', 'CSE', 88, 'Student Portal')
]

const average = (values: number[]): number =>
  values.reduce((total, value) => total + value, 0) / values.length

for (const student of students) {
  if (student.marks >= 80) {
    console.log(`${student.name}: ${student.marks} (${student.result()})`)
  }
}

console.log('Average marks:', average(students.map(student => student.marks)))
