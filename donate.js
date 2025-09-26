document.addEventListener('DOMContentLoaded', function() {
    initializeDonationForm();
    loadDonationHistory();
    updateStats();
});

function initializeDonationForm() {
    // Set minimum date for expiry date (today)
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('expiryDate').min = today;
    
    // Set default time to next hour
    const nextHour = new Date();
    nextHour.setHours(nextHour.getHours() + 1);
    document.getElementById('preferredTime').value = 
        nextHour.getHours().toString().padStart(2, '0') + ':00';

    // Form submission
    document.getElementById('donationForm').addEventListener('submit', function(e) {
        e.preventDefault();
        e.stopPropagation();

        if (!this.checkValidity()) {
            this.classList.add('was-validated');
            return;
        }

        submitDonation();
    });
}

function submitDonation() {
    const formData = {
        category: document.getElementById('foodCategory').value,
        type: document.getElementById('foodType').value,
        description: document.getElementById('foodDescription').value,
        quantity: document.getElementById('quantity').value,
        unit: document.getElementById('unit').value,
        expiryDate: document.getElementById('expiryDate').value,
        preferredTime: document.getElementById('preferredTime').value,
        pickupAddress: document.getElementById('pickupAddress').value,
        instructions: document.getElementById('specialInstructions').value,
        timestamp: new Date().toISOString(),
        status: 'pending'
    };

    // Show loading state
    const submitBtn = document.querySelector('#donationForm button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Submitting...';
    submitBtn.disabled = true;

    // Simulate API call
    setTimeout(() => {
        // Save to localStorage
        const donations = JSON.parse(localStorage.getItem('foodDonations')) || [];
        formData.id = Date.now().toString();
        donations.unshift(formData);
        localStorage.setItem('foodDonations', JSON.stringify(donations));

        // Update UI
        loadDonationHistory();
        updateStats();
        
        // Show success message
        showAlert('Donation submitted successfully! Our team will contact you soon.', 'success');
        
        // Reset form
        document.getElementById('donationForm').reset();
        document.getElementById('donationForm').classList.remove('was-validated');
        
        // Restore button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }, 1500);
}

function loadDonationHistory() {
    const donations = JSON.parse(localStorage.getItem('foodDonations')) || [];
    const donationList = document.getElementById('donationList');
    
    if (donations.length === 0) {
        donationList.innerHTML = `
            <div class="text-center text-muted py-4">
                <i class="fas fa-inbox fa-3x mb-3"></i>
                <p>No donations yet</p>
            </div>
        `;
        return;
    }

    donationList.innerHTML = donations.slice(0, 5).map(donation => `
        <div class="donation-item">
            <div class="d-flex justify-content-between align-items-start mb-2">
                <strong class="text-success">${donation.description}</strong>
                <span class="badge bg-${getStatusColor(donation.status)}">${donation.status}</span>
            </div>
            <div class="text-muted small">
                <div>${donation.quantity} ${donation.unit} • ${formatDate(donation.timestamp)}</div>
                <div>${donation.category} • ${donation.type}</div>
            </div>
        </div>
    `).join('');
}

function updateStats() {
    const donations = JSON.parse(localStorage.getItem('foodDonations')) || [];
    
    document.getElementById('totalDonations').textContent = donations.length;
    document.getElementById('peopleHelped').textContent = Math.floor(donations.length * 3.5);
    document.getElementById('impactScore').textContent = donations.length * 10;
    document.getElementById('mealsProvided').textContent = `${donations.length * 4} meals provided`;
    document.getElementById('familiesHelped').textContent = `${Math.floor(donations.length * 1.2)} families helped`;
}

function getStatusColor(status) {
    const colors = {
        'pending': 'warning',
        'approved': 'info',
        'collected': 'success',
        'cancelled': 'danger'
    };
    return colors[status] || 'secondary';
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString();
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