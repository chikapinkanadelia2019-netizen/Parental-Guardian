// Simpan data di localStorage
const USERS_KEY = 'parental_guardian_users';
const CURRENT_USER_KEY = 'parental_guardian_current_user';

function getUsers() {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
}

function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function setCurrentUser(user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}

function showAlert(message, type) {
    const alert = document.createElement('div');
    alert.className = `alert ${type}`;
    alert.textContent = message;
    
    const form = document.querySelector('.form-container:not(.hidden)');
    form.insertBefore(alert, form.firstChild);
    
    setTimeout(() => alert.remove(), 5000);
}

function showRegister() {
    document.getElementById('loginForm').classList.add('hidden');
    document.getElementById('registerForm').classList.remove('hidden');
}

function showLogin() {
    document.getElementById('registerForm').classList.add('hidden');
    document.getElementById('loginForm').classList.remove('hidden');
}

// Handle Register
document.getElementById('registerFormElement').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;
    
    if (password !== confirmPassword) {
        showAlert('Password dan konfirmasi password tidak sama!', 'error');
        return;
    }
    
    if (password.length < 6) {
        showAlert('Password minimal 6 karakter!', 'error');
        return;
    }
    
    const users = getUsers();
    
    if (users.find(user => user.email === email)) {
        showAlert('Email sudah terdaftar!', 'error');
        return;
    }
    
    const newUser = {
        id: Date.now(),
        name,
        email,
        password, // Dalam production, gunakan hashing!
        createdAt: new Date().toISOString(),
        children: []
    };
    
    users.push(newUser);
    saveUsers(users);
    
    showAlert('Pendaftaran berhasil! Silakan login.', 'success');
    showLogin();
    this.reset();
});

// Handle Login
document.getElementById('loginFormElement').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    const users = getUsers();
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        setCurrentUser(user);
        showAlert('Login berhasil! Mengarahkan ke dashboard...', 'success');
        
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1000);
    } else {
        showAlert('Email atau password salah!', 'error');
    }
});

// Check if user already logged in
window.addEventListener('load', function() {
    const currentUser = localStorage.getItem(CURRENT_USER_KEY);
    if (currentUser) {
        window.location.href = 'dashboard.html';
    }
});