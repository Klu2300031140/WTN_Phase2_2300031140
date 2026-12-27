package com.example.client;

import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import org.springframework.stereotype.Component;

@Component
public class CourseClient {
    @CircuitBreaker(name = "courseService", fallbackMethod = "courseFallback")
    public String getCourses() {
        // Replace with a real HTTP client call to Course Service.
        return "Course service response";
    }

    public String courseFallback(Throwable exception) {
        return "Course service is temporarily unavailable.";
    }
}
