const CLOUD_API_URL = "https://cybersheild-backend-api.onrender.com";

let scanHistory = [];

document.getElementById("scanBtn").addEventListener("click", scanWebsite);
document.getElementById("historyBtn").addEventListener("click", toggleHistory);

function scanWebsite() {
    const urlInput = document.getElementById("urlInput");
    const progress = document.getElementById("progressBar");
    const status = document.getElementById("status");
    const score = document.getElementById("score");
    const risk = document.getElementById("risk");
    const checks = document.getElementById("checks");
    const loader = document.getElementById("loader");

    if (!urlInput || !urlInput.value.trim()) {
        alert("Please paste a link first!");
        return;
    }

    const currentUrl = urlInput.value.trim();

    if (loader) loader.style.display = "block";
    status.innerHTML = "🔄 Scanning Website...";
    status.style.color = "#fff";
    progress.style.width = "0%";

    let value = 0;
    const loading = setInterval(function () {
        value += 10;
        progress.style.width = value + "%";

        if (value >= 100) {
            clearInterval(loading);
            if (loader) loader.style.display = "none";

            fetch(`${CLOUD_API_URL}/scan`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: currentUrl })
            })
            .then(res => {
                if (!res.ok) return res.json().then(err => { throw err; });
                return res.json();
            })
            .then(data => {
                let trustPercent = 100 - data.score;
                score.innerHTML = trustPercent + "%";
                status.innerHTML = data.status;

                if (data.score >= 70) {
                    status.style.color = "#ff3b3b";
                    risk.innerHTML = "HIGH RISK PROFILE";
                    risk.style.color = "#ff3b3b";
                } else if (data.score >= 35) {
                    status.style.color = "#e67e22";
                    risk.innerHTML = "MEDIUM SUSPICION";
                    risk.style.color = "#e67e22";
                } else {
                    status.style.color = "#00ff99";
                    risk.innerHTML = "LOW THREAT";
                    risk.style.color = "#00ff99";
                }

                checks.innerHTML = "";
                if (data.details && data.details.length > 0) {
                    data.details.forEach(item => {
                        checks.innerHTML += `<li>🔍 ${item}</li>`;
                    });
                } else {
                    checks.innerHTML = "<li>🔍 No structural anomalies detected by threat signatures.</li>";
                }

                saveHistory(currentUrl, data.status, trustPercent + "%");
            })
            .catch(err => {
                status.innerHTML = "❌ SERVICE ERROR";
                status.style.color = "#ff3b3b";
                score.innerHTML = "0%";
                risk.innerHTML = "ERROR";
                risk.style.color = "#ff3b3b";
                
                if (err && err.status === "BLOCKED BY SYSTEM FIREWALL") {
                    status.innerHTML = "🛡️ FIREWALL BLOCK";
                    checks.innerHTML = `<li>⚠️ ${err.details ? err.details.join("<br>") : "Validation failure."}</li>`;
                } else {
                    checks.innerHTML = "<li>❌ Cloud cluster timeout or cold start delay. Please click scan again to awake the server sandbox instance.</li>";
                }
            });
        }
    }, 40);
}

function saveHistory(url, result, scoreText) {
    const truncatedUrl = url.length > 25 ? url.substring(0, 25) + "..." : url;
    scanHistory.unshift({
        url: truncatedUrl,
        result: result,
        score: scoreText,
        time: new Date().toLocaleTimeString()
    });
    if (scanHistory.length > 5) scanHistory.pop();
}

function toggleHistory() {
    const box = document.getElementById("historyBox");
    const list = document.getElementById("historyList");
    if (!box || !list) return;

    box.style.display = box.style.display === "block" ? "none" : "block";
    list.innerHTML = "";
    
    if (scanHistory.length === 0) {
        list.innerHTML = "<li>No Scan History</li>";
        return;
    }
    
    scanHistory.forEach(item => {
        let labelColor = "#00ff99";
        if (item.result.includes("MALICIOUS") || item.result.includes("PHISHING")) labelColor = "#ff3b3b";
        else if (item.result.includes("SUSPICIOUS")) labelColor = "#e67e22";

        list.innerHTML += `
            <li>
                🌐 ${item.url}<br>
                Status: <strong style="color:${labelColor};">${item.result}</strong> | Trust: ${item.score}<br>
                🕒 ${item.time}<hr style='opacity:0.1; margin:5px 0;'>
            </li>
        `;
    });
}
