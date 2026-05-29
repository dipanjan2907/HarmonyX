# 🎵 HarmonyX

HarmonyX is a modern, high-fidelity music streaming and album management platform built on the MERN stack (MongoDB, Express, React, Node.js). Featuring a premium dark-slate aesthetic with electric blue and blazing orange accents, it provides a seamless and responsive experience for both music listeners (Users) and creators (Artists).

---

## Key Features

- **Role-Based Authentication**: Separate signup/login pipelines for **Users** and **Artists** using JSON Web Tokens (JWT) stored in secure cookies.
- **Dynamic UI & Premium Theme**: Sleek dark slate glassmorphism design with responsive hover micro-interactions, avoiding green/pink shades for a professional modern vibe.
- **Track Upload Overlay**: Interactive overlay modal allowing Artists to upload audio tracks directly to the application.
- **Album Creation & Discovery**:
  - Both Users and Artists can create custom albums.
  - Add tracks dynamically to albums.
  - View dedicated album showcase pages.
- **Premium Integrated Audio Player**:
  - Play/Pause controls.
  - Progress slider with mouse-seeking functionality.
  - Volume control adjustments.
  - Track navigation (Previous / Next).
  - Repeat-track toggle.

---

## Technology Stack

### Frontend

- **Framework**: React (Vite-powered)
- **Styling**: Tailwind CSS (v4) with Custom CSS transitions and animations
- **Icons**: Lucide React
- **HTTP Client**: Axios

### Backend

- **Runtime**: Node.js
- **Framework**: Express
- **Database**: MongoDB (Mongoose ODM)
- **Authentication**: JSON Web Tokens (`jsonwebtoken`), `cookie-parser`, `bcrypt`
- **Storage Integration**: ImageKit.io SDK for secure audio file uploads
- **Middleware**: Multer (file parsing), CORS

---

## Project Structure

```text
HarmonyX/
├── Backend/
│   ├── src/
│   │   ├── controllers/   # Request handlers (auth, music)
│   │   ├── db/            # Database connection configuration
│   │   ├── middlewares/   # JWT verification and route protection
│   │   ├── models/        # Mongoose Schemas (User, Music, Album)
│   │   ├── routes/        # Express API endpoints
│   │   └── services/      # Storage services (ImageKit integration)
│   ├── server.js          # Backend server entry point
│   ├── .env.example       # Template for backend secrets
│   └── .gitignore         # Local backend ignore rules
├── Frontend/
│   ├── src/
│   │   ├── assets/        # Visual design assets
│   │   ├── context/       # Auth Context & Global state
│   │   ├── pages/         # Page components (Home, Register, Login, Musics)
│   │   ├── App.jsx        # Routing and layout structure
│   │   └── main.jsx       # Client entry point
│   ├── index.html         # HTML entry point
│   └── vite.config.js     # Vite configuration file
├── .gitignore             # Root-level gitignore (protects all subfolders)
└── README.md              # Main project documentation
```

---

## Security & Environment Safeguards

HarmonyX is built with a zero-leakage security policy:

- The `.gitignore` files at the root level and inside `/Backend` strictly prevent any `.env` files (containing database links, private keys, or credentials) and `node_modules` from being tracked or pushed to remote repositories.
- A template file [Backend/.env.example](file:///d:/Coding/Web%20Development/Projects/HarmonyX/Backend/.env.example) is provided to show the necessary keys without exposing real values.

---

## Installation & Setup

### Prerequisites

- Node.js (v16 or higher)
- MongoDB instance (Local server or MongoDB Atlas cluster)
- An ImageKit.io account (for media storage)

### Step 1: Clone the Repository

Open your terminal and check out the repository:

```bash
git clone <repository-url>
cd HarmonyX
```

### Step 2: Configure Backend Environment

1. Navigate to the `Backend` directory:
   ```bash
   cd Backend
   ```
2. Copy the template `.env.example` file to create your local `.env`:
   ```bash
   cp .env.example .env
   ```
3. Open the `.env` file and insert your configuration:
   ```env
   PORT=3000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_super_secret_signing_key
   IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
   ```

### Step 3: Install Dependencies

Install dependencies for both projects.

**For Backend:**

```bash
cd Backend
npm install
```

**For Frontend:**

```bash
cd ../Frontend
npm install
```

---

## Run the Application

To run the application locally, you will start the server and the frontend client simultaneously.

### 1. Start the Backend Server

From the `Backend` directory:

```bash
node server.js
```

The server will boot and connect to MongoDB, listening at `http://localhost:3000`.

### 2. Start the Frontend Client

From the `Frontend` directory:

```bash
npm run dev
```

The client will start up, usually listening at `http://localhost:5173`. Open this URL in your web browser.

---

## API Endpoints

### Authentication `/api/auth`

- `POST /register` - Register a new user/artist
- `POST /login` - Login to account (sets JWT cookie)
- `GET /me` - Retrieve current logged-in user profile (role-restricted check)

### Music / Album `/api/music`

- `GET /` - Retrieve all uploaded tracks
- `POST /upload` - Upload a new track (requires file & metadata)
- `POST /album` - Create a new album
- `GET /albums` - List all albums
- `GET /albums/:id` - Fetch tracks belonging to a specific album
