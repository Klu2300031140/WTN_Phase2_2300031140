package com.example.studentmanagement.model;

import jakarta.persistence.*;
import java.util.HashSet;
import java.util.Set;

@Entity
public class Course {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    private String courseName;

    @ManyToMany(mappedBy = "courses")
    private Set<CourseStudent> students = new HashSet<>();

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getCourseName() { return courseName; }
    public void setCourseName(String courseName) { this.courseName = courseName; }
    public Set<CourseStudent> getStudents() { return students; }
    public void setStudents(Set<CourseStudent> students) { this.students = students; }
}
