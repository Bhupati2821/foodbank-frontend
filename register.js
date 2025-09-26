document.addEventListener('DOMContentLoaded', function() {
    // Initialize Bootstrap validation
    const forms = document.querySelectorAll('.needs-validation');
    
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

    // Form submission
    document.getElementById('registrationForm').addEventListener('submit', function(e) {
        e.preventDefault();
        e.stopPropagation();

        const form = e.target;
        
        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            return;
        }

        // Get form values
        const formData = {
            fullname: document.getElementById('fullname').value.trim(),
            email: document.getElementById('email').value.trim(),
            username: document.getElementById('username').value.trim(),
            password: document.getElementById('password').value,
            confirmPassword: document.getElementById('confirmPassword').value,
            terms: document.getElementById('terms').checked
        };

        // Validate form data
        const validationResult = validateFormData(formData);
        if (!validationResult.isValid) {
            showAlert(validationResult.message, 'danger');
            return;
        }

        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Creating Account...';
        submitBtn.disabled = true;

        // Simulate API call
        setTimeout(() => {
            const registrationResult = registerUser(formData);
            
            if (registrationResult.success) {
                showAlert(registrationResult.message, 'success');
                form.classList.remove('was-validated');
                form.reset();
                
                // Redirect to login page after success
                setTimeout(() => {
                    window.location.href = 'food bank.html';
                }, 2000);
            } else {
                showAlert(registrationResult.message, 'danger');
            }
            
            // Restore button
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }, 1500);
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
});

function validateFormData(data) {
    // Check if passwords match
    if (data.password !== data.confirmPassword) {
        return { isValid: false, message: 'Passwords do not match.' };
    }

    // Check password strength
    if (data.password.length < 6) {
        return { isValid: false, message: 'Password must be at least 6 characters long.' };
    }

    // Check email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
        return { isValid: false, message: 'Please enter a valid email address.' };
    }

    // Check username format (alphanumeric only)
    const usernameRegex = /^[a-zA-Z0-9_]+$/;
    if (!usernameRegex.test(data.username)) {
        return { isValid: false, message: 'Username can only contain letters, numbers, and underscores.' };
    }

    return { isValid: true, message: '' };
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

function registerUser(userData) {
    // Get existing users from localStorage
    const existingUsers = JSON.parse(localStorage.getItem('foodbankUsers')) || [];
    
    // Check if username or email already exists
    const userExists = existingUsers.find(user => 
        user.username.toLowerCase() === userData.username.toLowerCase() || 
        user.email.toLowerCase() === userData.email.toLowerCase()
    );
    
    if (userExists) {
        return { 
            success: false, 
            message: 'An account with this username or email already exists.' 
        };
    }
    
    // Create new user object (in real app, hash the password!)
    const newUser = {
        id: Date.now().toString(),
        fullname: userData.fullname,
        email: userData.email,
        username: userData.username,
        password: userData.password, // Note: Hash this in production!
        createdAt: new Date().toISOString(),
        role: 'user',
        isActive: true
    };
    
    // Save to localStorage
    existingUsers.push(newUser);
    localStorage.setItem('foodbankUsers', JSON.stringify(existingUsers));
    
    // Also set as current user (for immediate login)
    localStorage.setItem('currentUser', JSON.stringify(newUser));
    
    return { 
        success: true, 
        message: 'Account created successfully! Redirecting to login...',
        user: newUser 
    };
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

// Password strength indicator (optional enhancement)
document.getElementById('password')?.addEventListener('input', function() {
    const strengthIndicator = document.getElementById('passwordStrength');
    if (!strengthIndicator) return;
    
    const strength = checkPasswordStrength(this.value);
    strengthIndicator.className = `password-strength strength-${strength.level}`;
    strengthIndicator.textContent = strength.text;
});

function checkPasswordStrength(password) {
    if (password.length === 0) return { level: 0, text: '' };
    if (password.length < 6) return { level: 1, text: 'Weak' };
    
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    
    let strength = 0;
    if (hasUpperCase) strength++;
    if (hasLowerCase) strength++;
    if (hasNumbers) strength++;
    if (hasSpecial) strength++;
    
    if (password.length >= 8 && strength >= 3) {
        return { level: 3, text: 'Strong' };
    } else if (password.length >= 6 && strength >= 2) {
        return { level: 2, text: 'Medium' };
    } else {
        return { level: 1, text: 'Weak' };
    }
}