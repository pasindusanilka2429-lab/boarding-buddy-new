# Boarding Buddy — Boarding Management System

A full-stack student accommodation and boarding management system built with Next.js, React, Prisma and PostgreSQL.

## Project Setup

### Requirements
- Node.js 20.9 or later
- PostgreSQL 19
- npm

### Installation

1. Clone the repository.
2. Open the project folder in VS Code.
3. Install dependencies:

```bash
npm install
```

4. Configure your local `.env` file with your PostgreSQL database URL and authentication settings.
5. Run database migrations:

```bash
npx prisma migrate dev
```

6. Start the development server:

```bash
npm run dev
```

7. Open `http://localhost:3000`.

## Main Features

- Student registration and authentication
- Student dashboard and boarding search
- Boarding management for owners
- Booking management
- Admin dashboard and user management
- Boarding verification
- Complaint management
- System analytics
- Reviews and recommendations
- Password reset functionality

## Technology Stack

- Next.js 15
- React 19
- PostgreSQL
- Prisma ORM
- JavaScript
- CSS Modules

## Important

- Never commit `.env` or private credentials.
- Each developer should configure their own local environment.
- Follow the assigned Git feature branch when developing new features.