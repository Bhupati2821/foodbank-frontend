let sessionStartTime = new Date();
let accounts = [];

document.addEventListener('DOMContentLoaded', function() {
    initializeMultiUser();
    loadCurrentUser();
    updateSessionTimer();
});

function initializeMultiUser() {
    // Load accounts from localStorage or create demo accounts
    accounts = JSON.parse(localStorage.getItem('multiUserAccounts')) || createDemoAccounts();
    localStorage.setItem('multiUserAccounts', JSON.stringify(accounts));
    
    // Update session timer every minute
    setInterval(updateSessionTimer, 60000);
}

function createDemoAccounts() {
    return [
        {
            id: 'admin',
            name: 'Admin User',
            email: 'admin@foodbank.com',
            role: 'Administrator',
            type: 'admin',
            avatar: 'crown',
            since: '2024',
            status: 'online',
            stats: {
                donations: 0,
                requests: 0,
                access: 'Full'
            }
        },
        {
            id: 'donor',
            name: 'Food Donor',
            email: 'donor@foodbank.com',
            role: 'Gold Donor',
            type: 'donor',
            avatar: 'hand-holding-heart',
            since: '2024',
            status: 'online',
            stats: {
                donations: 12,
                requests: 0,
                level: 'Gold'
            }
        },
        {
            id: 'recipient',
            name: 'Food Recipient',
            email: 'recipient@foodbank.com',
            role: 'Active Member',
            type: 'recipient',
            avatar: 'hands-helping',
            since: '2024',
            status: 'online',
            stats: {
                donations: 0,
                requests: 8,
                status: 'Active'
            }
        }
    ];
}

function loadCurrentUser() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser')) || getDefaultUser();
    
    document.getElementById('currentUserName').textContent = currentUser.fullName || 'Current User';
    document.getElementById('currentUserEmail').textContent = currentUser.email || 'user@example.com';
    document.getElementById('currentUserRole').textContent = currentUser.role || 'Member';
    document.getElementById('currentUserSince').textContent = `Since ${currentUser.memberSince || '2024'}`;
}

function getDefaultUser() {
    return {
        fullName: 'Current User',
        email: 'user@example.com',
        role: 'Member',
        memberSince: '2024'
    };
}

function updateSessionTimer() {
    const now = new Date();
    const diff = now - sessionStartTime;
    const minutes = Math.floor(diff / 60000);
    
    let durationText = '';
    if (minutes < 1) {
        durationText = 'Just started';
    } else if (minutes < 60) {
        durationText = `${minutes} minute${minutes !== 1 ? 's' : ''}`;
    } else {
        const hours = Math.floor(minutes / 60);
        durationText = `${hours} hour${hours !== 1 ? 's' : ''}`;
    }
    
    document.getElementById('sessionDuration').textContent = durationText;
}

function switchToAccount(accountType) {
    const account = accounts.find(acc => acc.id === accountType);
    
    if (!account) {
        showAlert('Account not found.', 'error');
        return;
    }
    
    // Show loading state on the button
    const button = event.target;
    const originalText = button.innerHTML;
    button.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Switching...';
    button.disabled = true;
    
    // Add switching animation to the card
    const card = button.closest('.account-card');
    card.classList.add('switching');
    
    // Simulate account switching process
    setTimeout(() => {
        // Update current user session
        const newUser = {
            fullName: account.name,
            email: account.email,
            role: account.role,
            type: account.type,
            memberSince: account.since,
            avatar: account.avatar
        };
        
        localStorage.setItem('currentUser', JSON.stringify(newUser));
        
        // Show success message
        showAlert(`Switched to ${account.name} successfully!`, 'success');
        
        // Reset button state
        button.innerHTML = originalText;
        button.disabled = false;
        card.classList.remove('switching');
        
        // Redirect to home page after a delay
        setTimeout(() => {
            window.location.href = 'home.html';
        }, 1500);
        
    }, 2000);
}

function createNewAccount() {
    showAlert('Redirecting to registration page...', 'info');
    
    setTimeout(() => {
        window.location.href = 'register.html';
    }, 1000);
}

function addExistingAccount() {
    const email = prompt('Enter the email address of the existing account:');
    
    if (email) {
        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showAlert('Please enter a valid email address.', 'error');
            return;
        }
        
        // Check if account already exists
        const existingAccount = accounts.find(acc => acc.email === email);
        if (existingAccount) {
            showAlert('This account is already added.', 'info');
            return;
        }
        
        // Add new account
        const newAccount = {
            id: 'user-' + Date.now(),
            name: 'New User',
            email: email,
            role: 'Member',
            type: 'member',
            avatar: 'user',
            since: new Date().getFullYear().toString(),
            status: 'offline',
            stats: {
                donations: 0,
                requests: 0,
                status: 'New'
            }
        };
        
        accounts.push(newAccount);
        localStorage.setItem('multiUserAccounts', JSON.stringify(accounts));
        
        showAlert('Account added successfully! You can now switch to this account.', 'success');
        
        // Refresh the page to show new account
        setTimeout(() => {
            location.reload();
        }, 2000);
    }
}

function manageAccounts() {
    showAlert('Account management feature coming soon!', 'info');
}

function exportAccounts() {
    const dataStr = JSON.stringify(accounts, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'foodbank-accounts.json';
    link.click();
    
    showAlert('Accounts exported successfully!', 'success');
}

function syncAccounts() {
    const syncBtn = event.target;
    const originalText = syncBtn.innerHTML;
    syncBtn.innerHTML = '<i class="fas fa-sync fa-spin me-1"></i>Syncing...';
    
    setTimeout(() => {
        syncBtn.innerHTML = originalText;
        showAlert('Accounts synchronized successfully!', 'success');
    }, 1500);
}

function logoutAll() {
    if (confirm('Are you sure you want to logout from all accounts? This will clear all session data.')) {
        localStorage.removeItem('currentUser');
        localStorage.removeItem('multiUserAccounts');
        showAlert('Logged out from all accounts. Redirecting to login...', 'info');
        
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
    }
}

function showAlert(message, type) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type === 'error' ? 'danger' : type} alert-dismissible fade show position-fixed`;
    alertDiv.style.cssText = 'top: 20px; right: 20px; z-index: 1050; min-width: 300px;';
    alertDiv.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'} me-2"></i>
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