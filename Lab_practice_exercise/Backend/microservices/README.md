# Microservices exercise

Create three separate Spring Boot Maven applications in IntelliJ:
- Student Service – port 8081
- Course Service – port 8082
- Marks Service – port 8083

Add Spring Web, Spring Data JPA, MySQL Driver, and Eureka Discovery Client dependencies to each project. Use the corresponding `application.properties` example in this folder. Implement each service's own entity, repository, service, and controller. Each service owns its database/schema.
