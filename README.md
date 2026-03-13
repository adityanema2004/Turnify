# Turnify – Queue Management System

Turnify is a full-stack queue management platform that helps businesses manage customer queues digitally.
It allows customers to join queues remotely while enabling businesses to track, manage, and serve customers efficiently.

---

## Tech Stack

**Frontend**

* React
* Vite
* Tailwind CSS
* Axios

**Backend**

* Java
* Spring Boot
* Spring Security
* REST APIs

**Database**

* PostgreSQL

---

## Features

* Customer queue booking
* Real-time queue tracking
* Business dashboard
* Staff management
* Secure authentication with Spring Security
* RESTful API architecture

---

## Project Structure

```
turnify
│
├── frontend      # React application (UI)
│
├── backend       # Spring Boot REST API
│
├── README.md
└── .gitignore
```

---

## How to Run the Project

### 1. Run Backend

```
cd backend
mvn spring-boot:run
```

Backend will start on:

```
http://localhost:8080
```

---

### 2. Run Frontend

```
cd frontend
npm install
npm run dev
```

Frontend will start on:

```
http://localhost:5173
```

---

## API Communication

Frontend communicates with backend using REST APIs.

Example:

```
GET /api/queues
POST /api/queues
GET /api/businesses
```

---

## Screenshots

(Add application screenshots here)

---

## Author

**Aditya Nema**

---

## Future Improvements

* Real-time queue updates using WebSockets
* Mobile application
* Analytics dashboard
* Notification system
