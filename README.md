# TaskFlow — Firebase To‑Do App

A modern, user-friendly to-do app built with React + Vite, Firebase Authentication (email/password + Google), and Firestore with real-time updates. Configured for Firebase Hosting.

## Prerequisites
- Node.js 18+ and npm
- A Firebase project with Authentication and Firestore enabled

## Setup
1. Create a `.env` file in the project root with your Firebase config:
   
   ```
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_APP_ID=your_app_id
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Start the dev server:
   ```
   npm run dev
   ```

Open the URL shown (typically http://localhost:5173).

## Build
```
npm run build
```
This outputs to `dist/`.

## Firebase Hosting
The project is configured to host the Vite build (`dist`) and rewrite all routes to `index.html`.

Deploy steps:
```
firebase login
firebase init (if not already)
firebase deploy
```

## Firestore Security Rules
Rules restrict access to per-user to-dos under `users/{uid}/todos/{todoId}`:
```
match /users/{userId}/todos/{todoId} {
  allow read, write: if request.auth != null && request.auth.uid == userId;
}
```

## Features
- Email/password sign up and login
- Google sign-in
- Real-time to-do list (add, edit, complete, delete)
- Responsive, accessible UI
- SPA routing rewrite for Hosting

## Project Scripts
- `npm run dev` — start Vite dev server
- `npm run build` — build for production
- `npm run preview` — preview production build locally

