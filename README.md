# Pediatric Hospital Mobile App Prototype & HIS Dashboard

A high-fidelity, interactive prototype designed for a modern pediatric hospital. This project features a unified React frontend serving as both a patient-facing mobile application and a hospital staff dashboard (HIS), powered by a Node.js/Express backend simulating real-time queues and medical data.

## Features

### 🏥 Patient Mobile App
* **Examination Booking:** Streamlined multi-step process for booking examinations, featuring quick shortcuts for popular pediatric packages (e.g., General Checkup, Specialized Care, etc.).
* **Vaccination Booking:** Integrated workflow that simultaneously handles vaccine selection and age/history eligibility checks. Includes live conflict validation to prevent incompatible vaccine combinations in a single visit.
* **Real-Time Tracking & Queuing:** Live tracking of hospital visits across various stages (Check-in, Consultation, Lab, Pharmacy). Displays the active room number, the patient's queue number, and a dynamically calculated Estimated Wait Time (EWT).
* **Push Notifications:** Simulates browser-based alerts/popups when a patient's queue number is called.
* **Visit History:** Complete record of past and upcoming appointments, with a direct "Check-in" feature for active bookings.

### 💻 Hospital Information System (HIS) Dashboard
* **Staff Interface:** A dedicated dashboard (`/staff`) used by hospital personnel to manage patient flows.
* **Queue Management:** Groups waiting patients by service points (e.g., Cashier, Consultation Room 1, Vaccination Room 2).
* **Live Call Actions:** Staff can securely advance patients through their visit stages, triggering real-time UI updates and notifications on the patient's mobile app.

## Technology Stack

* **Frontend:** React, React Router, Vite, Vanilla CSS (Mobile-first design), Lucide-React (Monochromatic SVG Icons).
* **Backend:** Node.js, Express, UUID, CORS.
* **Data Storage:** In-memory local JSON dataset (`mockData.js`), designed for easy reset and rapid prototyping.

## Getting Started

### Prerequisites
* Node.js (v16 or higher recommended)
* npm or yarn

### Installation & Execution

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd <repository-name>
   ```

2. **Start the Backend Server:**
   ```bash
   cd backend
   npm install
   npm start
   ```
   *The backend runs on `http://localhost:3001`.*

3. **Start the Frontend Application:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   *The frontend runs on `http://localhost:5173`.*

4. **Access the Demo:**
   * **Patient App:** Open `http://localhost:5173` in a mobile viewport (using browser DevTools).
   * **Staff Dashboard:** Open `http://localhost:5173/staff` in a desktop viewport to manage queues.

## Resetting the Demo Database
As the project uses an in-memory database for prototyping, you can safely reset all appointments, queue tickets, and notifications to their default clean state by simply restarting the backend Node process (`Ctrl+C` then `npm start`).

## License
Created for demonstration and prototyping purposes.
