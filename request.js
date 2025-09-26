document.addEventListener('DOMContentLoaded', function() {
    initializeRequestForm();
    loadRequestHistory();
    updateRequestStats();
});

function initializeRequestForm() {
    // Set current user info if available
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (currentUser) {
        document.getElementById('requesterName').value = currentUser.fullname || '';
    }

    // Form submission
    document.getElementById('requestForm').addEventListener('submit', function(e) {
        e.preventDefault();
        e.stopPropagation();

        if (!this.checkValidity()) {
            this.classList.add('was-validated');
            return;
        }

        submitRequest();
    });

    // Real-time validation
    document.querySelectorAll('.form-control').forEach(input => {
        input.addEventListener('input', function() {
            validateField(this);
        });
    });
}

function submitRequest() {
    const formData = {
        requesterName: document.getElementById('requesterName').value.trim(),
        contactNumber: document.getElementById('contactNumber').value.trim(),
        deliveryAddress: document.getElementById('deliveryAddress').value.trim(),
        urgencyLevel: document.getElementById('urgencyLevel').value,
        familySize: document.getElementById('familySize').value,
        foodCategory: document.getElementById('foodCategory').value,
        foodType: document.getElementById('foodType').value,
        quantityNeeded: document.getElementById('quantityNeeded').value,
        reasonForRequest: document.getElementById('reasonForRequest').value.trim(),
        specialRequirements: document.getElementById('specialRequirements').value.trim(),
        timestamp: new Date().toISOString(),
        status: 'pending',
        requestId: 'REQ-' + Date.now().toString().slice(-6)
    };

    // Show loading state
    const submitBtn = document.querySelector('#requestForm button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Submitting...';
    submitBtn.disabled = true;

    // Simulate API call
    setTimeout(() => {
        // Save to localStorage
        const requests = JSON.parse(localStorage.getItem('foodRequests')) || [];
        formData.id = Date.now().toString();
        requests.unshift(formData);
        localStorage.setItem('foodRequests', JSON.stringify(requests));

        // Update UI
        loadRequestHistory();
        updateRequestStats();
        
        // Show success message
        showAlert('Request submitted successfully! We will contact you within 24 hours.', 'success');
        
        // Reset form
        document.getElementById('requestForm').reset();
        document.getElementById('requestForm').classList.remove('was-validated');
        
        // Restore button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;

        // Update notification badge
        updateNavBadge();
    }, 1500);
}

function loadRequestHistory() {
    const requests = JSON.parse(localStorage.getItem('foodRequests')) || [];
    const requestList = document.getElementById('requestList');
    
    if (requests.length === 0) {
        requestList.innerHTML = `
            <div class="text-center text-muted py-4">
                <i class="fas fa-inbox fa-3x mb-3"></i>
                <p>No requests yet</p>
                <small>Your requests will appear here</small>
            </div>
        `;
        return;
    }

    requestList.innerHTML = requests.slice(0, 5).map(request => `
        <div class="request-item ${'urgency-' + request.urgencyLevel}">
            <div class="d-flex justify-content-between align-items-start mb-2">
                <strong>${request.foodCategory}</strong>
                <span class="badge bg-${getRequestStatusColor(request.status)}">${request.status}</span>
            </div>
            <div class="text-muted small">
                <div>${request.quantityNeeded} servings • ${getUrgencyBadge(request.urgencyLevel)}</div>
                <div>${formatDate(request.timestamp)} • ${request.requestId}</div>
                <div class="mt-1">${request.reasonForRequest.substring(0, 50)}...</div>
            </div>
        </div>
    `).join('');
}

function updateRequestStats() {
    const requests = JSON.parse(localStorage.getItem('foodRequests')) || [];
    
    const pending = requests.filter(req => req.status === 'pending').length;
    const approved = requests.filter(req => req.status === 'approved').length;
    const delivered = requests.filter(req => req.status === 'delivered').length;
    const totalHelped = delivered * 3; // Assuming 3 people per delivery

    document.getElementById('pendingRequests').textContent = pending;
    document.getElementById('approvedRequests').textContent = approved;
    document.getElementById('deliveredRequests').textContent = delivered;
    document.getElementById('totalHelped').textContent = totalHelped;
}

function updateNavBadge() {
    const requests = JSON.parse(localStorage.getItem('foodRequests')) || [];
    const pending = requests.filter(req => req.status === 'pending').length;
    document.getElementById('navRequestBadge').textContent = pending;
}

function getRequestStatusColor(status) {
    const colors = {
        'pending': 'warning',
        'approved': 'info',
        'delivered': 'success',
        'cancelled': 'danger'
    };
    return colors[status] || 'secondary';
}

function getUrgencyBadge(urgency) {
    const badges = {
        'high': '<span class="badge bg-danger">High</span>',
        'medium': '<span class="badge bg-warning">Medium</span>',
        'low': '<span class="badge bg-success">Low</span>'
    };
    return badges[urgency] || '';
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString();
}

function validateField(field) {
    if (field.classList.contains('is-invalid')) {
        field.classList.remove('is-invalid');
    }
}

function showAlert(message, type) {
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} alert-dismissible fade show`;
    alert.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-triangle'} me-2"></i>
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.querySelector('.container').insertBefore(alert, document.querySelector('.page-header'));
    
    setTimeout(() => {
        alert.remove();
    }, 5000);
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('currentUser');
        window.location.href = 'login.html';
    }
}

// Initialize nav badge on load
updateNavBadge();