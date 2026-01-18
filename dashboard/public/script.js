// Ask for password once when opening the site
let password = localStorage.getItem('dash_password') || prompt("Enter Dashboard Password:");
localStorage.setItem('dash_password', password);

async function refreshStats() {
    const res = await fetch(`/api/stats?password=${password}`);
    if(res.status === 401) {
        localStorage.removeItem('dash_password');
        location.reload();
        return;
    }
    const data = await res.json();
    document.getElementById('worker-count').innerText = data.workersCount;
    document.getElementById('master-info').innerText = `Master: ${data.masterTag}`;
}

async function updateProfile() {
    const username = document.getElementById('new-name').value;
    const avatar = document.getElementById('new-avatar').value;

    const res = await fetch(`/api/update-profile?password=${password}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, avatar })
    });
    
    const data = await res.json();
    if(data.success) alert(`Updated ${data.count} workers!`);
}

async function addToken() {
    const token = document.getElementById('new-token').value;
    const res = await fetch(`/api/add-token?password=${password}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token })
    });
    
    const data = await res.json();
    if(data.success) {
        alert('Token added successfully!');
        document.getElementById('new-token').value = '';
        refreshStats();
    } else {
        alert(data.error);
    }
}

setInterval(refreshStats, 5000);
refreshStats();