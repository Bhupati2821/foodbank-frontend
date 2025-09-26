// Notifications Management System
document.addEventListener('DOMContentLoaded', function() {
    initializeNotifications();
    setupEventListeners();
    loadRequests();
});

let requests = [];
let autoRefreshInterval;

function initializeNotifications() {
    // Load requests from localStorage or create sample data
    requests = JSON.parse(localStorage.getItem('foodRequests')) || [];
    
    if (requests.length === 0) {
        createSampleRequests();
    }
    
    // Start auto-refresh if enabled
    startAutoRefresh();
}

function setupEventListeners() {
    // Filter buttons
    document.querySelectorAll('[data-filter]').forEach(btn => {
        btn.addEventListener('click', function() {
            // Update active state
            document.querySelectorAll('[data-filter]').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Apply filter
            filterRequests(this.getAttribute('data-filter'));
        });
    });
    
    // Auto-refresh toggle
    document.getElementById('autoRefresh').addEventListener('change', function() {
        if (this.checked) {
            startAutoRefresh();
        } else {
            stopAutoRefresh();
        }
    });
}

function loadRequests(filter = 'all') {
    updateStats();
    displayRequests(filter);
    updateNavBadge();
}

function createSampleRequests() {
    const sampleRequests = [
        {
            id: 'REQ-' + Date.now(),
            requesterName: 'Ravi Kumar',
            contactNumber: '+91 9876543210',
            deliveryAddress: '123 Main Street, Hyderabad, Telangana',
            urgencyLevel: 'high',
            familySize: '4',
            foodCategory: 'Grains & Cereals',
            foodType: 'Vegetarian',
            quantityNeeded: '5',
            reasonForRequest: 'Lost job due to pandemic, need food for family',
            specialRequirements: 'No allergies, prefer vegetarian food',
            timestamp: new Date().toISOString(),
            status: 'pending',
            read: false
        },
        {
            id: 'REQ-' + (Date.now() + 1),
            requesterName: 'Anita Sharma',
            contactNumber: '+91 8765432109',
            deliveryAddress: '456 Gandhi Road, Vijayawada, Andhra Pradesh',
            urgencyLevel: 'medium',
            familySize: '3',
            foodCategory: 'Ready-to-Eat Meals',
            foodType: 'No Preference',
            quantityNeeded: '3',
            reasonForRequest: 'Elderly parents living alone need assistance',
            specialRequirements: 'Soft food for elderly',
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
            status: 'pending',
            read: true
        },
        {
            id: 'REQ-' + (Date.now() + 2),
            requesterName: 'Suresh Reddy',
            contactNumber: '+91 7654321098',
            deliveryAddress: '789 Temple Street, Guntur, Andhra Pradesh',
            urgencyLevel: 'low',
            familySize: '2',
            foodCategory: 'Any Available Food',
            foodType: 'Vegetarian',
            quantityNeeded: '2',
            reasonForRequest: 'Temporary financial difficulties',
            specialRequirements: 'None',
            timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
            status: 'approved',
            read: true,
            donorResponse: {
                donorName: 'You',
                pickupLocation: 'Your location',
                deliveryTime: '15:00',
                contactNumber: '+91 9998887776'
            }
        }
    ];
    
    requests = sampleRequests;
    localStorage.setItem('foodRequests', JSON.stringify(requests));
}

function displayRequests(filter = 'all') {
    const requestsList = document.getElementById('requestsList');
    const emptyState = document.getElementById('emptyState');
    
    let filteredRequests = requests;
    
    if (filter !== 'all') {
        filteredRequests = requests.filter(req => req.status === filter);
    }
    
    if (filteredRequests.length === 0) {
        requestsList.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }
    
    requestsList.style.display = 'block';
    emptyState.style.display = 'none';
    
    requestsList.innerHTML = filteredRequests.map(request => `
        <div class="request-item ${request.status} ${request.read ? '' : 'new-request'}" data-request-id="${request.id}">
            <div class="request-header d-flex justify-content-between align-items-center">
                <div>
                    <h5 class="mb-1">${request.requesterName}</h5>
                    <div class="d-flex align-items-center gap-3">
                        <span class="badge ${'urgency-' + request.urgencyLevel}">${request.urgencyLevel.toUpperCase()}</span>
                        <span class="badge bg-${getStatusColor(request.status)}">
                            <span class="status-dot status-${request.status}"></span>
                            ${request.status.toUpperCase()}
                        </span>
                        <small class="text-muted">${formatRelativeTime(request.timestamp)}</small>
                    </div>
                </div>
                <div class="request-id">${request.id}</div>
            </div>
            
            <div class="request-body">
                <div class="row">
                    <div class="col-md-6">
                        <p><strong>Food Needed:</strong> ${request.foodCategory}</p>
                        <p><strong>Quantity:</strong> ${request.quantityNeeded} servings</p>
                        <p><strong>Family Size:</strong> ${request.familySize} people</p>
                    </div>
                    <div class="col-md-6">
                        <p><strong>Location:</strong> ${request.deliveryAddress.split(',')[0]}</p>
                        <p><strong>Contact:</strong> ${request.contactNumber}</p>
                        <p><strong>Type:</strong> ${request.foodType}</p>
                    </div>
                </div>
                <div class="mt-3">
                    <p><strong>Reason:</strong> ${request.reasonForRequest}</p>
                    ${request.specialRequirements ? `<p><strong>Special Requirements:</strong> ${request.specialRequirements}</p>` : ''}
                </div>
            </div>
            
            <div class="request-footer">
                <div class="d-flex justify-content-between align-items-center request-actions">
                    ${request.status === 'pending' ? `
                        <div>
                            <button class="btn btn-success btn-action me-2" onclick="acceptRequest('${request.id}')">
                                <i class="fas fa-check me-1"></i>Accept
                            </button>
                            <button class="btn btn-danger btn-action" onclick="rejectRequest('${request.id}')">
                                <i class="fas fa-times me-1"></i>Reject
                            </button>
                        </div>
                    ` : ''}
                    
                    ${request.status === 'approved' ? `
                        <div>
                            <button class="btn btn-info btn-action me-2" onclick="provideDonorDetails('${request.id}')">
                                <i class="fas fa-truck me-1"></i>Delivery Details
                            </button>
                            <button class="btn btn-success btn-action" onclick="markAsDelivered('${request.id}')">
                                <i class="fas fa-check-circle me-1"></i>Mark Delivered
                            </button>
                        </div>
                    ` : ''}
                    
                    ${request.status === 'delivered' ? `
                        <div class="text-success">
                            <i class="fas fa-check-circle me-1"></i>Successfully delivered
                        </div>
                    ` : ''}
                    
                    <div class="request-meta">
                        <small class="text-muted">Requested: ${formatDate(request.timestamp)}</small>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

function filterRequests(filter) {
    displayRequests(filter);
}

function acceptRequest(requestId) {
    const request = requests.find(req => req.id === requestId);
    if (request) {
        request.status = 'approved';
        request.read = true;
        localStorage.setItem('foodRequests', JSON.stringify(requests));
        showAlert(`Request from ${request.requesterName} accepted!`, 'success');
        loadRequests();
        provideDonorDetails(requestId);
    }
}

function rejectRequest(requestId) {
    const request = requests.find(req => req.id === requestId);
    if (request) {
        request.status = 'cancelled';
        request.read = true;
        localStorage.setItem('foodRequests', JSON.stringify(requests));
        showAlert(`Request from ${request.requesterName} rejected.`, 'info');
        loadRequests();
    }
}

function provideDonorDetails(requestId) {
    const request = requests.find(req => req.id === requestId);
    if (!request) return;

    // Create modal for donor details
    const modalHtml = `
        <div class="modal fade" id="donorModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Provide Delivery Details for ${request.requesterName}</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <form id="donorForm" class="donor-form">
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="mb-3">
                                        <label class="form-label">Pickup Location</label>
                                        <input type="text" class="form-control" id="pickupLocation" required>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="mb-3">
                                        <label class="form-label">Preferred Delivery Time</label>
                                        <input type="time" class="form-control" id="deliveryTime" required>
                                    </div>
                                </div>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Your Contact Number</label>
                                <input type="tel" class="form-control" id="donorContact" required>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Additional Notes</label>
                                <textarea class="form-control" id="donorNotes" rows="3"></textarea>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-primary" onclick="submitDonorDetails('${requestId}')">Send Details</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Add modal to page
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    const modal = new bootstrap.Modal(document.getElementById('donorModal'));
    modal.show();

    // Clean up modal after hide
    document.getElementById('donorModal').addEventListener('hidden.bs.modal', function() {
        this.remove();
    });
}

function submitDonorDetails(requestId) {
    const request = requests.find(req => req.id === requestId);
    if (request) {
        request.donorResponse = {
            donorName: 'You',
            pickupLocation: document.getElementById('pickupLocation').value,
            deliveryTime: document.getElementById('deliveryTime').value,
            contactNumber: document.getElementById('donorContact').value,
            notes: document.getElementById('donorNotes').value,
            providedAt: new Date().toISOString()
        };
        
        localStorage.setItem('foodRequests', JSON.stringify(requests));
        bootstrap.Modal.getInstance(document.getElementById('donorModal')).hide();
        showAlert('Delivery details sent to requester!', 'success');
        loadRequests();
    }
}

function markAsDelivered(requestId) {
    const request = requests.find(req => req.id === requestId);
    if (request) {
        request.status = 'delivered';
        request.deliveredAt = new Date().toISOString();
        localStorage.setItem('foodRequests', JSON.stringify(requests));
        showAlert(`Request marked as delivered! Thank you for helping ${request.requesterName}.`, 'success');
        loadRequests();
    }
}

function updateStats() {
    const pending = requests.filter(req => req.status === 'pending').length;
    const approved = requests.filter(req => req.status === 'approved').length;
    const delivered = requests.filter(req => req.status === 'delivered').length;
    const total = requests.length;

    document.getElementById('pendingCount').textContent = pending;
    document.getElementById('approvedCount').textContent = approved;
    document.getElementById('deliveredCount').textContent = delivered;
    document.getElementById('totalCount').textContent = total;
}

function updateNavBadge() {
    const pending = requests.filter(req => req.status === 'pending').length;
    document.getElementById('navNotificationBadge').textContent = pending;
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
    
    return formatDate(timestamp);
}

function formatDate(timestamp) {
    return new Date(timestamp).toLocaleDateString();
}

function startAutoRefresh() {
    autoRefreshInterval = setInterval(() => {
        if (document.getElementById('autoRefresh').checked) {
            loadRequests();
        }
    }, 30000); // Refresh every 30 seconds
}

function stopAutoRefresh() {
    if (autoRefreshInterval) {
        clearInterval(autoRefreshInterval);
    }
}

function markAllAsRead() {
    requests.forEach(req => req.read = true);
    localStorage.setItem('foodRequests', JSON.stringify(requests));
    loadRequests();
    showAlert('All requests marked as read.', 'info');
}

function exportRequests() {
    // Simple export functionality
    const dataStr = JSON.stringify(requests, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'food-requests-export.json';
    link.click();
    showAlert('Requests exported successfully!', 'success');
}

function refreshRequests() {
    loadRequests();
    showAlert('Requests list refreshed!', 'info');
}

function loadSampleRequests() {
    createSampleRequests();
    loadRequests();
    showAlert('Sample requests loaded!', 'success');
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