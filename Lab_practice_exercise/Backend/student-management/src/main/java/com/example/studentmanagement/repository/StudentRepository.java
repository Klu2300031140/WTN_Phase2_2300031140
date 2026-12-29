package com.example.studentmanagement.repository;

import com.example.studentmanagement.model.Student;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, Integer> {
    List<Student> findByDepartment(String department);
    List<Student> findByStudentName(String studentName);
    List<Student> findByMarksGreaterThan(double marks);
    Optional<Student> findByEmail(String email);

    @Query("select s from Student s where s.marks >= :minimum order by s.marks desc")
    List<Student> findHighScoringStudents(@Param("minimum") double minimum);

    Page<Student> findAll(Pageable pageable);
}
