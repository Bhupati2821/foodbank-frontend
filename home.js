// Dashboard functionality
document.addEventListener('DOMContentLoaded', function() {
    loadDashboardData();
    updateNotificationBadge();
});

function loadDashboardData() {
    // Load activities
    const activities = [
        { type: 'donation', text: 'You donated 5kg of rice', time: '2 hours ago' },
        { type: 'request', text: 'New food request from John', time: '4 hours ago' },
        { type: 'completion', text: 'Request completed successfully', time: '1 day ago' }
    ];
    
    const activityList = document.getElementById('activityList');
    activityList.innerHTML = activities.map(activity => `
        <div class="activity-item d-flex align-items-center mb-3 p-3 border rounded">
            <i class="fas fa-${getActivityIcon(activity.type)} me-3 text-${getActivityColor(activity.type)}"></i>
            <div class="flex-grow-1">
                <p class="mb-1">${activity.text}</p>
                <small class="text-muted">${activity.time}</small>
            </div>
        </div>
    `).join('');
}

function getActivityIcon(type) {
    const icons = {
        'donation': 'gift',
        'request': 'bell',
        'completion': 'check-circle'
    };
    return icons[type] || 'info-circle';
}

function getActivityColor(type) {
    const colors = {
        'donation': 'success',
        'request': 'warning',
        'completion': 'info'
    };
    return colors[type] || 'secondary';
}

function updateNotificationBadge() {
    // Update notification count
    const badge = document.getElementById('notificationBadge');
    const count = Math.floor(Math.random() * 5) + 1; // Simulated count
    badge.textContent = count;
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('currentUser');
        window.location.href = 'login.html';
    }
}