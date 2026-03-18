// Offline Feedback Collector - Mock API Implementation
// Uses localStorage for data persistence

const API_BASE = 'http://localhost:8081/api';
let mockFeedback = [];
let nextFeedbackId = 1;
let selectedRating = 5;

// ============ Mock Data Initialization ============
function initializeMockData() {
    const stored = localStorage.getItem('feedbackCollector_mockData');
    if (stored) {
        const data = JSON.parse(stored);
        mockFeedback = data.feedback || [];
        nextFeedbackId = data.nextId || 1;
    } else {
        createSampleData();
    }
    saveMockData();
}

function createSampleData() {
    mockFeedback = [
        {
            id: nextFeedbackId++,
            name: "Alice Johnson",
            rating: 5,
            comment: "Excellent service! Very satisfied with the experience.",
            timestamp: new Date().getTime() - 86400000
        },
        {
            id: nextFeedbackId++,
            name: "Bob Smith",
            rating: 4,
            comment: "Great job! Could improve wait times a bit.",
            timestamp: new Date().getTime() - 72000000
        },
        {
            id: nextFeedbackId++,
            name: "Carol White",
            rating: 5,
            comment: "Outstanding! Exceeded my expectations.",
            timestamp: new Date().getTime() - 57600000
        },
        {
            id: nextFeedbackId++,
            name: "David Brown",
            rating: 3,
            comment: "It was okay. Some areas could be improved.",
            timestamp: new Date().getTime() - 43200000
        },
        {
            id: nextFeedbackId++,
            name: "Emma Davis",
            rating: 4,
            comment: "Very good! Staff was helpful and courteous.",
            timestamp: new Date().getTime() - 28800000
        }
    ];
}

function saveMockData() {
    const data = {
        feedback: mockFeedback,
        nextId: nextFeedbackId
    };
    localStorage.setItem('feedbackCollector_mockData', JSON.stringify(data));
}

// ============ Mock API Functions ============
async function mockFetchAllFeedback() {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                ok: true,
                json: () => Promise.resolve(mockFeedback)
            });
        }, 100);
    });
}

async function mockSubmitFeedback(name, rating, comment) {
    return new Promise((resolve) => {
        setTimeout(() => {
            const newFeedback = {
                id: nextFeedbackId++,
                name,
                rating: parseInt(rating),
                comment,
                timestamp: new Date().getTime()
            };
            mockFeedback.push(newFeedback);
            saveMockData();
            resolve({ ok: true, json: () => Promise.resolve({ success: true, id: newFeedback.id }) });
        }, 200);
    });
}

async function mockDeleteFeedback(id) {
    return new Promise((resolve) => {
        setTimeout(() => {
            const index = mockFeedback.findIndex(f => f.id === id);
            if (index >= 0) {
                mockFeedback.splice(index, 1);
                saveMockData();
                resolve({ ok: true });
            } else {
                resolve({ ok: false });
            }
        }, 150);
    });
}

async function mockGetStatistics() {
    return new Promise((resolve) => {
        setTimeout(() => {
            if (mockFeedback.length === 0) {
                resolve({
                    ok: true,
                    json: () => Promise.resolve({
                        total: 0,
                        averageRating: 0,
                        distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
                    })
                });
                return;
            }

            const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
            let sum = 0;

            mockFeedback.forEach(f => {
                distribution[f.rating]++;
                sum += f.rating;
            });

            const average = (sum / mockFeedback.length).toFixed(2);

            resolve({
                ok: true,
                json: () => Promise.resolve({
                    total: mockFeedback.length,
                    averageRating: parseFloat(average),
                    distribution
                })
            });
        }, 100);
    });
}

// ============ Override Fetch ============
const originalFetch = window.fetch;
window.fetch = async function(url, options = {}) {
    if (url.startsWith(API_BASE)) {
        const path = url.replace(API_BASE, '');
        const method = options.method || 'GET';

        if (path === '/feedback' && method === 'GET') {
            return await mockFetchAllFeedback();
        } else if (path === '/feedback' && method === 'POST') {
            const body = JSON.parse(options.body);
            return await mockSubmitFeedback(body.name, body.rating, body.comment);
        } else if (path.match(/^\/feedback\/\d+$/) && method === 'DELETE') {
            const id = parseInt(path.split('/')[2]);
            return await mockDeleteFeedback(id);
        } else if (path === '/statistics') {
            return await mockGetStatistics();
        }
    }

    return originalFetch(url, options);
};

// ============ Initialization ============
document.addEventListener('DOMContentLoaded', () => {
    initializeMockData();
    initEventListeners();
    updateDashboard();
});

function initEventListeners() {
    // Menu Navigation
    document.querySelectorAll('.menu-item').forEach(item => {
        item.addEventListener('click', handleMenuClick);
    });

    // Rating Selector
    document.querySelectorAll('.star-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.star-btn').forEach(b => b.classList.remove('selected'));
            e.target.classList.add('selected');
            selectedRating = e.target.dataset.rating;
            document.getElementById('feedbackRating').value = selectedRating;
        });
    });

    // Set initial rating
    document.querySelector('[data-rating="5"]').classList.add('selected');

    // Form Buttons
    document.getElementById('submitBtn').addEventListener('click', submitFeedback);
    document.getElementById('clearBtn').addEventListener('click', clearForm);
    document.getElementById('exportBtn').addEventListener('click', exportFeedback);
}

// ============ Navigation ============
function handleMenuClick(e) {
    const page = e.currentTarget.dataset.page;
    navigateToPage(page);

    // Update active menu item
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('active');
    });
    e.currentTarget.classList.add('active');
}

function navigateToPage(pageName) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });

    // Show selected page
    const page = document.getElementById(pageName);
    if (page) {
        page.classList.add('active');
        document.getElementById('pageTitle').textContent = getTitleForPage(pageName);

        // Load page-specific data
        switch(pageName) {
            case 'dashboard':
                updateDashboard();
                break;
            case 'view':
                loadResponsesList();
                break;
            case 'statistics':
                loadStatistics();
                break;
        }
    }
}

function getTitleForPage(page) {
    const titles = {
        'dashboard': 'Dashboard',
        'submit': 'Submit Feedback',
        'view': 'View Responses',
        'statistics': 'Statistics',
        'help': 'Help & Guide'
    };
    return titles[page] || 'Page';
}

// ============ Dashboard ============
async function updateDashboard() {
    try {
        const response = await fetch(`${API_BASE}/statistics`);
        const stats = await response.json();

        document.getElementById('statTotal').textContent = mockFeedback.length;
        document.getElementById('statAverage').textContent = stats.averageRating.toFixed(1);
        document.getElementById('stat5Star').textContent = stats.distribution[5] || 0;
        document.getElementById('statLowStar').textContent = (stats.distribution[1] || 0) + (stats.distribution[2] || 0);

        // Recent feedback - Show only high ratings (4-5 stars)
        const dashboardList = document.getElementById('dashboardList');
        const highRatings = mockFeedback.filter(f => f.rating >= 4).slice(-5).reverse();

        if (highRatings.length === 0) {
            dashboardList.innerHTML = '<p class="empty-state">No high-rated feedback yet. Keep collecting feedback!</p>';
            return;
        }

        dashboardList.innerHTML = highRatings.map(f => `
            <div class="feedback-card">
                <div class="feedback-content">
                    <div class="feedback-name">${f.name}</div>
                    <div class="feedback-rating">${'⭐'.repeat(f.rating)}</div>
                    <div class="feedback-comment">${f.comment}</div>
                </div>
                <div class="feedback-action">
                    <button class="btn-delete" onclick="deleteFeedback(${f.id})">Delete</button>
                </div>
            </div>
        `).join('');

        updateLastUpdate();
    } catch (error) {
        console.error('Error updating dashboard:', error);
    }
}

// ============ Submit Feedback ============
async function submitFeedback() {
    const name = document.getElementById('feedbackName').value.trim();
    const rating = document.getElementById('feedbackRating').value;
    const comment = document.getElementById('feedbackComment').value.trim();

    if (!name) {
        showNotification('Please enter your name', 'error');
        return;
    }

    if (!comment) {
        showNotification('Please enter your feedback', 'error');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/feedback`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, rating: parseInt(rating), comment })
        });

        if (response.ok) {
            showNotification(`Thank you ${name}! Your feedback has been recorded.`, 'success');
            clearForm();
            await updateDashboard();
            navigateToPage('dashboard');
        }
    } catch (error) {
        console.error('Error submitting feedback:', error);
        showNotification('Error submitting feedback', 'error');
    }
}

function clearForm() {
    document.getElementById('feedbackName').value = '';
    document.getElementById('feedbackComment').value = '';
    document.getElementById('feedbackRating').value = '5';
    document.querySelectorAll('.star-btn').forEach(b => b.classList.remove('selected'));
    document.querySelector('[data-rating="5"]').classList.add('selected');
    selectedRating = 5;
}

// ============ View Responses ============
async function loadResponsesList() {
    const responsesList = document.getElementById('responsesList');

    if (mockFeedback.length === 0) {
        responsesList.innerHTML = '<p class="empty-state">No feedback responses yet.</p>';
        return;
    }

    responsesList.innerHTML = mockFeedback.map(f => `
        <div class="response-item">
            <div class="response-content">
                <div class="response-name">${f.name}</div>
                <div class="response-rating">${'⭐'.repeat(f.rating)}</div>
                <div class="response-comment">${f.comment}</div>
                <small style="color: var(--text-light);">${new Date(f.timestamp).toLocaleString()}</small>
            </div>
            <div class="feedback-action">
                <button class="btn-delete" onclick="deleteFeedback(${f.id})">Delete</button>
            </div>
        </div>
    `).join('');

    updateLastUpdate();
}

async function deleteFeedback(id) {
    if (!confirm('Delete this feedback?')) return;

    try {
        const response = await fetch(`${API_BASE}/feedback/${id}`, { method: 'DELETE' });
        if (response.ok) {
            showNotification('Feedback deleted', 'success');
            mockFeedback = mockFeedback.filter(f => f.id !== id);
            saveMockData();
            await updateDashboard();
            await loadResponsesList();
            await loadStatistics();
        }
    } catch (error) {
        console.error('Error deleting feedback:', error);
        showNotification('Error deleting feedback', 'error');
    }
}

// ============ Statistics ============
async function loadStatistics() {
    try {
        const response = await fetch(`${API_BASE}/statistics`);
        const stats = await response.json();

        if (stats.total === 0) {
            document.querySelector('.stats-container').innerHTML = '<p class="empty-state" style="grid-column: 1/-1;">No feedback data yet.</p>';
            return;
        }

        // Overall stats
        document.getElementById('statsTotal').textContent = stats.total;
        document.getElementById('statsAverage').textContent = stats.averageRating.toFixed(2);

        const ratings = mockFeedback.map(f => f.rating);
        document.getElementById('statsHighest').textContent = Math.max(...ratings) + ' ⭐';
        document.getElementById('statsLowest').textContent = Math.min(...ratings) + ' ⭐';

        // Rating distribution
        const distDiv = document.getElementById('ratingDistribution');
        const maxCount = Math.max(...Object.values(stats.distribution));

        distDiv.innerHTML = [5, 4, 3, 2, 1].map(rating => {
            const count = stats.distribution[rating] || 0;
            const percentage = maxCount > 0 ? (count / maxCount * 100) : 0;
            return `
                <div class="rating-item">
                    <div class="rating-label">${rating} ⭐</div>
                    <div class="rating-bar">
                        <div class="rating-bar-fill" style="width: ${percentage}%">
                            ${count > 0 ? count : ''}
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        // Satisfaction bars
        Object.keys(stats.distribution).forEach(rating => {
            const count = stats.distribution[rating] || 0;
            const percentage = stats.total > 0 ? (count / stats.total * 100) : 0;
            document.getElementById(`bar${rating}`).style.width = percentage + '%';
            document.getElementById(`count${rating}`).textContent = count;
        });

        updateLastUpdate();
    } catch (error) {
        console.error('Error loading statistics:', error);
    }
}

// ============ Export Feedback ============
function exportFeedback() {
    if (mockFeedback.length === 0) {
        showNotification('No feedback to export', 'error');
        return;
    }

    let content = '';
    mockFeedback.forEach(f => {
        content += `Name: ${f.name}\nRating: ${f.rating}\nComment: ${f.comment}\n---\n`;
    });

    const file = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'feedback.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showNotification('Feedback exported as feedback.txt', 'success');
}

// ============ Notifications ============
function showNotification(message, type = 'info') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification show ${type}`;

    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

function updateLastUpdate() {
    const now = new Date().toLocaleTimeString();
    document.getElementById('lastUpdate').textContent = `Last updated: ${now}`;
}

// ============ Initialize ============
console.log('Offline Feedback Collector loaded successfully!');
console.log('Using mock data mode - no backend required');
console.log('Sample feedback is pre-loaded for demonstration');
