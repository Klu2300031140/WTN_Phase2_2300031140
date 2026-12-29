import { Routes } from '@angular/router'
import { HomeComponent } from './home.component'
import { StudentListComponent } from './student-list.component'
import { StudentFormComponent } from './student-form.component'

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'students', component: StudentListComponent },
  { path: 'register', component: StudentFormComponent },
  { path: '**', redirectTo: '' }
]
