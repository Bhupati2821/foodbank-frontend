document.addEventListener('DOMContentLoaded', function() {
    // Check if user is already logged in
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (currentUser) {
        // User is already logged in, redirect to dashboard
        window.location.href = 'home.html';
        return;
    }

    // Initialize demo accounts if they don't exist
    initializeDemoAccounts();

    // Password toggle functionality
    document.querySelectorAll('.password-toggle').forEach(toggle => {
        toggle.addEventListener('click', function() {
            const input = this.closest('.form-floating').querySelector('input');
            const icon = this.querySelector('i');
            
            if (input.type === 'password') {
                input.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                input.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    });

    // Demo account buttons
    document.querySelectorAll('.demo-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const username = this.getAttribute('data-username');
            const password = this.getAttribute('data-password');
            
            document.getElementById('username').value = username;
            document.getElementById('password').value = password;
            
            // Auto-submit after a short delay
            setTimeout(() => {
                document.getElementById('loginForm').dispatchEvent(new Event('submit'));
            }, 500);
        });
    });

    // Form submission
    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        e.stopPropagation();

        const form = e.target;
        
        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            return;
        }

        // Get form values
        const loginData = {
            username: document.getElementById('username').value.trim(),
            password: document.getElementById('password').value,
            rememberMe: document.getElementById('rememberMe').checked
        };

        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Signing In...';
        submitBtn.disabled = true;

        // Simulate API call
        setTimeout(() => {
            const loginResult = authenticateUser(loginData);
            
            if (loginResult.success) {
                showAlert(loginResult.message, 'success');
                
                // Save user session
                if (loginData.rememberMe) {
                    localStorage.setItem('rememberMe', 'true');
                }
                
                localStorage.setItem('currentUser', JSON.stringify(loginResult.user));
                
                // Redirect to dashboard after success
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 1500);
            } else {
                showAlert(loginResult.message, 'danger');
                form.classList.add('was-validated');
            }
            
            // Restore button
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }, 1000);
    });

    // Real-time validation
    document.querySelectorAll('.form-control').forEach(input => {
        input.addEventListener('input', function() {
            validateField(this);
        });
        
        input.addEventListener('blur', function() {
            validateField(this);
        });
    });

    // Enter key to submit
    document.getElementById('password').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            document.getElementById('loginForm').dispatchEvent(new Event('submit'));
        }
    });
});

function initializeDemoAccounts() {
    const existingUsers = JSON.parse(localStorage.getItem('foodbankUsers')) || [];
    
    // Create demo accounts if they don't exist
    const demoAccounts = [
        {
            id: 'demo-admin',
            fullname: 'Demo Admin',
            email: 'admin@foodbank.com',
            username: 'admin',
            password: 'password',
            role: 'admin',
            createdAt: new Date().toISOString(),
            isActive: true
        },
        {
            id: 'demo-donor',
            fullname: 'Demo Donor',
            email: 'donor@foodbank.com',
            username: 'donor',
            password: 'password',
            role: 'donor',
            createdAt: new Date().toISOString(),
            isActive: true
        }
    ];
    
    let needsUpdate = false;
    demoAccounts.forEach(demoAccount => {
        const exists = existingUsers.find(user => user.username === demoAccount.username);
        if (!exists) {
            existingUsers.push(demoAccount);
            needsUpdate = true;
        }
    });
    
    if (needsUpdate) {
        localStorage.setItem('foodbankUsers', JSON.stringify(existingUsers));
    }
}

function authenticateUser(loginData) {
    const existingUsers = JSON.parse(localStorage.getItem('foodbankUsers')) || [];
    
    // Find user by username or email
    const user = existingUsers.find(u => 
        (u.username.toLowerCase() === loginData.username.toLowerCase() || 
         u.email.toLowerCase() === loginData.username.toLowerCase()) &&
        u.password === loginData.password
    );
    
    if (!user) {
        return { 
            success: false, 
            message: 'Invalid username/email or password. Please try again.' 
        };
    }
    
    if (!user.isActive) {
        return { 
            success: false, 
            message: 'This account has been deactivated. Please contact support.' 
        };
    }
    
    // Update last login time
    user.lastLogin = new Date().toISOString();
    localStorage.setItem('foodbankUsers', JSON.stringify(existingUsers));
    
    return { 
        success: true, 
        message: `Welcome back, ${user.fullname}! Redirecting...`,
        user: user 
    };
}

function validateField(field) {
    const form = field.closest('form');
    if (form.classList.contains('was-validated')) {
        if (field.checkValidity()) {
            field.classList.remove('is-invalid');
            field.classList.add('is-valid');
        } else {
            field.classList.remove('is-valid');
            field.classList.add('is-invalid');
        }
    }
}

function showAlert(message, type) {
    const alertContainer = document.getElementById('alertContainer');
    const alertId = 'alert-' + Date.now();
    
    const alertHTML = `
        <div id="${alertId}" class="alert alert-${type} alert-dismissible fade show" role="alert">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-triangle'} me-2"></i>
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    
    alertContainer.innerHTML = alertHTML;
    
    // Auto-dismiss after 5 seconds
    setTimeout(() => {
        const alert = document.getElementById(alertId);
        if (alert) {
            const bsAlert = new bootstrap.Alert(alert);
            bsAlert.close();
        }
    }, 5000);
}

// Session management functions
function checkSession() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const rememberMe = localStorage.getItem('rememberMe');
    
    if (!currentUser && rememberMe === 'true') {
        // Auto-login logic could go here
    }
}

function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'food bank.html';
}

// Export functions for global access
window.auth = {
    logout: logout,
    getCurrentUser: function() {
        return JSON.parse(localStorage.getItem('currentUser'));
    },
    isLoggedIn: function() {
        return localStorage.getItem('currentUser') !== null;
    }
};