let currentStep = 1;
let userEmail = '';
let securityAnswer = '';

document.addEventListener('DOMContentLoaded', function() {
    initializeRecoveryForm();
    updateProgressBar();
});

function initializeRecoveryForm() {
    // Step 1: Email form
    document.getElementById('emailForm').addEventListener('submit', function(e) {
        e.preventDefault();
        e.stopPropagation();

        if (!this.checkValidity()) {
            this.classList.add('was-validated');
            return;
        }

        userEmail = document.getElementById('recoveryEmail').value;
        proceedToStep(2);
    });

    // Step 2: Security form
    document.getElementById('securityForm').addEventListener('submit', function(e) {
        e.preventDefault();
        securityAnswer = document.getElementById('securityAnswer').value;
        
        if (validateSecurityAnswer()) {
            proceedToStep(3);
        } else {
            showAlert('Security answer is incorrect. Please try again.', 'error');
        }
    });

    // Step 3: Password reset form
    document.getElementById('passwordResetForm').addEventListener('submit', function(e) {
        e.preventDefault();
        e.stopPropagation();

        if (!this.checkValidity()) {
            this.classList.add('was-validated');
            return;
        }

        resetPassword();
    });

    // Password strength indicator
    document.getElementById('newPasswordReset').addEventListener('input', function() {
        checkPasswordStrength(this.value, 'reset');
    });
}

function proceedToStep(step) {
    // Hide current step
    document.getElementById(`step${currentStep}`).classList.remove('active');
    document.querySelector(`.step[data-step="${currentStep}"]`).classList.remove('active');
    
    // Show next step
    currentStep = step;
    document.getElementById(`step${currentStep}`).classList.add('active');
    document.querySelector(`.step[data-step="${currentStep}"]`).classList.add('active');
    
    // Mark previous step as completed
    for (let i = 1; i < currentStep; i++) {
        document.querySelector(`.step[data-step="${i}"]`).classList.add('completed');
    }
    
    updateProgressBar();
    
    // Add animation to step circle
    const currentStepCircle = document.querySelector(`.step[data-step="${currentStep}"] .step-circle`);
    currentStepCircle.classList.add('completed');
}

function previousStep() {
    if (currentStep > 1) {
        proceedToStep(currentStep - 1);
    }
}

function updateProgressBar() {
    const progress = ((currentStep - 1) / 3) * 100;
    document.getElementById('progressBar').style.width = `${progress}%`;
}

function validateSecurityAnswer() {
    // Simulate security answer validation
    // In real app, this would check against user's stored security answer
    const validAnswers = ['fluffy', 'buddy', 'max', 'charlie', 'lucy'];
    return validAnswers.includes(securityAnswer.toLowerCase());
}

function checkPasswordStrength(password, type = 'reset') {
    const strengthFill = document.getElementById(`${type}StrengthFill`);
    const strengthText = document.getElementById(`${type}StrengthText`);
    
    let strength = 0;
    
    // Check criteria
    if (password.length >= 6) strength += 25;
    if (/[A-Z]/.test(password)) strength += 25;
    if (/[a-z]/.test(password)) strength += 25;
    if (/[0-9]/.test(password)) strength += 15;
    if (/[^A-Za-z0-9]/.test(password)) strength += 10;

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

function resetPassword() {
    const newPassword = document.getElementById('newPasswordReset').value;
    const confirmPassword = document.getElementById('confirmPasswordReset').value;
    
    if (newPassword !== confirmPassword) {
        showAlert('Passwords do not match.', 'error');
        return;
    }
    
    // Show loading state
    const submitBtn = document.querySelector('#passwordResetForm button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Resetting...';
    submitBtn.disabled = true;
    
    // Simulate API call
    setTimeout(() => {
        // Update user password in localStorage (in real app, this would be server-side)
        const users = JSON.parse(localStorage.getItem('foodbankUsers')) || [];
        const userIndex = users.findIndex(user => user.email === userEmail);
        
        if (userIndex !== -1) {
            users[userIndex].password = newPassword; // Note: Hash in real app!
            users[userIndex].passwordUpdated = new Date().toISOString();
            localStorage.setItem('foodbankUsers', JSON.stringify(users));
        }
        
        // Show success
        document.getElementById('successEmail').textContent = userEmail;
        document.getElementById('successTime').textContent = new Date().toLocaleString();
        proceedToStep(4); // Success step
        
    }, 2000);
}

function showAlert(message, type) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type === 'error' ? 'danger' : type} alert-dismissible fade show`;
    alertDiv.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-triangle'} me-2"></i>
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.querySelector('.recovery-card .card-body').insertBefore(alertDiv, document.querySelector('.recovery-step.active'));
    
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 4000);
}