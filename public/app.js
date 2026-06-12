document.addEventListener('DOMContentLoaded', () => {
    const scheduleContainer = document.getElementById('schedule');
    const searchInput = document.getElementById('categorySearch');
    let allTalks = [];

    const START_TIME = 10 * 60; // 10:00 AM in minutes
    const TALK_DURATION = 60; // 60 minutes
    const TRANSITION = 10; // 10 minutes
    const LUNCH_DURATION = 60; // 60 minutes

    async function fetchTalks() {
        try {
            // Check if we are in "serverless" mode (data embedded in window)
            if (window.EMBEDDED_DATA) {
                allTalks = window.EMBEDDED_DATA;
            } else {
                const response = await fetch('/api/talks');
                allTalks = await response.json();
            }
            renderSchedule(allTalks);
        } catch (error) {
            console.error('Error fetching talks:', error);
            scheduleContainer.innerHTML = '<p class="error">Failed to load schedule. Please try again later.</p>';
        }
    }

    function formatTime(minutes) {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const displayHours = hours % 12 || 12;
        const displayMins = mins < 10 ? '0' + mins : mins;
        return `${displayHours}:${displayMins} ${ampm}`;
    }

    function renderSchedule(talksToRender) {
        scheduleContainer.innerHTML = '';
        let currentTime = START_TIME;

        talksToRender.forEach((talk, index) => {
            // Add talk
            const talkEndTime = currentTime + TALK_DURATION;
            const talkEl = document.createElement('div');
            talkEl.className = 'schedule-item';
            talkEl.innerHTML = `
                <span class="time-slot">${formatTime(currentTime)} - ${formatTime(talkEndTime)}</span>
                <h2 class="talk-title">${talk.title}</h2>
                <span class="speakers">by ${talk.speakers.join(', ')}</span>
                <div class="categories">
                    ${talk.categories.map(cat => `<span class="category-tag">${cat}</span>`).join('')}
                </div>
                <p class="description">${talk.description}</p>
            `;
            scheduleContainer.appendChild(talkEl);

            currentTime = talkEndTime;

            // Handle Lunch Break (after 3 talks)
            if (index === 2) {
                const lunchEndTime = currentTime + LUNCH_DURATION;
                const lunchEl = document.createElement('div');
                lunchEl.className = 'break-item';
                lunchEl.innerText = `Lunch Break (${formatTime(currentTime)} - ${formatTime(lunchEndTime)})`;
                scheduleContainer.appendChild(lunchEl);
                currentTime = lunchEndTime;
            } else if (index < talksToRender.length - 1) {
                // Add Transition (except after the talk before lunch and the last talk)
                const transitionEndTime = currentTime + TRANSITION;
                const transitionEl = document.createElement('div');
                transitionEl.className = 'transition-item';
                transitionEl.innerText = '10m transition';
                scheduleContainer.appendChild(transitionEl);
                currentTime = transitionEndTime;
            }
        });

        if (talksToRender.length === 0) {
            scheduleContainer.innerHTML = '<p class="no-results">No talks found for this category.</p>';
        }
    }

    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filteredTalks = allTalks.filter(talk => 
            talk.categories.some(cat => cat.toLowerCase().includes(searchTerm))
        );
        renderSchedule(filteredTalks);
    });

    fetchTalks();
});
