
(function() {
    // --- Data Configuration ---
    const INGE_GROUPS = Array.from({ length: 35 }, (_, i) => `INGE${i + 1}`);
    const GEST_GROUPS = Array.from({ length: 23 }, (_, i) => `GEST${i + 1}`);
    // Generates CEMS01, CEMS02, ..., CEMS06
    const CEMS_GROUPS = Array.from({ length: 6 }, (_, i) => `CEMS${(i + 1).toString().padStart(2, '0')}`);
    const STORAGE_KEY = 'poll_results_v1';

    // --- State Management ---
    let state = {
        view: 'student', // student, teacher, confirm, success
        selectedType: null,
        selectedGroup: '',
        selectedTrack: null,
        votes: JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    };

    // --- DOM Elements ---
    const views = {
        student: document.getElementById('student-view'),
        teacher: document.getElementById('teacher-view'),
        confirm: document.getElementById('confirm-view'),
        success: document.getElementById('success-view')
    };

    const pollForm = document.getElementById('poll-form');
    const typeButtons = document.querySelectorAll('.type-btn');
    const groupSection = document.getElementById('group-selection-section');
    const groupSelect = document.getElementById('group-select');
    const trackCards = document.querySelectorAll('.track-card');
    const errorBanner = document.getElementById('error-message');

    const confirmGroupText = document.getElementById('confirm-group');
    const confirmTrackText = document.getElementById('confirm-track');
    const finalConfirmBtn = document.getElementById('final-confirm-btn');
    const cancelConfirmBtn = document.getElementById('cancel-confirm-btn');

    const toggleModeBtn = document.getElementById('toggle-mode-btn');
    const backToFormBtn = document.getElementById('back-to-form-btn');
    const refreshBtn = document.getElementById('refresh-btn');
    const exportBtn = document.getElementById('export-btn');

    const csvModal = document.getElementById('csv-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const csvTextArea = document.getElementById('csv-textarea');
    const copyCsvBtn = document.getElementById('copy-csv-btn');

    // --- Functions ---

    function switchView(viewName) {
        state.view = viewName;
        Object.keys(views).forEach(key => {
            views[key].classList.toggle('hidden', key !== viewName);
        });

        if (viewName === 'teacher') {
            renderTeacherDashboard();
            toggleModeBtn.textContent = 'Switch to Student View';
        } else {
            toggleModeBtn.textContent = 'Teacher Access';
        }

        // Error message should be reset on view change
        errorBanner.classList.add('hidden');
    }

    /**
     * Updates Step 2 dropdown options based on selected group type
     */
    function updateGroupOptions(type) {
        let groups = [];
        if (type === 'INGE') {
            groups = INGE_GROUPS;
        } else if (type === 'GEST') {
            groups = GEST_GROUPS;
        } else if (type === 'CEMS') {
            groups = CEMS_GROUPS;
        }

        groupSelect.innerHTML = '<option value="">Select your group...</option>';
        groups.forEach(g => {
            const opt = document.createElement('option');
            opt.value = g;
            opt.textContent = g;
            groupSelect.appendChild(opt);
        });
        
        // Show the group selection section once a type is chosen
        groupSection.classList.remove('hidden');
    }

    function saveVote(vote) {
        state.votes.push(vote);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state.votes));
    }

    function hasVoted(groupName) {
        return state.votes.some(v => v.groupName === groupName);
    }

    function renderTeacherDashboard() {
        const tbody = document.getElementById('results-tbody');
        const sortedVotes = [...state.votes].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        
        const stats = {
            inge: { std: 0, eng: 0 },
            gest: { std: 0, eng: 0 },
            cems: { std: 0, eng: 0 }
        };

        tbody.innerHTML = '';

        if (sortedVotes.length === 0) {
            tbody.innerHTML = '<tr><td colspan="3" style="text-align: center; color: #9ca3af; font-style: italic; padding: 3rem;">No results found yet.</td></tr>';
        } else {
            sortedVotes.forEach(v => {
                const type = v.groupType.toLowerCase();
                if (stats[type]) {
                    if (v.track === 'Standard track') stats[type].std++;
                    else stats[type].eng++;
                }

                const row = document.createElement('tr');
                row.innerHTML = `
                    <td style="font-weight: 500;">${v.groupName}</td>
                    <td>
                        <span class="status-tag ${v.track === 'Standard track' ? 'status-std' : 'status-eng'}">
                            ${v.track}
                        </span>
                    </td>
                    <td style="color: #6b7280; font-size: 0.875rem;">${v.timestamp}</td>
                `;
                tbody.appendChild(row);
            });
        }

        // Update stat counters
        if (document.getElementById('inge-std-count')) document.getElementById('inge-std-count').textContent = stats.inge.std;
        if (document.getElementById('inge-eng-count')) document.getElementById('inge-eng-count').textContent = stats.inge.eng;
        if (document.getElementById('gest-std-count')) document.getElementById('gest-std-count').textContent = stats.gest.std;
        if (document.getElementById('gest-eng-count')) document.getElementById('gest-eng-count').textContent = stats.gest.eng;
        if (document.getElementById('cems-std-count')) document.getElementById('cems-std-count').textContent = stats.cems.std;
        if (document.getElementById('cems-eng-count')) document.getElementById('cems-eng-count').textContent = stats.cems.eng;
    }

    function getCsv() {
        const headers = 'Group,Track,Timestamp\n';
        const rows = state.votes
            .map(v => `"${v.groupName}","${v.track}","${v.timestamp}"`)
            .join('\n');
        return headers + rows;
    }

    // --- Event Listeners ---

    typeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            typeButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.selectedType = btn.dataset.type;
            state.selectedGroup = '';
            updateGroupOptions(state.selectedType);
        });
    });

    groupSelect.addEventListener('change', (e) => {
        state.selectedGroup = e.target.value;
    });

    trackCards.forEach(card => {
        card.addEventListener('click', () => {
            trackCards.forEach(c => {
                c.classList.remove('selected');
                c.querySelector('.check-icon').classList.add('hidden');
            });
            card.classList.add('selected');
            card.querySelector('.check-icon').classList.remove('hidden');
            state.selectedTrack = card.dataset.track;
        });
    });

    pollForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        if (!state.selectedType || !state.selectedGroup || !state.selectedTrack) {
            errorBanner.textContent = 'Please fill out all fields.';
            errorBanner.classList.remove('hidden');
            return;
        }

        if (hasVoted(state.selectedGroup)) {
            errorBanner.textContent = 'This group has already submitted a choice. If you think this is an error, please contact your teacher.';
            errorBanner.classList.remove('hidden');
            return;
        }

        confirmGroupText.textContent = state.selectedGroup;
        confirmTrackText.textContent = state.selectedTrack;
        switchView('confirm');
    });

    finalConfirmBtn.addEventListener('click', () => {
        const vote = {
            groupName: state.selectedGroup,
            groupType: state.selectedType,
            track: state.selectedTrack,
            timestamp: new Date().toLocaleString()
        };
        saveVote(vote);
        switchView('success');
    });

    cancelConfirmBtn.addEventListener('click', () => {
        switchView('student');
    });

    backToFormBtn.addEventListener('click', () => {
        location.reload();
    });

    toggleModeBtn.addEventListener('click', () => {
        if (state.view === 'teacher') switchView('student');
        else switchView('teacher');
    });

    refreshBtn.addEventListener('click', () => {
        state.votes = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        renderTeacherDashboard();
    });

    exportBtn.addEventListener('click', () => {
        csvTextArea.value = getCsv();
        csvModal.classList.remove('hidden');
    });

    closeModalBtn.addEventListener('click', () => {
        csvModal.classList.add('hidden');
    });

    copyCsvBtn.addEventListener('click', () => {
        csvTextArea.select();
        document.execCommand('copy');
        alert('CSV copied to clipboard!');
    });

    // Check URL mode on load
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'teacher') {
        switchView('teacher');
    }

})();
