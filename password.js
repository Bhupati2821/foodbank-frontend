document.addEventListener('DOMContentLoaded', function() {
    initializePasswordForm();
    setupPasswordStrength();
});

function initializePasswordForm() {
    const form = document.getElementById('passwordForm');
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        e.stopPropagation();

        if (!form.checkValidity()) {
            form.classList.add('was-validated');
            return;
        }

        changePassword();
    });

    // Real-time validation
    document.getElementById('newPassword').addEventListener('input', function() {
        checkPasswordStrength(this.value);
        validatePasswordMatch();
    });

    document.getElementById('confirmPassword').addEventListener('input', function() {
        validatePasswordMatch();
    });
}

function setupPasswordStrength() {
    const passwordInput = document.getElementById('newPassword');
    
    passwordInput.addEventListener('focus', function() {
        document.querySelector('.requirements-card').style.display = 'block';
    });
    
    passwordInput.addEventListener('blur', function() {
        if (!this.value) {
            document.querySelector('.requirements-card').style.display = 'none';
        }
    });
}

function togglePassword(inputId, button) {
    const input = document.getElementById(inputId);
    const icon = button.querySelector('i');
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

function checkPasswordStrength(password) {
    const strengthFill = document.getElementById('strengthFill');
    const strengthText = document.getElementById('strengthText');
    
    let strength = 0;
    let messages = [];

    // Check length
    if (password.length >= 6) {
        strength += 25;
        document.getElementById('reqLength').innerHTML = '<i class="fas fa-check-circle me-2 requirement-met"></i>At least 6 characters';
    } else {
        document.getElementById('reqLength').innerHTML = '<i class="fas fa-circle me-2 requirement-unmet"></i>At least 6 characters';
    }

    // Check uppercase
    if (/[A-Z]/.test(password)) {
        strength += 25;
        document.getElementById('reqUpper').innerHTML = '<i class="fas fa-check-circle me-2 requirement-met"></i>One uppercase letter';
    } else {
        document.getElementById('reqUpper').innerHTML = '<i class="fas fa-circle me-2 requirement-unmet"></i>One uppercase letter';
    }

    // Check lowercase
    if (/[a-z]/.test(password)) {
        strength += 25;
        document.getElementById('reqLower').innerHTML = '<i class="fas fa-check-circle me-2 requirement-met"></i>One lowercase letter';
    } else {
        document.getElementById('reqLower').innerHTML = '<i class="fas fa-circle me-2 requirement-unmet"></i>One lowercase letter';
    }

    // Check numbers
    if (/[0-9]/.test(password)) {
        strength += 15;
        document.getElementById('reqNumber').innerHTML = '<i class="fas fa-check-circle me-2 requirement-met"></i>One number';
    } else {
        document.getElementById('reqNumber').innerHTML = '<i class="fas fa-circle me-2 requirement-unmet"></i>One number';
    }

    // Check special characters
    if (/[^A-Za-z0-9]/.test(password)) {
        strength += 10;
        document.getElementById('reqSpecial').innerHTML = '<i class="fas fa-check-circle me-2 requirement-met"></i>One special character';
    } else {
        document.getElementById('reqSpecial').innerHTML = '<i class="fas fa-circle me-2 requirement-unmet"></i>One special character';
    }

    // Update strength meter
    strengthFill.className = 'strength-fill';
    
    if (strength < 25) {
        strengthFill.classList.add('strength-weak');
        strengthText.textContent = 'Weak password';
        strengthText.style.color = '#dc3545';
    } else if (strength < 50) {
        strengthFill.classList.add('strength-fair');
        strengthText.textContent = 'Fair password';
        strengthText.style.color = '#fd7e14';
    } else if (strength < 75) {
        strengthFill.classList.add('strength-good');
        strengthText.textContent = 'Good password';
        strengthText.style.color = '#ffc107';
    } else {
        strengthFill.classList.add('strength-strong');
        strengthText.textContent = 'Strong password';
        strengthText.style.color = '#28a745';
    }
}

function validatePasswordMatch() {
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const matchIndicator = document.getElementById('passwordMatch');
    
    if (!confirmPassword) {
        matchIndicator.innerHTML = '';
        return;
    }
    
    if (newPassword === confirmPassword) {
        matchIndicator.innerHTML = '<i class="fas fa-check-circle me-1 match-success"></i>Passwords match';
    } else {
        matchIndicator.innerHTML = '<i class="fas fa-times-circle me-1 match-error"></i>Passwords do not match';
    }
}

function changePassword() {
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    // Get current user
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    if (!currentUser) {
        showAlert('Please login first.', 'error');
        return;
    }
    
    // Simulate current password check (in real app, this would be server-side)
    if (currentPassword !== 'password') { // Default demo password
        showAlert('Current password is incorrect.', 'error');
        return;
    }
    
    if (newPassword !== confirmPassword) {
        showAlert('New passwords do not match.', 'error');
        return;
    }
    
    if (newPassword.length < 6) {
        showAlert('Password must be at least 6 characters long.', 'error');
        return;
    }
    
    // Show loading state
    const submitBtn = document.querySelector('#passwordForm button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Updating...';
    submitBtn.disabled = true;
    
    // Simulate API call
    setTimeout(() => {
        // Update password (in real app, this would be server-side)
        currentUser.password = newPassword; // Note: In real app, hash this!
        currentUser.passwordUpdated = new Date().toISOString();
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        // Show success
        showAlert('Password updated successfully!', 'success');
        
        // Reset form
        document.getElementById('passwordForm').reset();
        document.getElementById('passwordForm').classList.remove('was-validated');
        document.getElementById('strengthFill').className = 'strength-fill';
        document.getElementById('strengthText').textContent = 'Password strength';
        document.getElementById('strengthText').style.color = '';
        document.getElementById('passwordMatch').innerHTML = '';
        
        // Hide requirements
        document.querySelector('.requirements-card').style.display = 'none';
        
        // Reset requirements list
        resetRequirements();
        
        // Restore button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        
        // Add success animation
        document.querySelector('.security-card').classList.add('password-updated');
        setTimeout(() => {
            document.querySelector('.security-card').classList.remove('password-updated');
        }, 600);
        
    }, 1500);
}

function resetRequirements() {
    const requirements = ['reqLength', 'reqUpper', 'reqLower', 'reqNumber', 'reqSpecial'];
    requirements.forEach(req => {
        document.getElementById(req).innerHTML = `<i class="fas fa-circle me-2 requirement-unmet"></i>${document.getElementById(req).textContent}`;
    });
}

function showAlert(message, type) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type === 'error' ? 'danger' : type} alert-dismissible fade show position-fixed`;
    alertDiv.style.cssText = 'top: 20px; right: 20px; z-index: 1050; min-width: 300px;';
    alertDiv.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-triangle'} me-2"></i>
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 4000);
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('currentUser');
        window.location.href = 'login.html';
    }
}