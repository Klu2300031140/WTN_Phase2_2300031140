package com.example.studentmanagement.exception;

public class DuplicateStudentException extends RuntimeException {
    public DuplicateStudentException(String email) {
        super("A student already exists with email: " + email);
    }
}
