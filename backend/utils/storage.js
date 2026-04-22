const fs = require('fs');
const path = require('path');

// Making paths absolute to ensure consistency
const DATA_DIR = path.join(__dirname, '../data');
const TASKS_FILE = path.join(DATA_DIR, 'tasks.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// Ensure directory exists
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

const storage = {
    loadTasks: () => {
        try {
            if (!fs.existsSync(TASKS_FILE)) return [];
            const data = fs.readFileSync(TASKS_FILE, 'utf8');
            return JSON.parse(data || '[]');
        } catch (err) {
            console.error('Error loading tasks:', err);
            return [];
        }
    },
    saveTasks: (tasks) => {
        fs.writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2));
    },
    loadUsers: () => {
        try {
            if (!fs.existsSync(USERS_FILE)) return [];
            const data = fs.readFileSync(USERS_FILE, 'utf8');
            return JSON.parse(data || '[]');
        } catch (err) {
            console.error('Error loading users:', err);
            return [];
        }
    },
    saveUsers: (users) => {
        fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
    }
};

module.exports = storage;
