// Workout tracker app
let workouts = [];
let currentFilter = 'all';
let weeklyGoal = 0;

// Load data from localStorage on page load
document.addEventListener('DOMContentLoaded', () => {
    loadFromStorage();
    updateStats();
    displayWorkouts();
    updateGoalDisplay();
});

// Form submission
document.getElementById('workoutForm').addEventListener('submit', (e) => {
    e.preventDefault();
    addWorkout();
});

// Add a new workout
function addWorkout() {
    const workout = {
        id: Date.now(),
        name: document.getElementById('exerciseName').value,
        type: document.getElementById('workoutType').value,
        duration: parseInt(document.getElementById('duration').value),
        calories: parseInt(document.getElementById('calories').value) || 0,
        notes: document.getElementById('notes').value,
        date: new Date().toISOString()
    };

    workouts.unshift(workout);
    saveToStorage();
    updateStats();
    displayWorkouts();
    updateGoalDisplay();

    // Reset form
    document.getElementById('workoutForm').reset();

    // Show success animation
    showNotification('Workout logged successfully! 🎉');
}

// Display workouts
function displayWorkouts() {
    const workoutList = document.getElementById('workoutList');

    let filteredWorkouts = workouts;
    if (currentFilter !== 'all') {
        filteredWorkouts = workouts.filter(w => w.type === currentFilter);
    }

    if (filteredWorkouts.length === 0) {
        workoutList.innerHTML = '<div class="empty-state"><p>No workouts found. Start your fitness journey today!</p></div>';
        return;
    }

    workoutList.innerHTML = filteredWorkouts.map(workout => `
        <div class="workout-card" data-type="${workout.type}">
            <div class="workout-header">
                <div class="workout-title">
                    <h3>${workout.name}</h3>
                    <span class="workout-type ${workout.type}">${getTypeIcon(workout.type)} ${workout.type}</span>
                </div>
                <button class="btn-delete" onclick="deleteWorkout(${workout.id})">Delete</button>
            </div>

            <div class="workout-details">
                <div class="detail-item">
                    <strong>⏱️ Duration:</strong> ${workout.duration} minutes
                </div>
                <div class="detail-item">
                    <strong>🔥 Calories:</strong> ${workout.calories}
                </div>
            </div>

            ${workout.notes ? `<div class="workout-notes">${workout.notes}</div>` : ''}

            <div class="workout-date">
                📅 ${formatDate(workout.date)}
            </div>
        </div>
    `).join('');
}

// Delete workout
function deleteWorkout(id) {
    if (confirm('Are you sure you want to delete this workout?')) {
        workouts = workouts.filter(w => w.id !== id);
        saveToStorage();
        updateStats();
        displayWorkouts();
        updateGoalDisplay();
        showNotification('Workout deleted');
    }
}

// Filter workouts
function filterWorkouts(type) {
    currentFilter = type;

    // Update active button
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    displayWorkouts();
}

// Update statistics
function updateStats() {
    const totalWorkouts = workouts.length;
    const weekWorkouts = getWorkoutsThisWeek().length;
    const totalTime = workouts.reduce((sum, w) => sum + w.duration, 0);
    const totalCalories = workouts.reduce((sum, w) => sum + w.calories, 0);

    document.getElementById('totalWorkouts').textContent = totalWorkouts;
    document.getElementById('weekWorkouts').textContent = weekWorkouts;
    document.getElementById('totalTime').textContent = `${totalTime} min`;
    document.getElementById('totalCalories').textContent = totalCalories.toLocaleString();
}

// Get workouts from this week
function getWorkoutsThisWeek() {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay()); // Start of week (Sunday)
    weekStart.setHours(0, 0, 0, 0);

    return workouts.filter(w => new Date(w.date) >= weekStart);
}

// Set weekly goal
function setGoal() {
    const goalValue = parseInt(document.getElementById('goalInput').value);

    if (goalValue && goalValue > 0) {
        weeklyGoal = goalValue;
        saveToStorage();
        updateGoalDisplay();
        showNotification(`Weekly goal set to ${goalValue} workouts! 🎯`);
        document.getElementById('goalInput').value = '';
    }
}

// Update goal display
function updateGoalDisplay() {
    const goalProgress = document.getElementById('goalProgress');

    if (weeklyGoal === 0) {
        goalProgress.innerHTML = '<p>No goal set yet. Start crushing it!</p>';
        return;
    }

    const weekWorkouts = getWorkoutsThisWeek().length;
    const progress = Math.min((weekWorkouts / weeklyGoal) * 100, 100);
    const remaining = Math.max(weeklyGoal - weekWorkouts, 0);

    let message = '';
    let emoji = '';

    if (weekWorkouts >= weeklyGoal) {
        message = `🎉 Goal crushed! You've completed ${weekWorkouts}/${weeklyGoal} workouts this week!`;
        emoji = '🏆';
    } else if (progress >= 75) {
        message = `Almost there! ${remaining} more workout${remaining !== 1 ? 's' : ''} to reach your goal!`;
        emoji = '💪';
    } else if (progress >= 50) {
        message = `Halfway there! ${remaining} more workout${remaining !== 1 ? 's' : ''} to go!`;
        emoji = '🔥';
    } else {
        message = `Keep going! ${remaining} more workout${remaining !== 1 ? 's' : ''} to reach your goal!`;
        emoji = '🎯';
    }

    goalProgress.innerHTML = `
        <p style="margin-bottom: 10px;">${emoji} <strong>Weekly Goal:</strong> ${weekWorkouts}/${weeklyGoal} workouts</p>
        <div class="progress-bar-container">
            <div class="progress-bar" style="width: ${progress}%">
                ${Math.round(progress)}%
            </div>
        </div>
        <p style="margin-top: 10px; color: var(--text-secondary);">${message}</p>
    `;
}

// Helper functions
function getTypeIcon(type) {
    const icons = {
        cardio: '🏃',
        strength: '🏋️',
        yoga: '🧘',
        sports: '⚽',
        hiit: '🔥',
        other: '🎯'
    };
    return icons[type] || '🎯';
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
        return 'Today at ' + date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays === 1) {
        return 'Yesterday at ' + date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays < 7) {
        return diffDays + ' days ago';
    } else {
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
}

function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        z-index: 1000;
        animation: slideInRight 0.3s ease;
        font-weight: 500;
    `;

    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add notification animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Local Storage functions
function saveToStorage() {
    localStorage.setItem('workouts', JSON.stringify(workouts));
    localStorage.setItem('weeklyGoal', weeklyGoal);
}

function loadFromStorage() {
    const savedWorkouts = localStorage.getItem('workouts');
    const savedGoal = localStorage.getItem('weeklyGoal');

    if (savedWorkouts) {
        workouts = JSON.parse(savedWorkouts);
    }

    if (savedGoal) {
        weeklyGoal = parseInt(savedGoal);
    }
}

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Enter to submit form when focused on form
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        const form = document.getElementById('workoutForm');
        if (document.activeElement.closest('form') === form) {
            form.dispatchEvent(new Event('submit'));
        }
    }
});
