import { Component, OnInit, inject } from '@angular/core'
import { CommonModule, UpperCasePipe } from '@angular/common'
import { FormsModule } from '@angular/forms'
import { StudentService } from './student.service'
import { Student } from './student.model'

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, UpperCasePipe],
  template: `
    <h2>Student List</h2>
    <input [(ngModel)]="search" placeholder="Search name" #searchBox>
    <button (click)="load()">Refresh</button>
    <p *ngIf="loading">Loading students...</p>
    <p *ngIf="error">{{ error }}</p>
    <article class="student" *ngFor="let student of filteredStudents">
      <h3>{{ student.studentName | uppercase }}</h3>
      <p>{{ student.department }} · {{ student.email }}</p>
      <p>Marks: {{ student.marks }}</p>
      <button (click)="remove(student.studentId!)">Delete</button>
    </article>
  `
})
export class StudentListComponent implements OnInit {
  private service = inject(StudentService)
  students: Student[] = []
  search = ''
  loading = false
  error = ''

  get filteredStudents() {
    return this.students.filter(s => s.studentName.toLowerCase().includes(this.search.toLowerCase()))
  }
  ngOnInit() { this.load() }
  load() {
    this.loading = true
    this.service.getAll().subscribe({
      next: data => { this.students = data; this.loading = false; this.error = '' },
      error: () => { this.error = 'Could not load students. Check that Spring Boot is running.'; this.loading = false }
    })
  }
  remove(id: number) {
    this.service.delete(id).subscribe({ next: () => this.load(), error: () => this.error = 'Delete failed.' })
  }
}
