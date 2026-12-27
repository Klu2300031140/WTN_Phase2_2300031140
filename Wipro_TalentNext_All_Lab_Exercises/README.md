# Wipro TalentNext – Full Stack Hands-on Lab Exercises

A source-code repository organized by the lab topics: Spring Boot backend, React JS, TypeScript, and Angular.

## Repository layout

```text
Wipro_TalentNext_All_Lab_Exercises/
├── Backend/
│   ├── student-management/
│   ├── advanced-jpa/
│   ├── openapi-documentation/
│   ├── microservices/
│   ├── api-gateway/
│   ├── resilience4j/
│   └── kafka/
├── React/
│   └── student-react-app/
├── TypeScript/
│   └── typescript-practice/
└── Angular/
    └── student-angular/
```

## Backend – IntelliJ IDEA

Open `Backend/student-management/pom.xml` as a Maven project. Use Java 21.

Create a MySQL database:

```sql
CREATE DATABASE studentdb;
```

Configure local database credentials with environment variables:

- `DB_URL` (default: `jdbc:mysql://localhost:3306/studentdb`)
- `DB_USERNAME` (default: `root`)
- `DB_PASSWORD` (your local MySQL password)

Run:

```bash
mvn spring-boot:run
```

The REST API base URL is `http://localhost:8080`.

## React

Open `React/student-react-app` in VS Code:

```bash
npm install
npm run dev
```

## TypeScript

Open `TypeScript/typescript-practice`:

```bash
npm install
npm run build
npm start
```

## Angular

Open `Angular/student-angular`:

```bash
npm install
npm start
```

## Notes

- Keep local passwords, API keys, and tokens out of Git.
- Import `Backend/postman/Student-Management.postman_collection.json` into Postman.
- SQL setup scripts are in `Backend/database/`.
- The repository contains source code and exercise examples; run each project using its own instructions.
