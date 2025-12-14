// Check if user is already logged in
if (localStorage.getItem('currentUser')) {
    window.location.href = 'index.html';
}

// Tab switching
const authTabs = document.querySelectorAll('.auth-tab');
const authForms = document.querySelectorAll('.auth-form');

authTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const targetTab = tab.getAttribute('data-tab');
        
        // Update active tab
        authTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        // Show corresponding form
        authForms.forEach(form => {
            form.classList.remove('active');
            if (form.id === `${targetTab}-form`) {
                form.classList.add('active');
            }
        });
        
        // Clear error messages
        clearMessages();
    });
});

// Sign Up
const signupForm = document.getElementById('signup-form');
const signupError = document.getElementById('signup-error');
const signupSuccess = document.getElementById('signup-success');

signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    clearMessages();
    
    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim().toLowerCase();
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('signup-confirm-password').value;
    
    // Validation
    if (!name || !email || !password || !confirmPassword) {
        showError(signupError, 'All fields are required');
        return;
    }
    
    if (password.length < 6) {
        showError(signupError, 'Password must be at least 6 characters');
        return;
    }
    
    if (password !== confirmPassword) {
        showError(signupError, 'Passwords do not match');
        return;
    }
    
    if (!isValidEmail(email)) {
        showError(signupError, 'Please enter a valid email address');
        return;
    }
    
    // Check if user already exists
    const users = JSON.parse(localStorage.getItem('users')) || {};
    
    if (users[email]) {
        showError(signupError, 'Email already registered. Please sign in.');
        return;
    }
    
    // Create new user
    users[email] = {
        name: name,
        email: email,
        password: password, // In production, this should be hashed
        createdAt: new Date().toISOString()
    };
    
    localStorage.setItem('users', JSON.stringify(users));
    
    // Show success message
    showSuccess(signupSuccess, 'Account created successfully! Please sign in.');
    
    // Clear form
    signupForm.reset();
    
    // Switch to sign in tab after 1.5 seconds
    setTimeout(() => {
        document.querySelector('[data-tab="signin"]').click();
    }, 1500);
});

// Sign In
const signinForm = document.getElementById('signin-form');
const signinError = document.getElementById('signin-error');

signinForm.addEventListener('submit', (e) => {
    e.preventDefault();
    clearMessages();
    
    const email = document.getElementById('signin-email').value.trim().toLowerCase();
    const password = document.getElementById('signin-password').value;
    
    // Validation
    if (!email || !password) {
        showError(signinError, 'All fields are required');
        return;
    }
    
    if (!isValidEmail(email)) {
        showError(signinError, 'Please enter a valid email address');
        return;
    }
    
    // Check credentials
    const users = JSON.parse(localStorage.getItem('users')) || {};
    const user = users[email];
    
    if (!user) {
        showError(signinError, 'Email not found. Please sign up first.');
        return;
    }
    
    if (user.password !== password) {
        showError(signinError, 'Incorrect password');
        return;
    }
    
    // Login successful
    localStorage.setItem('currentUser', email);
    window.location.href = 'index.html';
});

// Helper functions
function showError(element, message) {
    element.textContent = message;
    element.classList.add('show');
}

function showSuccess(element, message) {
    element.textContent = message;
    element.classList.add('show');
}

function clearMessages() {
    const messages = document.querySelectorAll('.error-message, .success-message');
    messages.forEach(msg => {
        msg.textContent = '';
        msg.classList.remove('show');
    });
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}
