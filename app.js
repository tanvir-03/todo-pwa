// ==========================================
// UI & DATABASE LOGIC (app.js)
// ==========================================
const { collection, addDoc, deleteDoc, doc, onSnapshot, updateDoc, query, where } = window.firestoreLib;
const db = window.db;
const auth = window.auth;

const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');

// 1. ADD A TASK (Now stamped with the user's ID)
addBtn.addEventListener('click', () => {
    const taskText = taskInput.value.trim();
    if (taskText === '' || !auth.currentUser) return; // Wait until auth is ready

    addDoc(collection(db, "tasks"), {
        text: taskText,
        completed: false,
        timestamp: new Date(),
        userId: auth.currentUser.uid // <-- Stamps the task with the secure user ID!
    }).catch(e => console.error("Error: ", e));

    taskInput.value = '';
});

// 2. LISTEN FOR CHANGES (Filtered strictly for THIS user's tasks)
// We use 'onAuthStateChanged' to make sure auth has finished loading before we query Firestore
const { GoogleAuthProvider, signInWithPopup, signOut } = window.authLib;

// Grab the new buttons
const googleLoginBtn = document.getElementById('googleLoginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const inputArea = document.querySelector('.input-area'); // To hide/show the add task input

// 1. LOGIN BUTTON CLICK
googleLoginBtn.addEventListener('click', () => {
    const provider = new GoogleAuthProvider();
    signInWithPopup(auth, provider).catch(error => console.error("Login failed:", error));
});

// 2. LOGOUT BUTTON CLICK
logoutBtn.addEventListener('click', () => {
    signOut(auth).catch(error => console.error("Logout failed:", error));
});

// 3. LISTEN FOR AUTH CHANGES
auth.onAuthStateChanged((user) => {
    if (user) {
        // USER IS LOGGED IN
        googleLoginBtn.style.display = 'none';
        logoutBtn.style.display = 'inline-block';
        inputArea.style.display = 'flex'; // Show the task input box

        // Fetch this specific Google user's tasks
        const q = query(collection(db, "tasks"), where("userId", "==", user.uid));
        onSnapshot(q, (snapshot) => {
            taskList.innerHTML = '';
            const tasks = [];
            snapshot.forEach(doc => tasks.push({ id: doc.id, ...doc.data() }));
            tasks.sort((a, b) => b.timestamp - a.timestamp);
            tasks.forEach(task => renderTask(task));
        });
    } else {
        // USER IS LOGGED OUT
        googleLoginBtn.style.display = 'inline-block';
        logoutBtn.style.display = 'none';
        inputArea.style.display = 'none'; // Hide task input so they can't add offline
        taskList.innerHTML = '<li>Please sign in to view your tasks.</li>';
    }
});

// 3. RENDER THE UI
function renderTask(task) {
    const li = document.createElement('li');
    li.className = 'task-item';

    const leftPanel = document.createElement('div');
    leftPanel.className = 'task-left-panel';

    const contentDiv = document.createElement('div');
    contentDiv.className = 'task-content';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = !!task.completed;
    checkbox.addEventListener('change', (e) => {
        toggleTaskStatus(task.id, e.target.checked);
    });

    const textSpan = document.createElement('span');
    textSpan.className = 'task-text';
    textSpan.textContent = task.text;
    if (task.completed) {
        textSpan.classList.add('completed');
    }

    contentDiv.appendChild(checkbox);
    contentDiv.appendChild(textSpan);

    const metaSpan = document.createElement('div');
    metaSpan.className = 'task-meta';

    let dateObj = (task.timestamp && typeof task.timestamp.toDate === 'function')
        ? task.timestamp.toDate()
        : (task.timestamp ? new Date(task.timestamp) : new Date());

    metaSpan.textContent = `ID: ${task.id.slice(0, 5)}... | Added: ${dateObj.toLocaleString()}`;

    leftPanel.appendChild(contentDiv);
    leftPanel.appendChild(metaSpan);

    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'task-actions';

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.className = 'edit-btn';
    editBtn.addEventListener('click', () => {
        editTask(task.id, task.text);
    });

    // Delete Button
    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'X';
    deleteBtn.className = 'delete-btn';

    deleteBtn.addEventListener('click', () => {
        // 1. Show a confirmation popup
        const isConfirmed = confirm(`Are you sure you want to delete "${task.text}"?`);

        // 2. Only delete if the user clicks "OK"
        if (isConfirmed) {
            deleteDoc(doc(db, "tasks", task.id)).catch(e => {
                console.error("Error deleting document: ", e);
            });
        }
    });

    actionsDiv.appendChild(editBtn);
    actionsDiv.appendChild(deleteBtn);

    li.appendChild(leftPanel);
    li.appendChild(actionsDiv);
    taskList.appendChild(li);
}

// 4. UPDATE FUNCTIONS
function toggleTaskStatus(taskId, isNowCompleted) {
    const taskRef = doc(db, "tasks", taskId);
    updateDoc(taskRef, { completed: isNowCompleted })
        .catch(e => console.error("Error updating status: ", e));
}

function editTask(taskId, currentText) {
    const newText = prompt("Edit task:", currentText);
    if (newText !== null && newText.trim() !== "" && newText !== currentText) {
        const taskRef = doc(db, "tasks", taskId);
        updateDoc(taskRef, { text: newText.trim() })
            .catch(e => console.error("Error updating text: ", e));
    }
}