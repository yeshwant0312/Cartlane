# Cartlane — E-commerce Web Application

Cartlane is a full-stack e-commerce web application that allows users to browse products, view product details, and add items to a shopping cart. It has a React frontend and a Spring Boot REST API backend.

## Live Demo

[Visit Cartlane](https://cartlane-frontend.onrender.com)

> The backend is hosted on Render’s free plan and may take a short time to wake up after inactivity.

## Features

- Browse available products
- View product information and images
- Add products to the shopping cart
- Manage cart items through the frontend
- Backend REST API for product data
- Sample products are loaded when the backend database is empty

## Tech Stack

| Component | Technology |
|---|---|
| Frontend | React, Vite, Axios |
| Backend | Java, Spring Boot |
| Build Tool | Maven |
| Database | H2 |
| Deployment | Render |

## Application Structure

```text
Ecom-Product-Management/
├── Frontend/   # React application
└── backend/    # Spring Boot REST API
```

The React frontend communicates with the Spring Boot backend through HTTP requests. The backend provides product data through its REST API.

## Run Locally

### Backend

1. Open the `backend` folder.
2. Run the Spring Boot application using Java 21.
3. The backend runs on `http://localhost:8080` by default.

### Frontend

1. Open the `Frontend` folder.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

The frontend uses the local backend API by default at `http://localhost:8080/api`.

## Deployment

Cartlane’s frontend and backend are deployed separately on Render:

- **Frontend:** [Cartlane Live Site](https://cartlane-frontend.onrender.com)
- **Backend API:** `https://cartlane-backend.onrender.com`

## Note

The backend currently uses an in-memory H2 database, so data may reset when the backend restarts.
