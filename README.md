# TOON Parser & Visualizer

A powerful web application for parsing and visualizing TOON code, featuring a bidirectional converter (TOON ↔ JSON) and a "Matrix-style" premium user interface.

## 🚀 Features

-   **Bidirectional Parsing**: Convert TOON code to JSON AST and vice versa.
-   **Visualizer**: Real-time visualization of parsed data with syntax highlighting.
-   **Premium UI**:
    -   "Matrix-style" animated login/register screens with interactive grid backgrounds.
    -   Glassmorphism and dark mode aesthetics for the dashboard.
-   **Pay-Per-Parse Model**: Integrated payment gateway (Easebuzz) where users pay to unlock parsing capabilities.
-   **Secure Authentication**: JWT-based authentication with secure password hashing.

## 🛠️ Tech Stack

### Frontend
-   **React** (Vite)
-   **TypeScript**
-   **Tailwind CSS** (Styling)
-   **React Router** (Navigation)

### Backend
-   **Node.js** & **Express**
-   **TypeScript**
-   **Prisma** (ORM)
-   **SQLite** (Database)
-   **Easebuzz** (Payment Gateway)

## 📦 Installation & Setup

### Prerequisites
-   Node.js (v14+)
-   npm or yarn

### 1. Clone the Repository
```bash
git clone https://github.com/Himanshu1281/Toon-Json-Converter.git
cd Toon-Json-Converter
```

### 2. Backend Setup
Navigate to the server directory and install dependencies:
```bash
cd server
npm install
```

Create a `.env` file in the `server` directory:
```env
PORT=5000
DATABASE_URL="file:./dev.db"
JWT_SECRET="your_super_secret_key"
EASEBUZZ_KEY="your_easebuzz_key"
EASEBUZZ_SALT="your_easebuzz_salt"
EASEBUZZ_ENV="test"
```

Initialize the database:
```bash
npx prisma migrate dev --name init
```

Start the server:
```bash
npm run dev
```

### 3. Frontend Setup
Navigate to the client directory and install dependencies:
```bash
cd ../client
npm install
```

Start the development server:
```bash
npm run dev
```

## 🖥️ Usage

1.  **Register/Login**: Create an account to access the dashboard.
2.  **Dashboard**: View the TOON Parser interface.
3.  **Payment**: Click "Parse" to trigger the payment modal if you haven't paid. Complete the test payment to unlock the feature.
4.  **Parse**: Enter TOON code or JSON to see the conversion results.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
