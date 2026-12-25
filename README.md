# SeatZen
### Railway Ticket Booking System

SeatZen is a railway ticket booking application inspired by IRCTC. The goal is to make the train reservation process easier by allowing users to search for trains, check seat availability, and manage their bookings from one place.

I’m building this project to understand how real-world booking systems work, especially backend operations such as API development, database management, authentication, and booking workflows.

## Features

- **User authentication** — Register and log in securely.
- **Train search** — Find trains using source and destination stations.
- **Train details** — View train information, routes, and schedules.
- **Seat availability** — Check available seats before booking.
- **Ticket booking** — Submit passenger details and create a booking.
- **Payment Interface**-confirm payment then next steps.
- **Booking history** — View previously created bookings.
- **Ticket cancellation** — Cancel an existing booking.
- **PNR status** — Check booking details using a PNR number.

> Note: Keep this list aligned with the features that are actually implemented. Remove or mark planned features until they are available.

## Tech Stack

**Frontend**
- React
- JavaScript
- HTML5
- CSS3

**Backend**
- Node.js
- Express.js

**Database**
- PostgreSQL
- Prisma ORM

**Development Tools**
- Git and GitHub
- Postman
- Visual Studio Code

## Project Structure

```text
SeatZen/
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
├── backend/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── config/
│   ├── package.json
│   └── server.js
└── README.md
```

The folder structure may change as the project grows.

## Getting Started

Follow these steps to run the project locally.

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/SeatZen.git
cd SeatZen
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure environment variables

Create a `.env` file in the `backend` directory:

```env
PORT=8000
DATABASE_URL="postgresql://username:password@localhost:5432/seatzen"
```

Replace the example database credentials with your local PostgreSQL details. Do not commit your `.env` file.

### 4. Set up the database

Run the Prisma migrations and seed script:

```bash
npx prisma migrate dev
node prisma/seed.js
```

Run the seed command only if the seed script is configured and ready.

### 5. Start the backend

Use the development script configured in `backend/package.json`:

```bash
npm run dev
```

### 6. Install and start the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by the frontend development server.

## Booking Flow

1. A user registers or logs in.
2. The user selects the source and destination stations.
3. SeatZen displays matching trains.
4. The user selects a train and checks availability.
5. The user enters passenger details.
6. The system processes the booking and generates a booking reference or PNR.
7. The user can view the booking and, where supported, cancel it.

## Backend Concepts

Some of the important engineering problems this project is intended to explore are:

- REST API design
- Authentication and authorization
- Relational database modelling
- Prisma ORM and database migrations
- Input validation and error handling
- Booking and cancellation workflows
- Database transactions
- Preventing two users from booking the same seat
- Managing temporary seat holds and booking timeouts

## Future Improvements

- Payment gateway integration
- Live seat availability
- RAC and waiting-list handling
- Email or SMS booking notifications
- Admin dashboard for managing trains and schedules
- Booking and revenue analytics
- Deployment and production monitoring
----


**Developer:** Anjesh Verma  
**Project:** SeatZen — Railway Ticket Booking System
