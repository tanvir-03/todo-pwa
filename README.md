# Cloud-Synced Offline Todo PWA

A full-stack Progressive Web App (PWA) built with Vanilla JavaScript, HTML, CSS, and Firebase. This app allows users to securely manage their daily tasks across multiple devices, install it on mobile and desktop devices, and continue working seamlessly with robust offline capabilities.

## ✨ Features

- **Google Authentication:** Secure login using Firebase Authentication with Google Sign-In. Users can log in from multiple devices, including phones, laptops, and tablets, and access the same synchronized task list.
- **Database Security:** Protected with Firestore Security Rules. Users can only read, create, update, and delete tasks associated with their own Google User ID.
- **Offline-First:** Uses a Service Worker to cache the application UI, allowing the app to open even without an internet connection.
- **Offline Data Persistence:** Uses Firestore's local IndexedDB persistence. Users can add, edit, or delete tasks while offline, and changes are automatically synchronized with the cloud when the connection is restored.
- **Real-Time Cloud Sync:** Uses Firestore's `onSnapshot` listeners to synchronize task changes across all authenticated devices in real time.
- **Installable PWA:** Can be installed on supported mobile and desktop devices without requiring an app store.

## 🛠️ Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Backend / Database:** Firebase Firestore (NoSQL)
- **Authentication:** Firebase Authentication (Google Sign-In)
- **Hosting:** Firebase Hosting
- **PWA Features:** Web App Manifest, Service Workers, Cache API
- **Offline Storage:** IndexedDB through Firestore's local persistence

## 🚀 Getting Started for Local Development

Because the Firebase configuration file is excluded from Git, you will need to complete a small amount of manual setup after cloning the repository.

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/your-repo-name.git
cd your-repo-name
```

### 2. Add Your Firebase Configuration

For security and environment separation, the Firebase configuration file is ignored by Git. Create it manually:

1. Create a file named `firebase-config.js` in the root directory.
2. Add your Firebase configuration object using the following template:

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

### 3. Enable Google Authentication

In the Firebase Console:

1. Open **Authentication → Sign-in method**.
2. Enable **Google** as a sign-in provider.
3. Add your local development domain if required.

### 4. Create the Firestore Database

In the Firebase Console:

1. Open **Firestore Database**.
2. Create a database.
3. Apply the security rules provided in the **Security Rules** section below.

### 5. Run the App

Since this app uses ES Modules, Service Workers, and Firebase Authentication, it must be served through a local web server.

Opening `index.html` directly using the `file://` protocol will not work correctly.

If using **VS Code**:

1. Install the **Live Server** extension.
2. Right-click `index.html`.
3. Select **Open with Live Server**.
4. Make sure the browser URL uses `localhost` or `127.0.0.1`.

For example:

```text
http://localhost:5500/
```

## 📂 Project Structure

```text
.
├── index.html             # Main UI shell and Firebase initialization
├── style.css              # Application styling
├── app.js                 # UI logic, Google Auth state handling, and Firestore CRUD operations
├── pwa.js                 # Service Worker registration and PWA installation prompt
├── sw.js                  # Service Worker and offline caching
├── manifest.json           # PWA installation and application metadata
└── firebase-config.js     # Firebase configuration (not committed to Git)
```

## 🔒 Security Rules

This project uses Firestore Security Rules to ensure users can only access their own tasks.

If you are setting up your own Firebase project, apply the following rules in the Firebase Console:

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    match /tasks/{taskId} {
      allow create: if request.auth != null
        && request.resource.data.userId == request.auth.uid;

      allow read, update, delete: if request.auth != null
        && resource.data.userId == request.auth.uid;
    }
  }
}
```

These rules ensure:

- Unauthenticated users cannot access tasks.
- Users can only create tasks associated with their own Firebase User ID.
- Users can only read, update, or delete tasks that belong to them.
- One user cannot access another user's tasks by modifying a task ID or request.

## 🌐 Deployment

This app is configured to be deployed using **Firebase Hosting**.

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

![CI - Validate PWA](https://github.com/tanvir-03/todo-pwa/actions/workflows/ci.yml/badge.svg)
![Deploy to Firebase Hosting](https://github.com/tanvir-03/todo-pwa/actions/workflows/deploy.yml/badge.svg)
![Delete Merged Branch](https://github.com/tanvir-03/todo-pwa/actions/workflows/delete-merged-branch.yml/badge.svg)