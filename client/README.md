# TOON Parser & Visualizer

A full-stack application to parse and visualize TOON code, featuring a Pay-Per-Parse monetization model integrated with Easebuzz.

## Features

- **TOON Parser**: Convert TOON code to JSON AST and vice versa.
- **Visualizer**: See the structure of your TOON code.
- **Pay-Per-Parse**: Secure payment integration requiring payment for each parse action.
- **Authentication**: User registration and login.
- **Modern UI**: Sleek, dark-themed interface built with React and Tailwind CSS.

## Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS, Vite
- **Backend**: Node.js, Express, TypeScript, Prisma (SQLite)
- **Payment Gateway**: Easebuzz (Test Environment)

## Setup

1.  **Install Dependencies**:
    ```bash
    cd client && npm install
    cd ../server && npm install
    ```

2.  **Database Setup**:
    ```bash
    cd server
    npx prisma migrate dev --name init
    ```

3.  **Environment Variables**:
    - Create `.env` in `server/` with:
      ```env
      DATABASE_URL="file:./dev.db"
      JWT_SECRET="your_jwt_secret"
      EASEBUZZ_KEY="your_test_key"
      EASEBUZZ_SALT="your_test_salt"
      EASEBUZZ_ENV="test"
      ```

4.  **Run Application**:
    - **Server**: `cd server && npm run dev`
    - **Client**: `cd client && npm run dev`

## Usage

1.  Register a new account.
2.  Log in to access the dashboard.
3.  Click "Pay Now" to initiate a payment (Test mode).
4.  Once paid, use the parser to convert TOON <-> JSON.
5.  The system will require a new payment for the next parse action.
