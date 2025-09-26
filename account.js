// Profile Management System
document.addEventListener('DOMContentLoaded', function() {
    initializeProfile();
    loadUserData();
    loadActivityHistory();
});

let currentUser = null;
let generatedOTP = null;
let isVerified = false;

function initializeProfile() {
    // Load current user from localStorage
    currentUser = JSON.parse(localStorage.getItem('currentUser')) || getDefaultUser();
    
    // Setup form submission
    document.getElementById('profileForm').addEventListener('submit', function(e) {
        e.preventDefault();
        e.stopPropagation();
        
        if (!this.checkValidity()) {
            this.classList.add('was-validated');
            return;
        }
        
        if (!isVerified) {
            showAlert('Please verify your identity with OTP before updating profile.', 'warning');
            return;
        }
        
        updateProfile();
    });
    
    // Real-time validation
    document.querySelectorAll('.form-control').forEach(input => {
        input.addEventListener('input', function() {
            validateField(this);
        });
    });
}

function getDefaultUser() {
    return {
        fullName: 'John Doe',
        email: 'john.doe@example.com',
        mobile: '+91 9876543210',
        location: 'Hyderabad, Telangana',
        address: '123 Main Street, Hyderabad',
        role: 'Food Bank Member',
        donationsCount: 0,
        requestsCount: 0,
        impactScore: 0,
        memberSince: 2024,
        isVerified: true
    };
}

function loadUserData() {
    if (!currentUser) return;
    
    // Populate form fields
    document.getElementById('fullName').value = currentUser.fullName || '';
    document.getElementById('email').value = currentUser.email || '';
    document.getElementById('mobile').value = currentUser.mobile || '';
    document.getElementById('location').value = currentUser.location || '';
    document.getElementById('address').value = currentUser.address || '';
    
    // Update profile overview
    document.getElementById('profileName').textContent = currentUser.fullName || 'User';
    document.getElementById('profileRole').textContent = currentUser.role || 'Member';
    document.getElementById('donationsCount').textContent = currentUser.donationsCount || 0;
    document.getElementById('requestsCount').textContent = currentUser.requestsCount || 0;
    document.getElementById('impactScore').textContent = currentUser.impactScore || 0;
    document.getElementById('memberSince').textContent = currentUser.memberSince || 2024;
    
    isVerified = currentUser.isVerified || false;
}

function sendOTP() {
    const mobile = document.getElementById('mobile').value;
    
    if (!mobile) {
        showAlert('Please enter your mobile number first.', 'warning');
        return;
    }
    
    // Generate random 6-digit OTP
    generatedOTP = Math.floor(100000 + Math.random() * 900000);
    
    // Show OTP section
    document.getElementById('otpSection').style.display = 'block';
    
    // Simulate sending OTP (in real app, this would go to SMS service)
    showAlert(`OTP ${generatedOTP} has been sent to ${mobile}. Use this for verification.`, 'info');
    
    // Auto-hide OTP section after 10 minutes
    setTimeout(() => {
        if (document.getElementById('otpSection').style.display !== 'none') {
            document.getElementById('otpSection').style.display = 'none';
            showAlert('OTP has expired. Please request a new one.', 'warning');
        }
    }, 600000); // 10 minutes
}

function verifyOTP() {
    const enteredOTP = document.getElementById('otpInput').value;
    const message = document.getElementById('otpMessage');
    
    if (!enteredOTP) {
        showAlert('Please enter the OTP.', 'warning');
        return;
    }
    
    if (enteredOTP == generatedOTP) {
        isVerified = true;
        message.innerHTML = '<i class="fas fa-check-circle me-2 text-success"></i>OTP verified successfully!';
        message.className = 'alert alert-success';
        
        // Update user verification status
        currentUser.isVerified = true;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        showAlert('Identity verified successfully! You can now update your profile.', 'success');
    } else {
        message.innerHTML = '<i class="fas fa-times-circle me-2 text-danger"></i>Invalid OTP. Please try again.';
        message.className = 'alert alert-danger';
    }
}

function updateProfile() {
    const formData = {
        fullName: document.getElementById('fullName').value.trim(),
        email: document.getElementById('email').value.trim(),
        mobile: document.getElementById('mobile').value.trim(),
        location: document.getElementById('location').value.trim(),
        address: document.getElementById('address').value.trim(),
        updatedAt: new Date().toISOString()
    };
    
    // Show loading state
    const submitBtn = document.querySelector('#profileForm button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>Updating...';
    submitBtn.disabled = true;
    
    // Simulate API call
    setTimeout(() => {
        // Update user data
        Object.assign(currentUser, formData);
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        // Update UI
        loadUserData();
        
        showAlert('Profile updated successfully!', 'success');
        
        // Reset form state
        document.getElementById('profileForm').classList.remove('was-validated');
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        
        // Reset verification for next update
        isVerified = false;
        document.getElementById('otpSection').style.display = 'none';
        document.getElementById('otpInput').value = '';
        document.getElementById('otpMessage').innerHTML = '';
        
    }, 1500);
}

function resetForm() {
    document.getElementById('profileForm').reset();
    document.getElementById('profileForm').classList.remove('was-validated');
    document.getElementById('otpSection').style.display = 'none';
    document.getElementById('otpInput').value = '';
    document.getElementById('otpMessage').innerHTML = '';
    isVerified = false;
    
    loadUserData(); // Reload original data
    showAlert('Form has been reset to original values.', 'info');
}

function loadActivityHistory() {
    const donations = JSON.parse(localStorage.getItem('foodDonations')) || [];
    const requests = JSON.parse(localStorage.getItem('foodRequests')) || [];
    
    // Update counts
    currentUser.donationsCount = donations.length;
    currentUser.requestsCount = requests.length;
    currentUser.impactScore = donations.length * 10 + requests.length * 5;
    
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    loadUserData(); // Refresh counts
    
    // Load donations list
    const donationsList = document.getElementById('donationsList');
    if (donations.length === 0) {
        donationsList.innerHTML = `
            <div class="text-center text-muted py-4">
                <i class="fas fa-inbox fa-3x mb-3"></i>
                <p>No donations yet</p>
                <a href="donate.html" class="btn btn-outline-success btn-sm">Make your first donation</a>
            </div>
        `;
    } else {
        donationsList.innerHTML = donations.slice(0, 5).map(donation => `
            <div class="activity-item activity-donation">
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <h6 class="mb-1">Donated ${donation.description}</h6>
                        <p class="mb-1 text-muted">${donation.quantity} ${donation.unit} • ${donation.category}</p>
                        <small class="text-muted">${formatRelativeTime(donation.timestamp)}</small>
                    </div>
                    <span class="badge bg-success">${donation.status || 'Completed'}</span>
                </div>
            </div>
        `).join('');
    }
    
    // Load requests list
    const requestsList = document.getElementById('requestsList');
    if (requests.length === 0) {
        requestsList.innerHTML = `
            <div class="text-center text-muted py-4">
                <i class="fas fa-inbox fa-3x mb-3"></i>
                <p>No requests yet</p>
                <a href="request.html" class="btn btn-outline-primary btn-sm">Make your first request</a>
            </div>
        `;
    } else {
        requestsList.innerHTML = requests.slice(0, 5).map(request => `
            <div class="activity-item activity-request">
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <h6 class="mb-1">Requested ${request.foodCategory}</h6>
                        <p class="mb-1 text-muted">${request.quantityNeeded} servings • ${request.urgencyLevel} urgency</p>
                        <small class="text-muted">${formatRelativeTime(request.timestamp)}</small>
                    </div>
                    <span class="badge bg-${getStatusColor(request.status)}">${request.status}</span>
                </div>
            </div>
        `).join('');
    }
}

function validateField(field) {
    if (field.classList.contains('is-invalid')) {
        field.classList.remove('is-invalid');
    }
}

function getStatusColor(status) {
    const colors = {
        'pending': 'warning',
        'approved': 'info',
        'delivered': 'success',
        'cancelled': 'danger'
    };
    return colors[status] || 'secondary';
}

function formatRelativeTime(timestamp) {
    const now = new Date();
    const time = new Date(timestamp);
    const diff = now - time;
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    
    return new Date(timestamp).toLocaleDateString();
}

function showAlert(message, type) {
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
    alert.style.cssText = 'top: 20px; right: 20px; z-index: 1050; min-width: 300px;';
    alert.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'} me-2"></i>
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(alert);
    
    setTimeout(() => {
        if (alert.parentNode) {
            alert.remove();
        }
    }, 4000);
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('currentUser');
        window.location.href = 'login.html';
    }
}