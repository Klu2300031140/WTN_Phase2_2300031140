package com.example.studentmanagement;

import com.example.studentmanagement.model.Student;
import com.example.studentmanagement.repository.StudentRepository;
import com.example.studentmanagement.service.StudentService;
import com.example.studentmanagement.exception.StudentNotFoundException;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class StudentServiceTest {
    @Mock StudentRepository repository;
    @InjectMocks StudentService service;

    @Test
    void getAllStudentsReturnsRecords() {
        when(repository.findAll()).thenReturn(List.of(
            new Student(1, "Rahul", "CSE", "rahul@example.com", 85),
            new Student(2, "Priya", "ECE", "priya@example.com", 91)
        ));
        assertEquals(2, service.getAllStudents().size());
        verify(repository).findAll();
    }

    @Test
    void getAllStudentsReturnsEmptyList() {
        when(repository.findAll()).thenReturn(List.of());
        assertTrue(service.getAllStudents().isEmpty());
    }

    @Test
    void getStudentByIdReturnsStudent() {
        Student expected = new Student(1, "Rahul", "CSE", "rahul@example.com", 85);
        when(repository.findById(1)).thenReturn(Optional.of(expected));
        assertEquals("Rahul", service.getStudentById(1).getStudentName());
    }

    @Test
    void getStudentByIdThrowsWhenMissing() {
        when(repository.findById(99)).thenReturn(Optional.empty());
        assertThrows(StudentNotFoundException.class, () -> service.getStudentById(99));
    }

    @Test
    void createStudentSavesRecord() {
        Student input = new Student(null, "Asha", "CSE", "asha@example.com", 88);
        when(repository.findByEmail(input.getEmail())).thenReturn(Optional.empty());
        when(repository.save(input)).thenReturn(new Student(3, "Asha", "CSE", "asha@example.com", 88));
        assertEquals(3, service.createStudent(input).getStudentId());
    }

    @Test
    void deleteStudentDeletesExistingRecord() {
        Student student = new Student(1, "Rahul", "CSE", "rahul@example.com", 85);
        when(repository.findById(1)).thenReturn(Optional.of(student));
        service.deleteStudent(1);
        verify(repository).delete(student);
    }
}
