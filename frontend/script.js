/**
 * TaskFlow-Secure-Task-Management-System
 * High-Security Frontend Logic with Enhanced Detection
 */

const API_BASE_URL = 'http://127.0.0.1:8080/api';

// --- Utility Functions ---

function showAlert(message, type = 'error') {
    const errorDiv = document.getElementById('alert');
    const successDiv = document.getElementById('success');
    if (errorDiv) errorDiv.style.display = 'none';
    if (successDiv) successDiv.style.display = 'none';

    if (type === 'error' && errorDiv) {
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
    } else if (type === 'success' && successDiv) {
        successDiv.textContent = message;
        successDiv.style.display = 'block';
        setTimeout(() => { successDiv.style.display = 'none'; }, 3000);
    }
}

function getHeaders() {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
    };
}

// --- Password Strength & Requirements ---

function updatePasswordStrength(password) {
    const strengthBar = document.getElementById('strengthBar');
    const reqCapital = document.getElementById('req-capital');
    const reqSpecial = document.getElementById('req-special');
    
    if (!strengthBar) return;

    const hasCapital = /[A-Z]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const hasLength = password.length >= 6;

    if (reqCapital) reqCapital.classList.toggle('met', hasCapital);
    if (reqSpecial) reqSpecial.classList.toggle('met', hasSpecial);

    let score = 0;
    if (hasLength) score += 33;
    if (hasCapital) score += 33;
    if (hasSpecial) score += 34;

    strengthBar.style.width = score + '%';
    if (score <= 33) strengthBar.style.background = '#f43f5e';
    else if (score <= 66) strengthBar.style.background = '#f59e0b';
    else strengthBar.style.background = '#10b981';
}

// --- Auth Functions ---

async function handleRegister(e) {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    const hasCapital = /[A-Z]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    
    if (!hasCapital || !hasSpecial) {
        showAlert('Security Requirements not met.', 'error');
        return;
    }

    const btn = document.getElementById('registerBtn');
    btn.disabled = true;
    btn.textContent = 'Encrypting Account...';

    try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await response.json();
        if (data.success) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify({ username: data.username }));
            window.location.href = 'dashboard.html';
        } else {
            showAlert(data.message || 'Registration failed', 'error');
        }
    } catch (err) {
        showAlert('Network error', 'error');
    } finally {
        btn.disabled = false;
        btn.textContent = 'Create Secure Account';
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const btn = document.getElementById('loginBtn');
    btn.disabled = true;
    btn.textContent = 'Verifying...';

    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await response.json();
        if (data.success) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify({ username: data.username }));
            window.location.href = 'dashboard.html';
        } else {
            showAlert(data.message || 'Invalid credentials', 'error');
        }
    } catch (err) {
        showAlert('Connection Error', 'error');
    } finally {
        btn.disabled = false;
        btn.textContent = 'Secure Sign In';
    }
}

function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'login.html';
}

// --- Task Functions ---

function formatTaskDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// --- ENHANCED DETECTION LOGIC ---
function isTaskTextCompleted(description) {
    const descLower = (description || "").toLowerCase();
    // Keywords: "completed", "done"
    // Negations: "not completed", "not done"
    const hasCompleted = descLower.includes('completed') && !descLower.includes('not completed');
    const hasDone = descLower.includes('done') && !descLower.includes('not done');
    return hasCompleted || hasDone;
}

async function fetchTasks() {
    const container = document.getElementById('tasks-container');
    if (!container) return;
    try {
        const response = await fetch(`${API_BASE_URL}/tasks`, { headers: getHeaders() });
        const data = await response.json();
        if (data.success) {
            renderTasks(data.tasks || []);
        }
    } catch (err) {
        container.innerHTML = `<div class="alert alert-error" style="display:block">Sync failed</div>`;
    }
}

function renderTasks(tasks) {
    const container = document.getElementById('tasks-container');
    container.innerHTML = "";
    if (tasks.length === 0) {
        container.innerHTML = `<div class="empty"><p>No tasks yet 👀</p><small>Establish your first secure task above</small></div>`;
        return;
    }
    tasks.forEach(task => {
        const div = document.createElement("div");
        const isTextCompleted = isTaskTextCompleted(task.description);
        const isActuallyCompleted = task.completed || isTextCompleted;
        const timestamp = formatTaskDate(task.createdAt);
        
        div.className = `task-item ${isActuallyCompleted ? 'completed' : ''}`;
        div.innerHTML = `
            <div class="task-checkbox ${isActuallyCompleted ? 'checked' : ''}" onclick="toggleComplete(this, '${task._id}')">
                ${isActuallyCompleted ? '✓' : ''}
            </div>
            <div class="task-content">
                <span class="status-badge ${isActuallyCompleted ? 'status-completed' : 'status-pending'}">
                    ${isActuallyCompleted ? '✅ Completed' : '⏳ Pending'}
                </span>
                <h3>${task.title}</h3>
                <p>${task.description}</p>
                <div class="task-timestamp">
                    <span>🕒 Added on ${timestamp}</span>
                </div>
            </div>
            <button class="delete-btn" onclick="deleteTask('${task._id}')">Delete</button>
        `;
        container.appendChild(div);
    });
}

async function toggleComplete(el, id) {
    const item = el.closest('.task-item');
    const currentlyChecked = el.classList.contains('checked');
    const newState = !currentlyChecked;
    item.classList.toggle('completed', newState);
    el.classList.toggle('checked', newState);
    el.innerHTML = newState ? '✓' : '';
    try {
        await fetch(`${API_BASE_URL}/tasks/${id}`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify({ completed: newState })
        });
        fetchTasks();
    } catch (err) {
        console.error('Update failed', err);
    }
}

async function addTask(e) {
    e.preventDefault();
    const title = document.getElementById('title').value;
    const description = document.getElementById('description').value;
    const btn = document.getElementById('addTaskBtn');
    
    const isAutoCompleted = isTaskTextCompleted(description);

    btn.disabled = true;
    btn.innerHTML = '<span>⏳</span> Securing...';

    try {
        const response = await fetch(`${API_BASE_URL}/tasks`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({ title, description, completed: isAutoCompleted })
        });
        const data = await response.json();
        if (data.success) {
            document.getElementById('taskForm').reset();
            fetchTasks();
        }
    } catch (err) {
        showAlert('API Error', 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<span>➕</span> Create Task';
    }
}

async function deleteTask(id) {
    if (!confirm('Permanently delete this secure task?')) return;
    try {
        await fetch(`${API_BASE_URL}/tasks/${id}`, { method: 'DELETE', headers: getHeaders() });
        fetchTasks();
    } catch (err) {
        console.error(err);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname.toLowerCase();
    const token = localStorage.getItem('token');
    const isDashboard = path.includes('dashboard');

    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');

    if (passwordInput) {
        passwordInput.addEventListener('input', (e) => updatePasswordStrength(e.target.value));
    }

    if (togglePassword && passwordInput) {
        togglePassword.addEventListener('click', () => {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            togglePassword.textContent = type === 'password' ? '👁️' : '🔒';
        });
    }

    if (isDashboard && !token) { window.location.href = 'login.html'; return; }
    
    const loginForm = document.getElementById('loginForm');
    if (loginForm) loginForm.addEventListener('submit', handleLogin);
    
    const registerForm = document.getElementById('registerForm');
    if (registerForm) registerForm.addEventListener('submit', handleRegister);
    
    const taskForm = document.getElementById('taskForm');
    if (taskForm) taskForm.addEventListener('submit', addTask);
    
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
    
    if (isDashboard) {
        const userStr = localStorage.getItem('user');
        const userInfo = document.getElementById('userInfo');
        if (userInfo && userStr) {
            const user = JSON.parse(userStr);
            userInfo.textContent = `Secured Session: ${user.username}`;
        }
        fetchTasks();
    }
});

window.deleteTask = deleteTask;
window.toggleComplete = toggleComplete;
