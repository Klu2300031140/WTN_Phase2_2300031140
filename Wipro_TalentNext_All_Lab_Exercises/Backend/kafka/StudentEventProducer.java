package com.example.events;

import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
public class StudentEventProducer {
    private final KafkaTemplate<String, StudentRegisteredEvent> kafkaTemplate;

    public StudentEventProducer(KafkaTemplate<String, StudentRegisteredEvent> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public void publish(StudentRegisteredEvent event) {
        kafkaTemplate.send("student-events", String.valueOf(event.studentId()), event);
    }
}
