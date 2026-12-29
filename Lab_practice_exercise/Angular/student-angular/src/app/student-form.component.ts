import { Component, inject } from '@angular/core'
import { FormsModule } from '@angular/forms'
import { StudentService } from './student.service'
import { Student } from './student.model'
import { Router } from '@angular/router'

@Component({
  standalone: true,
  imports: [FormsModule],
  template: `
    <h2>Register Student</h2>
    <form #form="ngForm" (ngSubmit)="submit()">
      <input name="studentName" [(ngModel)]="student.studentName" required placeholder="Student name">
      <input name="department" [(ngModel)]="student.department" required placeholder="Department">
      <input name="email" [(ngModel)]="student.email" required email placeholder="Email">
      <input name="marks" [(ngModel)]="student.marks" required type="number" min="0" max="100" placeholder="Marks">
      <button [disabled]="form.invalid">Save</button>
    </form>
    <p>{{ message }}</p>
  `
})
export class StudentFormComponent {
  private service = inject(StudentService)
  private router = inject(Router)
  student: Student = { studentName: '', department: '', email: '', marks: 0 }
  message = ''
  submit() {
    this.service.create(this.student).subscribe({
      next: () => { this.message = 'Student saved'; this.router.navigate(['/students']) },
      error: () => this.message = 'Unable to save student. Check backend and validation.'
    })
  }
}
