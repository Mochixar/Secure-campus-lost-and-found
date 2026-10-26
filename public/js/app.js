// Hardcoded token for demo authenticated endpoints
const DEMO_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6InVzcl8wMSIsIm5hbWUiOiJKb3JkYW4gU21pdGgiLCJyb2xlIjoic3R1ZGVudCJ9.demo_token';
const ADMIN_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6InVzcl9hZG1fMDEiLCJuYW1lIjoiQWxleCBNb3JnYW4iLCJyb2xlIjoiYWRtaW4ifTQ.demo_token';

// View Router
function switchView(viewName) {
    ['dashboard', 'report', 'browse', 'claims'].forEach(v => {
        document.getElementById(`view-${v}`).classList.add('hidden');
    });
    document.getElementById(`view-${viewName}`).classList.remove('hidden');

    if (viewName === 'dashboard') fetchDashboardData();
    if (viewName === 'browse') fetchBrowseCatalog();
    if (viewName === 'claims') fetchAdminClaims();
}

// 1. Fetch Dashboard Stats & Catalog
async function fetchDashboardData() {
    try {
        const startTime = performance.now();
        const res = await fetch('/api/items');
        const data = await res.json();
        const latency = Math.round(performance.now() - startTime);

        document.getElementById('stat-total-items').textContent = data.count || 0;
        document.getElementById('stat-latency').textContent = `${data.performanceBenchmarkMs || latency} ms`;

        const feedEl = document.getElementById('dashboard-items-feed');
        if (data.items.length === 0) {
            feedEl.innerHTML = '<p class="text-xs text-slate-500">No items in system.</p>';
            return;
        }

        feedEl.innerHTML = data.items.map(item => `
            <div class="p-3 bg-slate-900 border border-slate-800 rounded-lg flex justify-between items-center">
                <div>
                    <h4 class="text-xs font-bold text-white">${item.title}</h4>
                    <p class="text-[10px] text-slate-400">${item.category} · ${item.location} · ${item.dateFound}</p>
                </div>
                <span class="text-[10px] bg-blue-950 text-blue-400 px-2 py-1 rounded">${item.status}</span>
            </div>
        `).join('');
    } catch (err) {
        console.error('API Error:', err);
    }
}

// 2. Report Form Submission
document.getElementById('report-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const payload = {
        title: document.getElementById('report-title').value,
        category: document.getElementById('report-category').value,
        location: document.getElementById('report-location').value,
        publicDescription: document.getElementById('report-desc').value,
        hiddenTrait: document.getElementById('report-trait').value
    };

    try {
        const res = await fetch('/api/items', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${DEMO_TOKEN}`
            },
            body: JSON.stringify(payload)
        });

        const data = await res.json();
        if (res.ok) {
            alert(`Success! Item logged: ${data.item.id}`);
            document.getElementById('report-form').reset();
            switchView('browse');
        } else {
            alert(`Error: ${data.message}`);
        }
    } catch (err) {
        alert('Failed to communicate with API server.');
    }
});

// 3. Fetch Browse Directory
async function fetchBrowseCatalog() {
    const search = document.getElementById('browse-search').value;
    const url = search ? `/api/items?search=${encodeURIComponent(search)}` : '/api/items';

    try {
        const res = await fetch(url);
        const data = await res.json();

        const grid = document.getElementById('browse-grid');
        grid.innerHTML = data.items.map(item => `
            <div class="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2">
                <span class="text-[10px] bg-slate-900 text-slate-400 px-2 py-0.5 rounded">${item.category}</span>
                <h4 class="text-sm font-bold text-white">${item.title}</h4>
                <p class="text-xs text-slate-400">${item.publicDescription}</p>
                <div class="text-[10px] text-slate-500 pt-2 border-t border-slate-900 flex justify-between">
                    <span>${item.location}</span>
                    <span>${item.dateFound}</span>
                </div>
                <button onclick="submitClaimPrompt('${item.id}')" class="w-full mt-2 bg-blue-600 hover:bg-blue-500 text-white text-xs py-1.5 rounded-lg">Submit Claim</button>
            </div>
        `).join('');
    } catch (err) {
        console.error('Catalog search error:', err);
    }
}

// 4. Submit Claim Prompt
async function submitClaimPrompt(itemId) {
    const answer = prompt('Security Challenge: Provide unique identifying details for this item:');
    if (!answer) return;

    try {
        const res = await fetch('/api/claims', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${DEMO_TOKEN}`
            },
            body: JSON.stringify({ itemId, challengeAnswer: answer })
        });
        const data = await res.json();
        alert(data.message);
    } catch (err) {
        alert('Failed to submit claim.');
    }
}

// 5. Fetch Admin Queue
async function fetchAdminClaims() {
    try {
        const res = await fetch('/api/claims', {
            headers: { 'Authorization': `Bearer ${ADMIN_TOKEN}` }
        });
        const data = await res.json();

        document.getElementById('stat-pending-claims').textContent = data.pendingCount || 0;

        const listEl = document.getElementById('claims-list');
        listEl.innerHTML = data.claims.map(claim => `
            <div class="bg-slate-950 border border-slate-800 p-4 rounded-xl flex justify-between items-center">
                <div>
                    <span class="text-[10px] bg-amber-950 text-amber-300 px-2 py-0.5 rounded">${claim.status}</span>
                    <h4 class="text-xs font-bold text-white mt-1">Claimant: ${claim.claimantName} (Item: ${claim.itemId})</h4>
                    <p class="text-xs text-slate-400 mt-1">Submitted Answer: "${claim.submittedAnswer}"</p>
                    <p class="text-[10px] text-emerald-400 mt-1">Algorithm Verification Match Score: ${(claim.matchScore * 100).toFixed(0)}%</p>
                </div>
                <div class="space-x-2">
                    <button onclick="decideClaim('${claim.id}', 'Approved')" class="bg-emerald-600 px-3 py-1.5 rounded-lg text-xs text-white">Approve</button>
                    <button onclick="decideClaim('${claim.id}', 'Rejected')" class="bg-red-600 px-3 py-1.5 rounded-lg text-xs text-white">Reject</button>
                </div>
            </div>
        `).join('');
    } catch (err) {
        console.error('Admin Queue Fetch Error:', err);
    }
}

async function decideClaim(claimId, decision) {
    const notes = prompt(`Enter audit notes for marking claim as ${decision}:`);
    try {
        const res = await fetch(`/api/claims/${claimId}/decision`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${ADMIN_TOKEN}`
            },
            body: JSON.stringify({ decision, auditNotes: notes || 'Reviewed by campus admin.' })
        });
        const data = await res.json();
        alert(data.message);
        fetchAdminClaims();
    } catch (err) {
        alert('Failed to update decision.');
    }
}

// Initialize on Dashboard view
fetchDashboardData();