# Movie Ticket Booking — Backend

A REST API backend for a movie ticket booking system built with Spring Boot, Spring Security, JPA, and MySQL.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [How to Run](#how-to-run)
3. [Project Structure](#project-structure)
4. [Architecture — 3-Layer Pattern](#architecture--3-layer-pattern)
5. [Database Design](#database-design)
6. [Security — JWT Authentication](#security--jwt-authentication)
7. [All API Endpoints](#all-api-endpoints)
8. [Layer-by-Layer Code Explanation](#layer-by-layer-code-explanation)
9. [Key Features Explained](#key-features-explained)
10. [How Data Flows — Request Lifecycle](#how-data-flows--request-lifecycle)
11. [Common Interview / Exam Questions](#common-interview--exam-questions)

---

## Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| Java | 17 | Programming language |
| Spring Boot | 3.3.4 | Application framework — reduces boilerplate, auto-configures everything |
| Spring Web (MVC) | included | Handles HTTP requests, REST controllers |
| Spring Security | included | Authentication and authorization |
| Spring Data JPA | included | Talks to the database using Java objects instead of raw SQL |
| Hibernate | included | ORM (Object-Relational Mapping) — translates Java classes ↔ DB tables |
| MySQL | 8.x | Relational database (runs locally on port 3306) |
| JJWT | 0.12.3 | Library to create and verify JSON Web Tokens |
| Maven | 3.x | Build tool — manages dependencies, compiles, packages the app |

---

## How to Run

### Prerequisites
- Java 17 installed
- MySQL running locally on port 3306
- Maven installed (or use the included `./mvnw` wrapper)

### Step 1 — Set up MySQL
MySQL is installed and running. The database `movie_ticket_db` is created automatically when the app starts.

### Step 2 — Configure your password
Open `src/main/resources/application.properties` and change:
```properties
spring.datasource.username=root
spring.datasource.password=your_actual_mysql_password
```

### Step 3 — Run the app
```bash
mvn spring-boot:run
```
The server starts on **http://localhost:8080**

### What happens on startup
- Spring Boot reads `application.properties`
- Connects to MySQL and creates the database if it doesn't exist
- Hibernate reads all `@Entity` classes and auto-creates/updates the tables (`ddl-auto=update`)
- The app is ready to receive requests

---

## Project Structure

```
movie-ticket-backend/
├── pom.xml                          ← Maven config — lists all dependencies
└── src/main/
    ├── resources/
    │   └── application.properties   ← DB credentials, JWT secret, server port
    └── java/com/movieticket/backend/
        ├── MovieTicketApplication.java   ← Entry point (@SpringBootApplication)
        │
        ├── model/           ← JPA Entities (map to DB tables)
        │   ├── User.java
        │   ├── Movie.java
        │   ├── Theatre.java
        │   ├── Screen.java
        │   ├── Seat.java
        │   ├── Showtime.java
        │   ├── Booking.java
        │   └── BookingSeat.java
        │
        ├── repository/      ← Data access layer (JPA repositories)
        │   ├── UserRepository.java
        │   ├── MovieRepository.java
        │   ├── TheatreRepository.java
        │   ├── ScreenRepository.java
        │   ├── SeatRepository.java
        │   ├── ShowtimeRepository.java
        │   ├── BookingRepository.java
        │   └── BookingSeatRepository.java
        │
        ├── service/         ← Business logic layer
        │   ├── AuthService.java
        │   ├── MovieService.java
        │   ├── TheatreService.java
        │   ├── ScreenService.java
        │   ├── SeatService.java
        │   ├── ShowtimeService.java
        │   ├── BookingService.java
        │   └── AdminService.java
        │
        ├── controller/      ← HTTP request handlers (REST API)
        │   ├── AuthController.java
        │   ├── MovieController.java
        │   ├── ShowtimeController.java
        │   ├── BookingController.java
        │   ├── UserController.java
        │   └── AdminController.java
        │
        ├── dto/             ← Data Transfer Objects (request/response shapes)
        │   ├── LoginRequest.java
        │   ├── RegisterRequest.java
        │   ├── LoginResponse.java
        │   ├── BookingRequest.java
        │   ├── MovieRequest.java
        │   ├── ShowtimeRequest.java
        │   └── ScreenRequest.java
        │
        ├── security/        ← JWT logic
        │   ├── JwtUtil.java
        │   ├── JwtFilter.java
        │   └── UserDetailsServiceImpl.java
        │
        └── config/
            └── SecurityConfig.java  ← Which routes are public vs protected
```

---

## Architecture — 3-Layer Pattern

This backend follows a clean 3-layer architecture. Every feature goes through these three layers in order:

```
HTTP Request
     ↓
┌─────────────┐
│ Controller  │  Receives the request, calls the service, returns the response
└──────┬──────┘
       ↓
┌─────────────┐
│   Service   │  Contains all the business logic (the "brain")
└──────┬──────┘
       ↓
┌─────────────┐
│ Repository  │  Talks to the database (reads/writes data)
└──────┬──────┘
       ↓
    MySQL DB
```

**Why this pattern?**
- Each layer has one responsibility — easy to understand and maintain
- If the database changes, only the repository layer changes
- If business rules change, only the service layer changes
- Controllers stay thin — they just route requests

---

## Database Design

### Tables (auto-created by Hibernate)

#### `users`
| Column | Type | Notes |
|---|---|---|
| id | BIGINT (PK) | Auto-increment |
| name | VARCHAR | User's full name |
| email | VARCHAR (unique) | Used for login |
| phone | VARCHAR | Contact number |
| password | VARCHAR | BCrypt hashed — never stored as plain text |
| role | VARCHAR | `USER` or `ADMIN` |
| created_at | DATETIME | When the account was created |

#### `movies`
| Column | Type | Notes |
|---|---|---|
| id | BIGINT (PK) | Auto-increment |
| title | VARCHAR | Movie title |
| genre | VARCHAR | e.g. Action, Drama |
| director | VARCHAR | Director name |
| duration | INT | In minutes |
| rating | DOUBLE | e.g. 8.5 |
| certificate | VARCHAR | U, UA, A, etc. |
| language | VARCHAR | e.g. English, Hindi |
| release_date | DATE | Release date |
| poster_url | VARCHAR | URL to poster image |
| status | VARCHAR | `NOW_SHOWING` or `COMING_SOON` |
| synopsis | TEXT | Long description |
| cast | VARCHAR | Comma-separated actor names |

#### `theatres`
| Column | Type | Notes |
|---|---|---|
| id | BIGINT (PK) | Auto-increment |
| name | VARCHAR | Theatre name |
| location | VARCHAR | Address |
| distance | VARCHAR | e.g. "2.3 km" |
| amenities | VARCHAR | e.g. "Parking, Food Court" |

#### `screens`
| Column | Type | Notes |
|---|---|---|
| id | BIGINT (PK) | Auto-increment |
| name | VARCHAR | e.g. "Screen 1" |
| rows | INT | Number of seat rows |
| seats_per_row | INT | Seats in each row |
| type | VARCHAR | `STANDARD`, `PREMIUM`, `IMAX` |
| theatre_id | BIGINT (FK) | References `theatres.id` |

#### `seats`
| Column | Type | Notes |
|---|---|---|
| id | BIGINT (PK) | Auto-increment |
| row | VARCHAR | e.g. "A", "B", ..., "J" |
| seat_number | INT | 1, 2, 3... |
| is_premium | BOOLEAN | Last 2 rows of a screen = premium |
| screen_id | BIGINT (FK) | References `screens.id` |

#### `showtimes`
| Column | Type | Notes |
|---|---|---|
| id | BIGINT (PK) | Auto-increment |
| date | DATE | Show date |
| time | TIME | Show time |
| format | VARCHAR | `2D`, `3D`, `IMAX`, `4DX` |
| ticket_price | DOUBLE | Standard seat price |
| premium_price | DOUBLE | Premium seat price |
| movie_id | BIGINT (FK) | References `movies.id` |
| screen_id | BIGINT (FK) | References `screens.id` |

#### `bookings`
| Column | Type | Notes |
|---|---|---|
| id | BIGINT (PK) | Auto-increment |
| booking_reference | VARCHAR | Short unique code e.g. "A3F8C2D1" |
| total_amount | DOUBLE | Total price paid |
| payment_method | VARCHAR | UPI, CARD, NET_BANKING, WALLET |
| status | VARCHAR | `CONFIRMED` or `CANCELLED` |
| booking_date | DATETIME | When the booking was made |
| user_id | BIGINT (FK) | References `users.id` |
| showtime_id | BIGINT (FK) | References `showtimes.id` |

#### `booking_seats`
| Column | Type | Notes |
|---|---|---|
| id | BIGINT (PK) | Auto-increment |
| price | DOUBLE | Price paid for this specific seat |
| booking_id | BIGINT (FK) | References `bookings.id` |
| seat_id | BIGINT (FK) | References `seats.id` |

### Entity Relationships (ER Diagram in text)

```
User ──────────────< Booking >──────────── Showtime
                                               │
                         Booking >──── BookingSeat >──── Seat
                                                           │
Movie ──────────────< Showtime                          Screen
                         │                                │
                      Screen >──────────────────────── Theatre
```

- One `User` can have many `Bookings`
- One `Showtime` can have many `Bookings`
- One `Booking` has many `BookingSeats` (one per seat selected)
- One `Seat` can appear in many `BookingSeats` (for different showtimes/bookings)
- One `Screen` has many `Seats`
- One `Theatre` has many `Screens`
- One `Movie` has many `Showtimes`

---

## Security — JWT Authentication

### What is JWT?
JWT (JSON Web Token) is a way to verify identity without storing sessions on the server.

**Structure:** `header.payload.signature`
- **Header**: algorithm used (HS256)
- **Payload**: user data stored inside (email, role)
- **Signature**: cryptographic proof it hasn't been tampered with

### Authentication Flow

```
1. User sends POST /api/auth/login { email, password }
         ↓
2. Server checks email exists in DB
         ↓
3. Server compares password with BCrypt hash in DB
         ↓
4. If match → generate JWT token containing { email, role }
         ↓
5. Return token to client
         ↓
6. Client sends token in every future request:
   Header: Authorization: Bearer <token>
         ↓
7. JwtFilter intercepts the request, validates the token
         ↓
8. If valid → extract email → load user from DB → set SecurityContext
         ↓
9. Spring Security allows/denies based on role
```

### Files Involved

**`JwtUtil.java`**
- `generateToken(email, role)` — creates a JWT signed with a secret key, expires in 24 hours
- `extractEmail(token)` — reads the email from inside the token
- `extractRole(token)` — reads the role from inside the token
- `isTokenValid(token)` — returns true/false (checks signature + expiry)

**`JwtFilter.java`**
- Runs on every HTTP request (extends `OncePerRequestFilter`)
- Reads the `Authorization` header
- If it starts with `Bearer `, extracts the token
- Validates it and sets the authentication in `SecurityContextHolder`

**`UserDetailsServiceImpl.java`**
- Called by Spring Security to load a user from the database by email
- Returns a `UserDetails` object Spring Security can work with

**`SecurityConfig.java`**
- Defines which endpoints are public and which require authentication
- Disables sessions (stateless — no cookies, no server-side session)
- Disables CSRF (not needed for stateless REST APIs)
- Configures CORS to allow the React frontend (`http://localhost:5173`)

### Password Security
Passwords are **never stored as plain text**. They are hashed using **BCrypt**:
- BCrypt is a one-way hash — you can't reverse it to get the original password
- On login, `passwordEncoder.matches(rawPassword, hashedPassword)` is used to compare
- Every BCrypt hash is unique even for the same password (uses a random salt)

### Route Protection Rules
```
PUBLIC (no token needed):
  POST /api/auth/register
  POST /api/auth/login
  GET  /api/movies/**
  GET  /api/theatres/**
  GET  /api/showtimes/**

USER (valid JWT required):
  POST /api/bookings
  GET  /api/bookings/{id}
  GET  /api/user/bookings

ADMIN only (JWT with role=ADMIN required):
  ALL  /api/admin/**
```

---

## All API Endpoints

Base URL: `http://localhost:8080`

---

### Auth Endpoints

#### `POST /api/auth/register`
Register a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "password": "secret123"
}
```

**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "USER"
}
```

**Error (400):** `{ "error": "Email already registered" }`

---

#### `POST /api/auth/login`
Login with existing credentials.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "secret123"
}
```

**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "name": "John Doe",
  "email": "john@example.com",
  "role": "USER"
}
```

**Error (400):** `{ "error": "Invalid email or password" }`

---

### Movie Endpoints (Public)

#### `GET /api/movies`
Get all movies. Supports optional filters.

**Query Parameters:**
- `status` — `NOW_SHOWING` or `COMING_SOON`
- `genre` — e.g. `Action`, `Drama`

**Examples:**
```
GET /api/movies
GET /api/movies?status=NOW_SHOWING
GET /api/movies?genre=Action
```

**Response (200 OK):** Array of movie objects
```json
[
  {
    "id": 1,
    "title": "Inception",
    "genre": "Sci-Fi",
    "director": "Christopher Nolan",
    "duration": 148,
    "rating": 8.8,
    "certificate": "UA",
    "language": "English",
    "releaseDate": "2010-07-16",
    "posterUrl": "https://...",
    "status": "NOW_SHOWING",
    "synopsis": "A thief who steals...",
    "cast": "Leonardo DiCaprio, Joseph Gordon-Levitt"
  }
]
```

---

#### `GET /api/movies/{id}`
Get details of a single movie.

**Response (200 OK):** Single movie object (same structure as above)
**Error (404):** Not found

---

#### `GET /api/movies/{id}/showtimes`
Get all showtimes for a movie. Filter by date.

**Query Parameters:**
- `date` — format `YYYY-MM-DD` (optional; returns all if omitted)

**Example:** `GET /api/movies/1/showtimes?date=2026-04-20`

**Response (200 OK):**
```json
[
  {
    "id": 5,
    "date": "2026-04-20",
    "time": "14:30:00",
    "format": "IMAX",
    "ticketPrice": 250.0,
    "premiumPrice": 400.0,
    "movie": { "id": 1, "title": "Inception", ... },
    "screen": { "id": 2, "name": "Screen 1", ... }
  }
]
```

---

### Showtime Endpoints (Public)

#### `GET /api/showtimes/{id}/seats`
Get the full seat layout for a showtime, with availability per seat.

**Response (200 OK):**
```json
{
  "showtime": { "id": 5, "date": "2026-04-20", "time": "14:30:00", ... },
  "ticketPrice": 250.0,
  "premiumPrice": 400.0,
  "layout": [
    {
      "row": "A",
      "seats": [
        { "id": 1, "seatNumber": 1, "isPremium": false, "isBooked": false },
        { "id": 2, "seatNumber": 2, "isPremium": false, "isBooked": true },
        ...
      ]
    },
    {
      "row": "B",
      "seats": [ ... ]
    }
  ]
}
```

`isBooked: true` means that seat is already taken for this showtime.

---

### Booking Endpoints (Requires Login)

All booking endpoints require the header:
```
Authorization: Bearer <your_jwt_token>
```

#### `POST /api/bookings`
Create a new booking.

**Request Body:**
```json
{
  "showtimeId": 5,
  "seatIds": [1, 3, 5],
  "paymentMethod": "UPI"
}
```

**What happens internally:**
1. Verifies the user is authenticated (JWT)
2. Fetches the showtime
3. Checks if any requested seat is already booked (throws error if so)
4. Creates a `Booking` record
5. Creates `BookingSeat` records for each seat
6. Calculates total (premium seats use `premiumPrice`, others use `ticketPrice`)
7. Returns the full booking with a unique `bookingReference` code

**Response (200 OK):**
```json
{
  "id": 12,
  "bookingReference": "A3F8C2D1",
  "totalAmount": 750.0,
  "paymentMethod": "UPI",
  "status": "CONFIRMED",
  "bookingDate": "2026-04-20T15:30:00",
  "showtime": { ... },
  "bookedSeats": [
    { "id": 1, "price": 250.0, "seat": { "id": 1, "row": "A", "seatNumber": 1 } },
    ...
  ]
}
```

**Error (400):** `{ "error": "Seat 3 is already taken" }`

---

#### `GET /api/bookings/{id}`
Get a specific booking by ID (used for the ticket/confirmation page).

**Response (200 OK):** Full booking object (same structure as above)
**Error (404):** Not found

---

#### `GET /api/user/bookings`
Get all bookings made by the currently logged-in user.

**Response (200 OK):** Array of booking objects

---

### Admin Endpoints (Requires Admin Role)

All admin endpoints require:
```
Authorization: Bearer <admin_jwt_token>
```
The user's `role` must be `ADMIN` (set directly in the DB).

---

#### `GET /api/admin/stats`
Dashboard statistics.

**Response (200 OK):**
```json
{
  "totalRevenue": 125000.0,
  "ticketsSold": 480,
  "activeMovies": 8,
  "activeTheatres": 3
}
```

---

#### `GET /api/admin/bookings`
Most recent 10 bookings (for admin dashboard preview).

---

#### `GET /api/admin/movies`
Get all movies (no filter).

#### `POST /api/admin/movies`
Create a new movie.

**Request Body:**
```json
{
  "title": "Dune Part Two",
  "genre": "Sci-Fi",
  "director": "Denis Villeneuve",
  "duration": 166,
  "rating": 8.5,
  "certificate": "UA",
  "language": "English",
  "releaseDate": "2024-03-01",
  "posterUrl": "https://...",
  "status": "NOW_SHOWING",
  "synopsis": "Paul Atreides...",
  "cast": "Timothée Chalamet, Zendaya"
}
```

#### `PUT /api/admin/movies/{id}`
Update an existing movie. Request body same as POST.

#### `DELETE /api/admin/movies/{id}`
Delete a movie. Returns `204 No Content`.

---

#### `GET /api/admin/theatres`
Get all theatres.

#### `POST /api/admin/theatres`
Create a theatre.

**Request Body:**
```json
{
  "name": "PVR Cinemas",
  "location": "Phoenix Mall, Bangalore",
  "distance": "3.2 km",
  "amenities": "Parking, Food Court, Dolby Atmos"
}
```

#### `PUT /api/admin/theatres/{id}` — Update theatre
#### `DELETE /api/admin/theatres/{id}` — Delete theatre

---

#### `GET /api/admin/screens`
Get all screens (with their theatre info).

#### `POST /api/admin/screens`
Create a screen. **Seats are auto-generated.**

**Request Body:**
```json
{
  "name": "Screen 1",
  "theatreId": 1,
  "rows": 10,
  "seatsPerRow": 12,
  "type": "STANDARD"
}
```

This creates the screen and automatically generates 10 × 12 = **120 seat records**. The last 2 rows (I, J) are marked as premium.

#### `DELETE /api/admin/screens/{id}` — Delete screen and all its seats

---

#### `GET /api/admin/showtimes`
Get all showtimes.

#### `POST /api/admin/showtimes`
Schedule a new showtime.

**Request Body:**
```json
{
  "movieId": 1,
  "screenId": 2,
  "date": "2026-04-25",
  "time": "18:00:00",
  "format": "IMAX",
  "ticketPrice": 250.0,
  "premiumPrice": 400.0
}
```

#### `PUT /api/admin/showtimes/{id}` — Update showtime
#### `DELETE /api/admin/showtimes/{id}` — Delete showtime

---

#### `GET /api/admin/transactions`
Get all bookings as transactions. Filter by status.

**Query Parameters:**
- `status` — `CONFIRMED`, `CANCELLED`, or omit for all

**Example:** `GET /api/admin/transactions?status=CONFIRMED`

---

## Layer-by-Layer Code Explanation

### Models (`model/`)
- Plain Java classes annotated with `@Entity` — Hibernate maps them to DB tables
- `@Id` + `@GeneratedValue(strategy = GenerationType.IDENTITY)` — auto-increment primary key
- `@ManyToOne` / `@OneToMany` — define relationships (foreign keys in DB)
- `@JsonIgnore` — prevents infinite JSON loops when serializing objects that reference each other
- `@Column(unique = true)` — adds a UNIQUE constraint on the DB column

### Repositories (`repository/`)
- Interfaces that extend `JpaRepository<Entity, IdType>`
- Spring Data JPA **auto-implements** them — you don't write any SQL
- Method names like `findByEmail(String email)` are automatically converted to SQL `WHERE email = ?`
- `@Query` annotation is used for custom JPQL queries (e.g. finding booked seat IDs)
- All CRUD operations (save, findById, findAll, delete) come for free from `JpaRepository`

### Services (`service/`)
- Annotated with `@Service` — Spring manages them as beans
- `@Autowired` — Spring injects the repository dependency automatically
- `@Transactional` (on `BookingService.createBooking`) — wraps the whole booking creation in a DB transaction; if anything fails mid-way, the entire operation is rolled back
- Business logic lives here:
  - Checking if email exists before registering
  - Checking seat availability before booking
  - Calculating total price
  - Generating seats when a screen is created

### Controllers (`controller/`)
- Annotated with `@RestController` — every method returns JSON automatically
- `@RequestMapping("/api/...")` — sets the base URL prefix
- `@GetMapping`, `@PostMapping`, `@PutMapping`, `@DeleteMapping` — map HTTP methods to Java methods
- `@RequestBody` — deserializes incoming JSON into a Java object
- `@PathVariable` — extracts `{id}` from the URL
- `@RequestParam` — extracts `?status=CONFIRMED` from the query string
- `@AuthenticationPrincipal UserDetails` — injects the currently logged-in user (Spring Security resolves this from the JWT)
- Returns `ResponseEntity<?>` to control HTTP status codes (200, 400, 404, 204)

### DTOs (`dto/`)
- DTO = Data Transfer Object
- Used to define the exact shape of request and response JSON
- Separates the API contract from the internal database model
- Example: `LoginRequest` has only `email` and `password` — we don't expose the full `User` entity

---

## Key Features Explained

### 1. Seat Auto-Generation
When an admin creates a screen (e.g. 10 rows × 12 seats), the `ScreenService.generateSeats()` method automatically creates 120 individual `Seat` records in the database. Row labels (A, B, C...) are assigned. The last 2 rows are flagged as `isPremium = true`.

**Why?** Instead of creating seats manually one by one, the admin just specifies dimensions and all seats appear automatically.

### 2. Real-Time Seat Availability
When the frontend requests `GET /api/showtimes/{id}/seats`, the backend:
1. Loads all seats for that showtime's screen (physical seats)
2. Queries `BookingSeat` to find which seat IDs are already in a confirmed booking for this showtime
3. Marks each seat with `isBooked: true` or `false`
4. Returns the full layout grouped by row

**The key query** (in `SeatRepository`):
```java
@Query("SELECT bs.seat.id FROM BookingSeat bs 
        WHERE bs.booking.showtime.id = :showtimeId 
        AND bs.booking.status = 'CONFIRMED'")
List<Long> findBookedSeatIdsByShowtimeId(Long showtimeId);
```

### 3. Booking with Seat Conflict Check
Before creating a booking, `BookingService` checks if any requested seat is already booked for that showtime. If any seat is taken, it throws an error and the entire booking is cancelled (`@Transactional` rolls back).

### 4. Dynamic Pricing
Each `Showtime` has two prices: `ticketPrice` (standard) and `premiumPrice`. When calculating the booking total, the service checks `seat.getIsPremium()` for each seat and applies the correct price.

### 5. Booking Reference
Each booking gets a random 8-character uppercase reference code (e.g. `A3F8C2D1`) generated using `UUID.randomUUID()`. This is the code shown on the ticket that users can use to identify their booking.

### 6. Role-Based Access Control (RBAC)
- Users are assigned either `USER` or `ADMIN` role in the database
- The JWT token carries the role in its payload
- `SecurityConfig` enforces rules: `/api/admin/**` requires `ROLE_ADMIN`
- Spring Security checks the role before the request reaches the controller

### 7. CORS Configuration
Cross-Origin Resource Sharing is configured to allow requests from `http://localhost:5173` (the React/Vite dev server). Without this, the browser would block all API calls from the frontend.

### 8. Stateless Architecture
No sessions are stored on the server. Each request is independent — the JWT carries all the identity information needed. This makes the backend easy to scale.

---

## How Data Flows — Request Lifecycle

### Example: User books a ticket

```
1. Browser sends:
   POST http://localhost:8080/api/bookings
   Header: Authorization: Bearer eyJhbGci...
   Body: { "showtimeId": 5, "seatIds": [10, 11], "paymentMethod": "UPI" }

2. JwtFilter runs (before the controller):
   - Reads the Authorization header
   - Validates the JWT signature and expiry
   - Extracts email from token payload
   - Loads the User from DB by email
   - Sets the authentication in Spring's SecurityContext

3. SecurityConfig checks:
   - Is /api/bookings protected? YES
   - Is the user authenticated? YES → proceed

4. BookingController.createBooking() is called:
   - Gets the logged-in user's email from @AuthenticationPrincipal
   - Passes the request body and email to BookingService

5. BookingService.createBooking() runs:
   - Loads User from DB by email
   - Loads Showtime from DB by showtimeId
   - Queries BookingSeat to find already-booked seat IDs for this showtime
   - Checks: are seats [10, 11] in that list? → No → safe to proceed
   - Creates a Booking entity, sets user, showtime, paymentMethod
   - For each seatId:
     - Loads Seat from DB
     - Checks isPremium → picks correct price
     - Creates BookingSeat linking booking + seat + price
   - Saves Booking (cascades to save all BookingSeats)

6. Controller returns ResponseEntity.ok(booking)

7. Spring converts the Booking object to JSON
   (@JsonIgnore prevents circular references)

8. Browser receives:
   HTTP 200 OK
   { "id": 12, "bookingReference": "A3F8C2D1", "totalAmount": 500.0, ... }
```

---

## Common Interview / Exam Questions

**Q: What is Spring Boot?**
Spring Boot is a framework built on top of Spring that provides auto-configuration, an embedded server (Tomcat), and starter dependencies — so you can build a production-ready app with minimal setup.

**Q: What is REST API?**
REST (Representational State Transfer) is an architectural style for web services. It uses standard HTTP methods (GET, POST, PUT, DELETE) and returns data in JSON format. Each endpoint represents a resource (e.g. `/api/movies` = movies resource).

**Q: What is JPA / Hibernate?**
JPA (Java Persistence API) is a specification for ORM (Object-Relational Mapping). Hibernate is the implementation. Instead of writing SQL queries, you write Java classes (`@Entity`) and Hibernate automatically generates the SQL and manages the DB interaction.

**Q: What is JWT and why use it?**
JWT (JSON Web Token) is a compact, self-contained token for transmitting identity between client and server. We use it because the backend is stateless — the server doesn't store sessions. The client sends the token with every request and the server validates it using the secret key.

**Q: What is BCrypt?**
BCrypt is a password hashing algorithm. It is one-way (you can't reverse a hash to get the password). It also uses a random salt for each password, so even if two users have the same password, their hashes will be different. This protects users if the database is ever compromised.

**Q: What is `@Transactional`?**
It wraps a method in a database transaction. If any exception occurs during the method, all DB changes made so far are rolled back (undone). Used in `createBooking` to ensure either the entire booking succeeds or nothing is saved.

**Q: What is CORS and why is it needed?**
CORS (Cross-Origin Resource Sharing) is a browser security feature that blocks web pages from making requests to a different domain than the one that served the page. Our React app (port 5173) calls our API (port 8080) — different ports = different origin. We configure Spring to allow this explicitly.

**Q: What is the difference between `@RestController` and `@Controller`?**
`@Controller` returns a view (HTML page). `@RestController` = `@Controller` + `@ResponseBody`, meaning it returns data (JSON/XML) directly instead of a view.

**Q: What is `@Autowired`?**
It tells Spring to automatically inject a dependency (another bean/component) into the class. Spring finds the correct implementation and sets it — you don't create objects with `new`.

**Q: What is a DTO?**
Data Transfer Object — a simple class used to carry data between layers. It defines what fields the API accepts in the request body or returns in the response, separate from the actual database entity.

**Q: How does seat availability work?**
Each physical seat in a screen has a record in the `seats` table. When a booking is made, `booking_seats` records are created linking the booking to specific seats. To check availability for a showtime, we query `booking_seats` to find all seat IDs that have a confirmed booking for that showtime — those are "taken". All others are "available".

**Q: What is `ddl-auto=update`?**
A Hibernate setting that automatically creates or alters database tables to match the `@Entity` class definitions when the app starts. Safe for development. In production you'd use `validate` or manage migrations manually.

**Q: What HTTP status codes does this API use?**
- `200 OK` — successful request with response body
- `204 No Content` — successful DELETE (no body)
- `400 Bad Request` — client error (e.g. seat already taken, email exists)
- `404 Not Found` — resource doesn't exist
- `403 Forbidden` — authenticated but not authorized (wrong role)
- `401 Unauthorized` — missing or invalid JWT token
