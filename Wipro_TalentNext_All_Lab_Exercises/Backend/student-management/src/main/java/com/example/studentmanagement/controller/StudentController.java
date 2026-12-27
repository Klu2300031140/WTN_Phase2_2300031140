package com.example.studentmanagement.controller;

import com.example.studentmanagement.model.Student;
import com.example.studentmanagement.service.StudentService;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import org.springframework.data.domain.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/students")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:4200"})
public class StudentController {
    private final StudentService service;

    public StudentController(StudentService service) { this.service = service; }

    @GetMapping
    @Operation(summary = "Get all students")
    public List<Student> getAll() { return service.getAllStudents(); }

    @GetMapping("/page")
    @Operation(summary = "Get students with pagination and sorting")
    public Page<Student> getPage(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size,
            @RequestParam(defaultValue = "studentName") String sortBy) {
        return service.getStudents(PageRequest.of(page, size, Sort.by(sortBy).ascending()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get student by ID")
    public Student getById(@PathVariable int id) { return service.getStudentById(id); }

    @PostMapping
    @Operation(summary = "Create a student")
    public ResponseEntity<Student> create(@Valid @RequestBody Student student) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createStudent(student));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a student")
    public Student update(@PathVariable int id, @Valid @RequestBody Student student) {
        return service.updateStudent(id, student);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a student")
    public ResponseEntity<Void> delete(@PathVariable int id) {
        service.deleteStudent(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/search/department/{department}")
    public List<Student> byDepartment(@PathVariable String department) {
        return service.findByDepartment(department);
    }

    @GetMapping("/search/name/{name}")
    public List<Student> byName(@PathVariable String name) { return service.findByName(name); }

    @GetMapping("/search/marks/{marks}")
    public List<Student> aboveMarks(@PathVariable double marks) { return service.findAboveMarks(marks); }

    @GetMapping("/search/high-scorers/{minimum}")
    public List<Student> highScorers(@PathVariable double minimum) {
        return service.findHighScoring(minimum);
    }
}
