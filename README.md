# Cloud-Synced Offline Todo PWA

A full-stack Progressive Web App (PWA) built with Vanilla JavaScript, HTML, CSS, and Firebase. The app allows users to manage daily tasks, install the application on mobile and desktop devices, and continue working seamlessly when offline.

## ✨ Features

- **Installable PWA:** Can be installed directly on Android, iOS, and desktop devices without going through an app store.
- **Offline-First:** Uses a Service Worker to cache the application UI, allowing the app to load even without an internet connection.
- **Offline Data Persistence:** Uses Firestore's local IndexedDB persistence to allow users to add, edit, delete, and update tasks while offline. Changes are automatically synchronized with the cloud when the connection is restored.
- **Real-Time Cloud Sync:** Uses Firestore's `onSnapshot` listeners to synchronize task changes across devices in real time.
- **Full CRUD Functionality:** Supports creating, reading, updating, and deleting tasks, as well as toggling their completion status.

## 🛠️ Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Backend / Database:** Firebase Firestore (NoSQL)
- **Hosting:** Firebase Hosting
- **PWA:** Web App Manifest, Service Workers, Cache API
- **Offline Storage:** IndexedDB via Firestore's local persistence

## 🚀 Getting Started for Local Development

The Firebase configuration file is excluded from Git, so you need to create it manually after cloning the repository.

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/your-repo-name.git
cd your-repo-name
```

### 2. Add Your Firebase Configuration

Create a file named `firebase-config.js` in the root directory.

Add your Firebase configuration using the following template:

```javascript
// firebase-config.js
export const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
  measurementId: "YOUR_MEASUREMENT_ID",
};
```

### 3. Run the App Locally

Because the application uses ES Modules (`<script type="module">`), it must be served through a local web server. Opening `index.html` directly using the `file://` protocol can cause module-loading and CORS-related issues.

#### Using VS Code

1. Install the **Live Server** extension.
2. Right-click `index.html`.
3. Select **Open with Live Server**.

The application should then open at a local URL such as:

```text
http://127.0.0.1:5500/
```

## 📂 Project Structure

```text
.
├── index.html             # Main application UI
├── style.css              # Application styling
├── app.js                 # UI logic, Firestore interactions, and CRUD operations
├── pwa.js                 # Service Worker registration and PWA installation prompt
├── sw.js                  # Service Worker and offline asset caching
├── manifest.json          # PWA installation and application metadata
└── firebase-config.js     # Firebase configuration (not committed to Git)
```

## 🌐 Deployment

This application is configured for deployment using **Firebase Hosting**.

### 1. Install Firebase CLI

```bash
npm install -g firebase-tools
```

### 2. Log In to Firebase

```bash
firebase login
```

### 3. Initialize Firebase Hosting

If Firebase Hosting has not been configured for the project yet:

```bash
firebase init hosting
```

Select your Firebase project and configure the appropriate public directory.

### 4. Deploy

```bash
firebase deploy
```

## ⚠️ Important: Service Worker Cache

The Service Worker caches application assets for offline use. Before deploying a new version, update the `CACHE_NAME` version in `sw.js`.

For example:

```javascript
const CACHE_NAME = "todo-pwa-v2";
```

Bumping the cache version ensures returning users receive the latest application assets instead of an older cached version.
