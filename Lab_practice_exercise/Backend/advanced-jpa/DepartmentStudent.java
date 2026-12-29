package com.example.studentmanagement.model;

import jakarta.persistence.*;

@Entity
public class DepartmentStudent {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    private String studentName;

    @ManyToOne
    @JoinColumn(name = "department_id")
    private Department department;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }
    public Department getDepartment() { return department; }
    public void setDepartment(Department department) { this.department = department; }
}
