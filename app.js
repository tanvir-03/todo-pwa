// ==========================================
// 1. SERVICE WORKER REGISTRATION
// ==========================================
// This tells the browser to install and use our sw.js file
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('Service Worker registered with scope:', registration.scope);
            })
            .catch(error => {
                console.error('Service Worker registration failed:', error);
            });
    });
}

// ==========================================
// 2. UI ELEMENTS & FIREBASE CLOUD DATABASE
// ==========================================
const { collection, addDoc, deleteDoc, doc, onSnapshot } = window.firestoreLib;
const db = window.db;

const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');

// 1. ADD A TASK TO CLOUD (Updated for Offline)
addBtn.addEventListener('click', () => { // <-- Removed 'async'
    const taskText = taskInput.value.trim();
    if (taskText === '') return;

    // Fire off the save command, but don't 'await' it!
    // Firebase will queue it locally and sync it later automatically.
    addDoc(collection(db, "tasks"), {
        text: taskText,
        timestamp: new Date()
    }).catch(e => console.error("Error: ", e));

    // Clear the input instantly so the UI feels fast
    taskInput.value = '';
});

// 2. LISTEN FOR CHANGES (Real-time Sync)
// onSnapshot runs immediately, AND whenever data changes in the cloud
onSnapshot(collection(db, "tasks"), (snapshot) => {
    taskList.innerHTML = ''; // Clear the list

    snapshot.forEach((doc) => {
        // doc.id is the unique cloud ID
        // doc.data() contains your object { text: "My Task", timestamp: ... }
        renderTask(doc.data().text, doc.id);
    });
});

// 3. RENDER THE UI
function renderTask(taskText, taskId) {
    const li = document.createElement('li');
    li.textContent = taskText;

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'X';
    deleteBtn.style.marginLeft = '10px';
    deleteBtn.style.backgroundColor = 'red';

    deleteBtn.addEventListener('click', () => {
        deleteTaskFromCloud(taskId);
    });

    li.appendChild(deleteBtn);
    taskList.appendChild(li);
}

// 4. DELETE A TASK FROM CLOUD
async function deleteTaskFromCloud(taskId) {
    try {
        // Point exactly to the document and delete it
        await deleteDoc(doc(db, "tasks", taskId));
    } catch (e) {
        console.error("Error deleting document: ", e);
    }
}


// ==========================================
// 3. PWA INSTALLATION LOGIC
// ==========================================
// Define the missing variables here!
let deferredPrompt;
const installBtn = document.getElementById('installBtn');

// 1. Listen for the browser's install event
window.addEventListener('beforeinstallprompt', (e) => {
    // Prevent the default mini-infobar from appearing on mobile
    e.preventDefault();

    // Save the event so it can be triggered later
    deferredPrompt = e;

    // Show our custom install button
    installBtn.style.display = 'block';
});

// 2. What happens when the user clicks our button
installBtn.addEventListener('click', async () => {
    if (deferredPrompt !== null) {
        // Show the actual browser install prompt
        deferredPrompt.prompt();

        // Wait for the user to respond to the prompt
        const { outcome } = await deferredPrompt.userChoice;

        if (outcome === 'accepted') {
            console.log('User accepted the install prompt');
        } else {
            console.log('User dismissed the install prompt');
        }

        // We've used the prompt, so we must clear it and hide the button
        deferredPrompt = null;
        installBtn.style.display = 'none';
    }
});

// 3. Hide the button once the app is successfully installed
window.addEventListener('appinstalled', () => {
    installBtn.style.display = 'none';
    deferredPrompt = null;
    console.log('PWA was installed');
});