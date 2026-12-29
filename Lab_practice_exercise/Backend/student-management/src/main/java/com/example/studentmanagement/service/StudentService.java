package com.example.studentmanagement.service;

import com.example.studentmanagement.exception.*;
import com.example.studentmanagement.model.Student;
import com.example.studentmanagement.repository.StudentRepository;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class StudentService {
    private final StudentRepository repository;

    public StudentService(StudentRepository repository) {
        this.repository = repository;
    }

    public List<Student> getAllStudents() { return repository.findAll(); }

    public Page<Student> getStudents(Pageable pageable) { return repository.findAll(pageable); }

    public Student getStudentById(int id) {
        return repository.findById(id).orElseThrow(() -> new StudentNotFoundException(id));
    }

    public Student createStudent(Student student) {
        if (student.getMarks() < 0 || student.getMarks() > 100) {
            throw new InvalidMarksException(student.getMarks());
        }
        if (repository.findByEmail(student.getEmail()).isPresent()) {
            throw new DuplicateStudentException(student.getEmail());
        }
        return repository.save(student);
    }

    public Student updateStudent(int id, Student input) {
        Student current = getStudentById(id);
        current.setStudentName(input.getStudentName());
        current.setDepartment(input.getDepartment());
        current.setEmail(input.getEmail());
        current.setMarks(input.getMarks());
        return repository.save(current);
    }

    public void deleteStudent(int id) {
        Student current = getStudentById(id);
        repository.delete(current);
    }

    public List<Student> findByDepartment(String department) {
        return repository.findByDepartment(department);
    }

    public List<Student> findByName(String name) {
        return repository.findByStudentName(name);
    }

    public List<Student> findAboveMarks(double marks) {
        return repository.findByMarksGreaterThan(marks);
    }

    public List<Student> findHighScoring(double minimum) {
        return repository.findHighScoringStudents(minimum);
    }
}
