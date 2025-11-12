// script.js – FINAL VERSION – MAP WORKS
console.log("script.js geladen");

const API = "https://api.open-meteo.com/v1/forecast";
const ARCHIVE = "https://archive-api.open-meteo.com/v1/archive";

// === TRANSLATIONS ===
const translations = {
    en: {
        // Navigation
        theme: "Theme",
        export: "Export",
        archive: "Archive",
        archiveTitle: "Weather Archive Luxembourg (Findel)",
        
        // Search & Controls
        searchPlaceholder: "Search town...",
        locate: "Locate",
        refresh: "Refresh",
        
        // Current Weather
        wind: "Wind",
        rainChance: "Rain Chance",
        
        // Tabs
        tab24Hour: "24-Hour",
        tab7Day: "7-Day",
        tabAnalytics: "Analytics",
        
        // 24-Hour Tab
        stats24Hour: "24-Hour Statistics",
        avgTemperature: "Avg Temperature",
        maxMin: "Max / Min",
        avgRainChance: "Avg Rain Chance",
        maxRainChance: "Max Rain Chance",
        temperatureChart: "Temperature Chart",
        hourlyForecast: "Hourly Forecast",
        temperaturePrecipitation: "Temperature & Precipitation",
        temperature: "Temperature (°C)",
        precipitation: "Precipitation (mm)",
        rainProbability: "Rain Probability (%)",
        
        // Analytics Tab
        avgTemp30d: "Avg Temp (30d)",
        rainDays: "Rain Days",
        
        // Archive Modal
        load: "Load",
        close: "Close",
        avgTemp: "Avg Temperature",
        precipitationTotal: "Precipitation",
        sunshine: "Sunshine",
        source: "Source",
        location: "Location",
        thisDayInHistory: "THIS DAY IN HISTORY",
        yearTrend: "30-YEAR TREND (1995-2025)",
        funFact: "FUN FACT",
        previousDay: "← Previous Day",
        today: "Today",
        nextDay: "Next Day →",
        exportCard: "📥 Export Card",
        share: "🔗 Share",
        recordWarm: "🔥 Record warm!",
        recordCold: "❄️ Record cold!",
        since: "since",
        warmest: "Warmest",
        coldest: "Coldest",
        noDataAvailable: "No data available for this month",
        noDataMessage: "Oops, there seems to be no data here.",
        errorLoading: "Error loading archive data",
        
        // Weather Conditions
        clear: "Clear",
        cloudy: "Cloudy",
        overcast: "Overcast",
        fog: "Fog",
        drizzle: "Drizzle",
        rain: "Rain",
        snow: "Snow",
        storm: "Storm",
        unknown: "Unknown"
    },
    lu: {
        // Navigation
        theme: "Thema",
        export: "Exportéieren",
        archive: "Archiv",
        archiveTitle: "Wieder-Archiv Lëtzebuerg (Findel)",
        
        // Search & Controls
        searchPlaceholder: "Uertschaft sichen...",
        locate: "Positioun",
        refresh: "Aktualiséieren",
        
        // Current Weather
        wind: "Wand",
        rainChance: "Rëndergeschwëllechkeet",
        
        // Tabs
        tab24Hour: "24-Stonnen",
        tab7Day: "7-Deeg",
        tabAnalytics: "Analys",
        
        // 24-Hour Tab
        stats24Hour: "24-Stonnen Statistiken",
        avgTemperature: "Duerchschnëttstemperatur",
        maxMin: "Max / Min",
        avgRainChance: "Duerchschnëtt Rëndergeschwëllechkeet",
        maxRainChance: "Max Rëndergeschwëllechkeet",
        temperatureChart: "Temperatur Grafik",
        hourlyForecast: "Stënneweis Prognos",
        temperaturePrecipitation: "Temperatur & Nidderschlag",
        temperature: "Temperatur (°C)",
        precipitation: "Nidderschlag (mm)",
        rainProbability: "Rëndergeschwëllechkeet (%)",
        
        // Analytics Tab
        avgTemp30d: "Duerchschnëtt Temp (30d)",
        rainDays: "Reendéier",
        
        // Archive Modal
        load: "Lueden",
        close: "Zoumaachen",
        avgTemp: "Duerchschnëttstemperatur",
        precipitationTotal: "Nidderschlag",
        sunshine: "Sonn",
        source: "Quell",
        location: "Standuert",
        thisDayInHistory: "DËSEN DAG AN DER GESCHICHT",
        yearTrend: "30-JOER TREND (1995-2025)",
        funFact: "INTERESSANTE FAKT",
        previousDay: "← Viregen Dag",
        today: "Haut",
        nextDay: "Nächsten Dag →",
        exportCard: "📥 Kart exportéieren",
        share: "🔗 Deelen",
        recordWarm: "🔥 Rekord waarm!",
        recordCold: "❄️ Rekord kaalt!",
        since: "zënter",
        warmest: "Wäermsten",
        coldest: "Kaalsten",
        noDataAvailable: "Keng Donnéeën fir dëse Mount verfügbar",
        noDataMessage: "Ups, et schéngt keng Donnéeën hei ze ginn.",
        errorLoading: "Feeler beim Luede vun den Archiv-Donnéeën",
        
        // Weather Conditions
        clear: "Kloer",
        cloudy: "Bewillt",
        overcast: "Bedeckt",
        fog: "Niwwel",
        drizzle: "Nësselreegn",
        rain: "Reen",
        snow: "Schnéi",
        storm: "Stuerm",
        unknown: "Onbekannt"
    }
};

// Translation function
function t(key) {
    return translations[lang]?.[key] || translations.en[key] || key;
}

let towns = [], currentTown, lang = "en", map = null, markers = [], chartHourly, chartHistory;

// === DOM READY ===
document.addEventListener("DOMContentLoaded", async () => {
    console.log("DOM bereit – lade towns.json");
    try {
        const res = await fetch("data/towns.json");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        towns = await res.json();
        currentTown = towns[0];
        console.log("Städte geladen:", towns.length);

        initUI();
        loadAllData(currentTown);
    } catch (err) {
        console.error("FEHLER:", err);
        document.body.innerHTML = `<h1 style="color:red">FEHLER: ${err.message}</h1>`;
    }
});

// === UI ===
function initUI() {
    document.getElementById("location-name").textContent = currentTown.name;
    document.getElementById("copyrightYear").textContent = new Date().getFullYear();
    setupLang();
    setupSearch();
    setupButtons();
    setupTabs();
    setupArchive();
    setupNotificationBanner();
    setupExportButton();
    setupThemeButton();
}

function setupLang() {
    const sel = document.getElementById("lang");
    sel.innerHTML = ""; // Clear existing options
    ["en", "lu"].forEach(l => {
        const opt = new Option(l === "en" ? "EN" : "LU", l);
        if (l === lang) opt.selected = true;
        sel.add(opt);
    });
    sel.onchange = () => { 
        lang = sel.value; 
        updateAllText(); 
    };
    updateAllText();
}

function updateAllText() {
    // Navigation
    document.getElementById("theme").textContent = t("theme");
    document.getElementById("export").textContent = t("export");
    document.getElementById("archiveBtn").textContent = t("archive");
    document.getElementById("archiveBtn").title = t("archiveTitle");
    
    // Search & Controls
    document.getElementById("search").placeholder = t("searchPlaceholder");
    document.getElementById("locate").textContent = t("locate");
    document.getElementById("refresh").textContent = t("refresh");
    
    // Current Weather Labels
    const windLabel = document.getElementById("windLabel");
    if (windLabel) windLabel.textContent = t("wind");
    const rainLabel = document.getElementById("precipLabel");
    if (rainLabel) rainLabel.textContent = t("rainChance");
    
    // Analytics Labels
    const avgTempLabel = document.getElementById("avgTempLabel");
    if (avgTempLabel) avgTempLabel.textContent = t("avgTemp30d");
    const rainDaysLabel = document.getElementById("rainDaysLabel");
    if (rainDaysLabel) rainDaysLabel.textContent = t("rainDays");
    
    // Tabs
    const tabs = document.querySelectorAll(".tab");
    tabs.forEach(tab => {
        if (tab.dataset.tab === "hourly") tab.textContent = t("tab24Hour");
        if (tab.dataset.tab === "forecast") tab.textContent = t("tab7Day");
        if (tab.dataset.tab === "analytics") tab.textContent = t("tabAnalytics");
    });
    
    // Archive Modal
    const archiveTitle = document.getElementById("archiveModalTitle");
    if (archiveTitle) archiveTitle.textContent = t("archiveTitle");
    const loadBtn = document.getElementById("loadArchive");
    if (loadBtn) loadBtn.textContent = t("load");
    const closeBtn = document.querySelector('label[for="archiveModal"]');
    if (closeBtn) closeBtn.textContent = t("close");
}

// THEME BUTTON – FUNKTIONIERT
function setupThemeButton() {
    const themeBtn = document.getElementById("theme");
    if (themeBtn) {
        themeBtn.onclick = () => {
            const current = document.documentElement.getAttribute("data-theme");
            const newTheme = current === "light" ? "dark" : "light";
            document.documentElement.setAttribute("data-theme", newTheme);
            console.log("Theme gewechselt zu:", newTheme);
        };
    }
}

// Export Button
function setupExportButton() {
    const exportBtn = document.getElementById("export");
    if (exportBtn) {
        exportBtn.onclick = () => {
            // Export current weather data
            const data = {
                location: currentTown.name,
                coordinates: { lat: currentTown.lat, lng: currentTown.lng },
                timestamp: new Date().toISOString(),
                data: window.hourlyData ? {
                    temperature: window.hourlyData.temperature_2m?.slice(0, 24),
                    precipitation: window.hourlyData.precipitation_probability?.slice(0, 24)
                } : null
            };
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `luxclima-${currentTown.name.toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);
        };
    }
}

// Notification Banner Setup (called from initUI)
function setupNotificationBanner() {
    const notificationBanner = document.getElementById("notificationBanner");
    const closeBtn = document.getElementById("closeNotification");
    const notificationText = document.getElementById("notificationText");
    
    if (!notificationBanner || !closeBtn || !notificationText) return;
    
    // Check if notification was dismissed
    const dismissed = localStorage.getItem("archiveNotificationDismissed");
    if (dismissed) {
        notificationBanner.style.display = "none";
    }
    
    // Update text based on language
    function updateNotificationText() {
        notificationText.textContent = lang === "lu" 
            ? "Wichteg Notiz: Nei Update - Archiv Feature dobäi! Probéiert et aus!"
            : "Important Note: New Update - Archive Feature Added! Try it out!";
    }
    
    // Close notification
    closeBtn.onclick = () => {
        notificationBanner.style.display = "none";
        localStorage.setItem("archiveNotificationDismissed", "true");
    };
    
    // Update on language change
    const langSelect = document.getElementById("lang");
    if (langSelect) {
        const originalOnChange = langSelect.onchange;
        langSelect.onchange = () => {
            if (originalOnChange) originalOnChange();
            updateNotificationText();
        };
    }
    
    updateNotificationText();
}

// === SEARCH ===
function setupSearch() {
    const input = document.getElementById("search");
    input.addEventListener("input", () => {
        const q = input.value.toLowerCase();
        const match = towns.find(t => t.name.toLowerCase().includes(q));
        if (match) {
            currentTown = match;
            document.getElementById("location-name").textContent = match.name;
            loadAllData(match);
        }
    });
}

// === BUTTONS ===
function setupButtons() {
    document.getElementById("locate").onclick = () => {
        navigator.geolocation.getCurrentPosition(pos => {
            const closest = towns.reduce((a, b) =>
                haversine(pos.coords.latitude, pos.coords.longitude, a.lat, a.lng) <
                haversine(pos.coords.latitude, pos.coords.longitude, b.lat, b.lng) ? a : b
            );
            currentTown = closest;
            document.getElementById("location-name").textContent = closest.name;
            loadAllData(closest);
        }, () => alert("Standort verweigert"));
    };

    document.getElementById("refresh").onclick = () => loadAllData(currentTown);
}

// === TABS ===
function setupTabs() {
    document.querySelectorAll(".tab").forEach(tab => {
        tab.addEventListener("click", () => {
            document.querySelectorAll(".tab").forEach(t => t.classList.remove("tab-active"));
            document.querySelectorAll(".tab-content").forEach(c => c.classList.add("hidden"));

            tab.classList.add("tab-active");
            const content = document.getElementById(tab.dataset.tab);
            content.classList.remove("hidden");

            if (tab.dataset.tab === "map") {
                setTimeout(() => {
                    if (!map) setupMap();
                    else map.invalidateSize();
                }, 100);
            }
            
            // Rendere 24h Daten wenn Tab geöffnet wird
            if (tab.dataset.tab === "hourly" && window.hourlyData) {
                renderHourly(window.hourlyData);
            }
        });
    });
}

function updateMapHighlight(town) {
    if (!map || markers.length === 0) return;

    markers.forEach(m => m.setStyle({ fillColor: "#3b82f6", radius: 8 }));
    const active = markers.find(m => Math.abs(m.getLatLng().lat - town.lat) < 0.001);
    if (active) {
        active.setStyle({ fillColor: "#ef4444", radius: 12 });
        map.setView([town.lat, town.lng], 11);
    }
}

// === DATEN LADEN ===
async function loadAllData(town) {
    try {
        const [current, history] = await Promise.all([
            fetch(`${API}?latitude=${town.lat}&longitude=${town.lng}&current_weather=true&hourly=temperature_2m,precipitation_probability,precipitation,weathercode&daily=temperature_2m_max,temperature_2m_min,weathercode,precipitation_sum&timezone=Europe/Luxembourg`).then(r => r.json()),
            fetch(`${ARCHIVE}?latitude=${town.lat}&longitude=${town.lng}&start_date=${getDate(-30)}&end_date=${getDate(-1)}&daily=temperature_2m_mean,precipitation_sum`).then(r => r.json())
        ]);

        // Nur aktuelle Daten + Forecast + Analytics sofort
        renderCurrent(current.current_weather, current.hourly.precipitation_probability[0]);
        renderForecast(current.daily);
        renderAnalytics(current.daily, history.daily);

        window.hourlyData = current.hourly;

        // Sofort rendern, wenn 24h Tab offen
        if (!document.getElementById("hourly").classList.contains("hidden")) {
            renderHourly(window.hourlyData);
        }

    } catch (e) {
        console.error("Datenfehler:", e);
    }
}

// === RENDER FUNKTIONEN (unverändert) ===
function renderCurrent(w, precip) {
    document.getElementById("temp").textContent = Math.round(w.temperature) + "°C";
    document.getElementById("wind").textContent = w.windspeed + " km/h";
    document.getElementById("precip").textContent = precip + "%";
    document.getElementById("condition").textContent = getCondition(w.weathercode);
    document.getElementById("icon").className = `wi wi-${getIcon(w.weathercode)}`;
}

function renderForecast(d) {
    const container = document.getElementById("forecast");
    container.innerHTML = "";
    d.time.slice(0, 7).forEach((day, i) => {
        const date = new Date(day).toLocaleDateString("en", { weekday: 'short' });
        const icon = getIcon(d.weathercode[i]);
        const max = Math.round(d.temperature_2m_max[i]);
        const min = Math.round(d.temperature_2m_min[i]);
        container.innerHTML += `
            <div class="card bg-base-100 p-3 text-center shadow hover:shadow-lg transition">
                <div class="font-bold text-sm">${date}</div>
                <div class="wi wi-${icon} text-3xl my-1"></div>
                <div class="text-sm">
                    <span class="font-semibold">${max}°</span>
                    <span class="text-gray-500"> / ${min}°</span>
                </div>
            </div>
        `;
    });
}

function renderHourly(hourly) {
    if (!hourly || !hourly.time) return;
    
    const container = document.getElementById("hourly");
    const next24Hours = hourly.time.slice(0, 24);
    
    // Berechne Statistiken
    const temps = hourly.temperature_2m.slice(0, 24).filter(t => t !== null);
    const precip = hourly.precipitation_probability.slice(0, 24).filter(p => p !== null);
    
    const avgTemp = temps.length > 0 
        ? (temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1)
        : "--";
    const maxTemp = temps.length > 0 ? Math.max(...temps).toFixed(1) : "--";
    const minTemp = temps.length > 0 ? Math.min(...temps).toFixed(1) : "--";
    const avgPrecip = precip.length > 0 
        ? (precip.reduce((a, b) => a + b, 0) / precip.length).toFixed(0)
        : "--";
    const maxPrecip = precip.length > 0 ? Math.max(...precip).toFixed(0) : "--";
    
    // Erstelle Chart-Daten
    const labels = next24Hours.map(time => {
        const date = new Date(time);
        return date.toLocaleTimeString("en", { hour: '2-digit', minute: '2-digit' });
    });
    
    // Leere den Container zuerst, um mehrfaches Rendering zu vermeiden
    container.innerHTML = '';
    
    // Erste Reihe: Stats und Forecast nebeneinander
    const topRow = document.createElement('div');
    topRow.className = 'grid grid-cols-1 md:grid-cols-2 gap-4';
    
    const statsCard = document.createElement('div');
    statsCard.className = 'card bg-base-100 p-4 shadow-xl';
    statsCard.innerHTML = `
        <h3 class="font-bold text-lg mb-4">${t("stats24Hour")}</h3>
        <div class="grid grid-cols-2 gap-4">
            <div class="stat">
                <div class="stat-title">${t("avgTemperature")}</div>
                <div class="stat-value text-primary text-xl">${avgTemp}°C</div>
            </div>
            <div class="stat">
                <div class="stat-title">${t("maxMin")}</div>
                <div class="stat-value text-primary text-xl">${maxTemp}° / ${minTemp}°</div>
            </div>
            <div class="stat">
                <div class="stat-title">${t("avgRainChance")}</div>
                <div class="stat-value text-info text-xl">${avgPrecip}%</div>
            </div>
            <div class="stat">
                <div class="stat-title">${t("maxRainChance")}</div>
                <div class="stat-value text-info text-xl">${maxPrecip}%</div>
            </div>
        </div>
    `;
    
    const forecastCard = document.createElement('div');
    forecastCard.className = 'card bg-base-100 p-4 shadow-xl';
    forecastCard.innerHTML = `
        <h3 class="font-bold text-lg mb-4">${t("hourlyForecast")}</h3>
        <div class="overflow-x-auto" style="max-height: 300px;">
            <div class="flex gap-2 pb-2" style="min-width: max-content;">
                ${next24Hours.map((time, i) => {
                    const date = new Date(time);
                    const hour = date.toLocaleTimeString("en", { hour: '2-digit' });
                    const temp = Math.round(hourly.temperature_2m[i]);
                    const precip = hourly.precipitation_probability[i];
                    const code = hourly.weathercode[i];
                    const icon = getIcon(code);
                    return `
                        <div class="flex flex-col items-center p-2 bg-base-200 rounded-lg min-w-[60px]">
                            <div class="text-xs font-semibold">${hour}</div>
                            <div class="wi wi-${icon} text-2xl my-1"></div>
                            <div class="text-sm font-bold">${temp}°</div>
                            <div class="text-xs text-info">${precip}%</div>
                        </div>
                    `;
                }).join('')}
            </div>
        </div>
    `;
    
    topRow.appendChild(statsCard);
    topRow.appendChild(forecastCard);
    
    // Zweite Reihe: Kombinierter Chart (Temperature & Rain)
    const bottomRow = document.createElement('div');
    bottomRow.className = 'w-full';
    
    const combinedChartCard = document.createElement('div');
    combinedChartCard.className = 'card bg-base-100 p-4 shadow-xl';
    combinedChartCard.style.height = '400px';
    combinedChartCard.innerHTML = `
        <h3 class="font-bold text-lg mb-4">${t("temperaturePrecipitation")}</h3>
        <div style="height: 330px;">
            <canvas id="hourlyCombinedChart"></canvas>
        </div>
    `;
    
    bottomRow.appendChild(combinedChartCard);
    
    container.appendChild(topRow);
    container.appendChild(bottomRow);
    
    // Erstelle kombinierten Chart nach kurzer Verzögerung
    setTimeout(() => {
        const ctx = document.getElementById("hourlyCombinedChart");
        if (!ctx) return;
        
        if (chartHourly) chartHourly.destroy();
        
        // Bereite Daten vor
        const tempData = hourly.temperature_2m.slice(0, 24);
        const precipitationData = hourly.precipitation ? hourly.precipitation.slice(0, 24) : hourly.precipitation_probability.slice(0, 24);
        const isPrecipitation = hourly.precipitation ? true : false;
        
        chartHourly = new Chart(ctx, {
            type: "line",
            data: {
                labels: labels,
                datasets: [
                    {
                        label: t("temperature"),
                        data: tempData,
                        borderColor: "#f97316", // Orange
                        backgroundColor: "rgba(249, 115, 22, 0.1)",
                        tension: 0.4,
                        fill: true,
                        yAxisID: 'y',
                        borderWidth: 2
                    },
                    {
                        label: isPrecipitation ? t("precipitation") : t("rainProbability"),
                        data: precipitationData,
                        borderColor: "#3b82f6", // Blue
                        backgroundColor: "rgba(59, 130, 246, 0.1)",
                        tension: 0.4,
                        fill: false,
                        yAxisID: 'y1',
                        borderWidth: 2
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'index',
                    intersect: false,
                },
                plugins: {
                    legend: { 
                        display: true,
                        position: 'top'
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                let label = context.dataset.label || '';
                                if (label) {
                                    label += ': ';
                                }
                                if (context.parsed.y !== null) {
                                    label += context.parsed.y.toFixed(1);
                                    if (context.datasetIndex === 0) {
                                        label += '°C';
                                    } else {
                                        label += isPrecipitation ? ' mm' : '%';
                                    }
                                }
                                return label;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        beginAtZero: false,
                        title: { 
                            display: true, 
                            text: t("temperature"),
                            color: "#f97316"
                        },
                        ticks: {
                            color: "#f97316"
                        },
                        grid: {
                            drawOnChartArea: false
                        }
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        beginAtZero: true,
                        title: { 
                            display: true, 
                            text: isPrecipitation ? t("precipitation") : t("rainProbability"),
                            color: "#3b82f6"
                        },
                        ticks: {
                            color: "#3b82f6"
                        },
                        grid: {
                            drawOnChartArea: false
                        }
                    }
                }
            }
        });
    }, 100);
}

function renderAnalytics(daily, history) {
    const temps = history.temperature_2m_mean.filter(t => t !== null);
    const avg = temps.length ? (temps.reduce((a,b) => a+b, 0) / temps.length).toFixed(1) : "--";
    const rainDays = history.precipitation_sum.filter(p => p > 1).length;
    document.getElementById("avgTemp").textContent = avg + "°C";
    document.getElementById("rainDays").textContent = rainDays;

    const ctx = document.getElementById("historyChart");
    if (chartHistory) chartHistory.destroy();
    chartHistory = new Chart(ctx, {
        type: "bar",
        data: {
            labels: ["Today", "30d Avg"],
            datasets: [{ label: "Temp", data: [daily.temperature_2m_max[0], avg], backgroundColor: ["#f59e0b", "#94a3b8"] }]
        },
        options: { responsive: true, maintainAspectRatio: false }
    });
}

// === HELPER ===
function getIcon(code) { const m = {0:"day-sunny",1:"cloud",2:"cloudy",3:"cloudy",45:"fog",51:"sprinkle",61:"rain",71:"snow",95:"thunderstorm"}; return m[code] || "cloud"; }
function getCondition(code) { 
    const c = {0:"clear",1:"clear",2:"cloudy",3:"overcast",45:"fog",51:"drizzle",61:"rain",71:"snow",95:"storm"}; 
    return t(c[code] || "unknown"); 
}
function getDate(offset) { const d = new Date(); d.setDate(d.getDate() + offset); return d.toISOString().split("T")[0]; }
function haversine(lat1, lon1, lat2, lon2) {
    const toRad = x => x * Math.PI / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1), dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat/2)**2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon/2)**2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

// === ARCHIV FUNKTION ===
let archiveChart = null;
let currentArchiveDate = new Date();
let currentArchiveDay = 1; // Currently selected day for "This Day in History"
let currentArchiveMonthData = null; // Store monthly data to avoid reloading

function setupArchive() {
    const btn = document.getElementById("archiveBtn");
    const input = document.getElementById("archiveDate");
    const loadBtn = document.getElementById("loadArchive");
    const loading = document.getElementById("archiveLoading");
    const result = document.getElementById("archiveResult");

    // Öffne Modal
    btn.onclick = () => {
        const modal = document.getElementById("archiveModal");
        modal.checked = true;
    };

    // Lade Archiv
    loadBtn.onclick = async () => {
        const [year, month] = input.value.split('-');
        currentArchiveDate = new Date(parseInt(year), parseInt(month) - 1, 1);
        loading.classList.remove("hidden");
        result.innerHTML = "";
        
        try {
            // Berechne Start- und Enddatum für den Monat
            const startDate = `${year}-${month.padStart(2, '0')}-01`;
            const lastDay = new Date(parseInt(year), parseInt(month), 0).getDate();
            const endDate = `${year}-${month.padStart(2, '0')}-${lastDay.toString().padStart(2, '0')}`;
            
            // Verwende Luxembourg (Findel) Koordinaten
            const lat = 49.6116;
            const lng = 6.1319;
            
            // Lade Monatsdaten
            const url = `${ARCHIVE}?latitude=${lat}&longitude=${lng}&start_date=${startDate}&end_date=${endDate}&daily=temperature_2m_max,temperature_2m_min,temperature_2m_mean,precipitation_sum,sunshine_duration,weathercode&timezone=Europe/Luxembourg`;
            
            const res = await fetch(url);
            if (!res.ok) {
                if (res.status === 404 || res.status === 400) {
                    throw new Error("NO_DATA");
                }
                throw new Error(`HTTP ${res.status}: ${res.statusText}`);
            }
            
            const data = await res.json();
            
            if (!data.daily || !data.daily.time || data.daily.time.length === 0) {
                throw new Error("NO_DATA");
            }
            
            // Berechne Monatsstatistiken
            const temps = data.daily.temperature_2m_mean.filter(t => t !== null);
            const precip = data.daily.precipitation_sum.filter(p => p !== null);
            const sunshine = data.daily.sunshine_duration ? data.daily.sunshine_duration.filter(s => s !== null) : [];
            
            const avgTemp = temps.length > 0 
                ? (temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1)
                : "--";
            const totalPrecip = precip.length > 0 
                ? precip.reduce((a, b) => a + b, 0).toFixed(0)
                : "--";
            const totalSunshine = sunshine.length > 0 
                ? (sunshine.reduce((a, b) => a + b, 0) / 3600).toFixed(0)
                : "--";
            
            // Store monthly data for day navigation
            currentArchiveMonthData = {
                year: parseInt(year),
                month: parseInt(month),
                data: data,
                lat: lat,
                lng: lng
            };
            
            // Set current day to first day of month (or today if in current month)
            const today = new Date();
            if (parseInt(year) === today.getFullYear() && parseInt(month) === today.getMonth() + 1) {
                currentArchiveDay = today.getDate();
            } else {
                currentArchiveDay = 1;
            }
            
            // Lade "This Day in History" Daten
            const historyData = await loadThisDayInHistory(currentArchiveDay, parseInt(month), lat, lng);
            
            // Erstelle HTML
            result.innerHTML = `
                <!-- Monthly Summary -->
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                    <div class="stat bg-base-200 rounded-lg p-4">
                        <div class="stat-title">${t("avgTemp")}</div>
                        <div class="stat-value text-primary text-2xl">${avgTemp}°C</div>
                    </div>
                    <div class="stat bg-base-200 rounded-lg p-4">
                        <div class="stat-title">${t("precipitationTotal")}</div>
                        <div class="stat-value text-info text-2xl">${totalPrecip} mm</div>
                    </div>
                    <div class="stat bg-base-200 rounded-lg p-4">
                        <div class="stat-title">${t("sunshine")}</div>
                        <div class="stat-value text-warning text-2xl">${totalSunshine} h</div>
                    </div>
                </div>
                
                <div class="divider my-6"></div>
                
                <!-- This Day in History -->
                <div class="mb-6">
                    <h4 class="font-bold text-lg mb-4 flex items-center gap-2">
                        🕰️ ${t("thisDayInHistory")} (${new Date(parseInt(year), parseInt(month) - 1, currentArchiveDay).toLocaleDateString(lang === "lu" ? "de" : "en", { month: 'long', day: 'numeric' })})
                    </h4>
                    <div id="historyList" class="space-y-2 max-h-64 overflow-y-auto">
                        ${historyData.map(item => `
                            <div class="flex items-center justify-between p-3 bg-base-200 rounded-lg hover:bg-base-300 transition">
                                <div class="flex items-center gap-3">
                                    <span class="font-bold text-primary">${item.year}</span>
                                    <span class="text-lg">${item.temp}°C</span>
                                    <span class="text-2xl">${item.icon}</span>
                                    <span class="text-sm opacity-70">${item.condition}</span>
                                </div>
                                ${item.record ? `<span class="badge badge-warning">${t(item.record)}</span>` : ''}
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <!-- 30-Year Trend -->
                <div class="mb-6">
                    <h4 class="font-bold text-lg mb-4">📊 ${t("yearTrend")}</h4>
                    <div class="card bg-base-200 p-4">
                        <div style="height: 120px; position: relative; width: 100%;">
                            <canvas id="trendChart" style="width: 100% !important; height: 100% !important;"></canvas>
                        </div>
                        <div id="trendLabel" class="text-center mt-2 text-sm opacity-70"></div>
                    </div>
                </div>
                
                <!-- Fun Fact -->
                <div class="alert alert-info mb-6">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="stroke-current shrink-0 w-6 h-6">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                    <div>
                        <h4 class="font-bold">🎯 ${t("funFact")}</h4>
                        <div id="funFact" class="text-sm"></div>
                    </div>
                </div>
                
                <!-- Date Navigation -->
                <div class="flex items-center justify-between mb-4">
                    <button id="prevDay" class="btn btn-sm btn-ghost">${t("previousDay")}</button>
                    <button id="todayBtn" class="btn btn-sm btn-primary">${t("today")}</button>
                    <button id="nextDay" class="btn btn-sm btn-ghost">${t("nextDay")}</button>
                </div>
                
                <!-- Export/Share -->
                <div class="flex gap-2">
                    <button id="exportArchive" class="btn btn-sm btn-outline flex-1">${t("exportCard")}</button>
                    <button id="shareArchive" class="btn btn-sm btn-outline flex-1">${t("share")}</button>
                </div>
                
                <div class="text-xs text-center mt-4 opacity-70">
                    ${t("source")}: Open-Meteo Historical Weather API | ${t("location")}: Luxembourg (Findel) - ${year}-${month.padStart(2, '0')}
                </div>
            `;
            
            // Render Trend Chart
            renderTrendChart(historyData);
            
            // Set Fun Fact
            setFunFact(historyData);
            
            // Setup Date Navigation
            setupDateNavigation(parseInt(year), parseInt(month), currentArchiveDay, lat, lng);
            
            // Setup Export/Share
            setupArchiveActions(year, month);
            
        } catch (e) {
            if (e.message === "NO_DATA") {
                result.innerHTML = `
                    <div class="alert alert-warning">
                        <svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <div>
                            <h3 class="font-bold">${t("noDataMessage")}</h3>
                            <div class="text-sm mt-2 opacity-70">${t("noDataAvailable")}</div>
                        </div>
                    </div>
                `;
            } else {
                result.innerHTML = `
                    <div class="alert alert-error">
                        <svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <div>
                            <h3 class="font-bold">${t("errorLoading")}</h3>
                            <div class="text-xs">${e.message}</div>
                        </div>
                    </div>
                `;
            }
            console.error("Archiv Fehler:", e);
        } finally {
            loading.classList.add("hidden");
        }
    };
}

async function loadThisDayInHistory(day, month, lat, lng) {
    const currentYear = new Date().getFullYear();
    const years = [];
    const historyData = [];
    
    // Lade Daten für die letzten 30 Jahre
    for (let year = currentYear; year >= Math.max(1995, currentYear - 30); year--) {
        years.push(year);
    }
    
    // Lade Daten parallel (in Batches)
    const batchSize = 5;
    for (let i = 0; i < years.length; i += batchSize) {
        const batch = years.slice(i, i + batchSize);
        const promises = batch.map(year => {
            const date = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
            return fetch(`${ARCHIVE}?latitude=${lat}&longitude=${lng}&start_date=${date}&end_date=${date}&daily=temperature_2m_max,weathercode&timezone=Europe/Luxembourg`)
                .then(r => {
                    if (!r.ok && (r.status === 404 || r.status === 400)) {
                        return null; // No data for this date
                    }
                    if (!r.ok) throw new Error(`HTTP ${r.status}`);
                    return r.json();
                })
                .then(data => ({
                    year,
                    data: data?.daily || null
                }))
                .catch(() => ({ year, data: null }));
        });
        
        const results = await Promise.all(promises);
        results.forEach(({ year, data }) => {
            if (data && data.time && data.time.length > 0) {
                const temp = Math.round(data.temperature_2m_max[0]);
                const code = data.weathercode[0];
                historyData.push({
                    year,
                    temp,
                    condition: getCondition(code),
                    icon: getConditionIcon(code)
                });
            }
        });
    }
    
    // Sortiere nach Jahr (neueste zuerst)
    historyData.sort((a, b) => b.year - a.year);
    
    // Finde Rekorde
    if (historyData.length > 0) {
        const temps = historyData.map(h => h.temp);
        const maxTemp = Math.max(...temps);
        const minTemp = Math.min(...temps);
        
        historyData.forEach(item => {
            if (item.temp === maxTemp) item.record = "recordWarm";
            if (item.temp === minTemp) item.record = "recordCold";
        });
    }
    
    return historyData.slice(0, 15); // Zeige die letzten 15 Jahre
}

function getConditionIcon(code) {
    const icons = {
        0: "☀️", 1: "☀️", 2: "⛅", 3: "☁️", 45: "🌫️",
        51: "🌦️", 61: "🌧️", 71: "❄️", 95: "⛈️"
    };
    return icons[code] || "☁️";
}

function renderTrendChart(historyData) {
    setTimeout(() => {
        const ctx = document.getElementById("trendChart");
        if (!ctx || historyData.length < 2) return;
        
        if (archiveChart) archiveChart.destroy();
        
        const sorted = [...historyData].sort((a, b) => a.year - b.year);
        const years = sorted.map(h => h.year.toString().slice(-2));
        const temps = sorted.map(h => h.temp);
        
        const firstTemp = temps[0];
        const lastTemp = temps[temps.length - 1];
        const change = (lastTemp - firstTemp).toFixed(1);
        const changeText = parseFloat(change) > 0 ? `↑ +${change}°C ${t("since")} ${sorted[0].year}` : `↓ ${change}°C ${t("since")} ${sorted[0].year}`;
        
        document.getElementById("trendLabel").textContent = changeText;
        
        archiveChart = new Chart(ctx, {
            type: "line",
            data: {
                labels: years,
                datasets: [{
                    label: "Temperature",
                    data: temps,
                    borderColor: "#f97316",
                    backgroundColor: "rgba(249, 115, 22, 0.1)",
                    tension: 0.4,
                    fill: true,
                    pointRadius: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                layout: {
                    padding: {
                        left: 0,
                        right: 0,
                        top: 0,
                        bottom: 0
                    }
                },
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        display: false
                    },
                    x: {
                        ticks: {
                            maxRotation: 0,
                            autoSkip: true
                        },
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }, 100);
}

function setFunFact(historyData) {
    const funFactEl = document.getElementById("funFact");
    if (!funFactEl) return;
    
    if (historyData.length === 0) {
        funFactEl.innerHTML = t("noDataAvailable");
        return;
    }
    
    const temps = historyData.map(h => h.temp);
    const maxTemp = Math.max(...temps);
    const minTemp = Math.min(...temps);
    const maxYear = historyData.find(h => h.temp === maxTemp)?.year;
    const minYear = historyData.find(h => h.temp === minTemp)?.year;
    
    const monthName = currentArchiveDate.toLocaleDateString(lang === "lu" ? "de" : "en", { month: 'long' });
    const day = currentArchiveDate.getDate();
    
    funFactEl.innerHTML = `
        "${t("warmest")} ${monthName} ${day}: ${maxTemp}°C (${maxYear}) | ${t("coldest")}: ${minTemp}°C (${minYear})"
    `;
}

async function updateThisDayInHistory(day, month, year, lat, lng) {
    const historyData = await loadThisDayInHistory(day, month, lat, lng);
    
    // Update the history list
    const historyList = document.getElementById("historyList");
    if (historyList) {
        historyList.innerHTML = historyData.map(item => `
            <div class="flex items-center justify-between p-3 bg-base-200 rounded-lg hover:bg-base-300 transition">
                <div class="flex items-center gap-3">
                    <span class="font-bold text-primary">${item.year}</span>
                    <span class="text-lg">${item.temp}°C</span>
                    <span class="text-2xl">${item.icon}</span>
                    <span class="text-sm opacity-70">${item.condition}</span>
                </div>
                ${item.record ? `<span class="badge badge-warning">${t(item.record)}</span>` : ''}
            </div>
        `).join('');
    }
    
    // Update the heading
    const heading = document.querySelector('#archiveResult h4');
    if (heading) {
        heading.innerHTML = `🕰️ ${t("thisDayInHistory")} (${new Date(year, month - 1, day).toLocaleDateString(lang === "lu" ? "de" : "en", { month: 'long', day: 'numeric' })})`;
    }
    
    // Update trend chart
    renderTrendChart(historyData);
    
    // Update fun fact
    setFunFact(historyData);
    
    // Update current archive date
    currentArchiveDate = new Date(year, month - 1, day);
    currentArchiveDay = day;
}

function setupDateNavigation(year, month, day, lat, lng) {
    const prevBtn = document.getElementById("prevDay");
    const nextBtn = document.getElementById("nextDay");
    const todayBtn = document.getElementById("todayBtn");
    
    if (!prevBtn || !nextBtn || !todayBtn) return;
    
    // Previous Day
    prevBtn.onclick = async () => {
        const newDate = new Date(year, month - 1, day);
        newDate.setDate(newDate.getDate() - 1);
        
        const newYear = newDate.getFullYear();
        const newMonth = newDate.getMonth() + 1;
        const newDay = newDate.getDate();
        
        // Update current day
        currentArchiveDay = newDay;
        
        // If month changed, reload full archive
        if (newMonth !== month || newYear !== year) {
            document.getElementById("archiveDate").value = `${newYear}-${newMonth.toString().padStart(2, '0')}`;
            document.getElementById("loadArchive").click();
            return;
        }
        
        // Otherwise just update "This Day in History"
        await updateThisDayInHistory(newDay, newMonth, newYear, lat, lng);
    };
    
    // Next Day
    nextBtn.onclick = async () => {
        const newDate = new Date(year, month - 1, day);
        newDate.setDate(newDate.getDate() + 1);
        
        const newYear = newDate.getFullYear();
        const newMonth = newDate.getMonth() + 1;
        const newDay = newDate.getDate();
        
        // Update current day
        currentArchiveDay = newDay;
        
        // If month changed, reload full archive
        if (newMonth !== month || newYear !== year) {
            document.getElementById("archiveDate").value = `${newYear}-${newMonth.toString().padStart(2, '0')}`;
            document.getElementById("loadArchive").click();
            return;
        }
        
        // Otherwise just update "This Day in History"
        await updateThisDayInHistory(newDay, newMonth, newYear, lat, lng);
    };
    
    // Today Button
    todayBtn.onclick = () => {
        const today = new Date();
        const todayYear = today.getFullYear();
        const todayMonth = today.getMonth() + 1;
        const todayDay = today.getDate();
        
        // If different month, reload full archive
        if (todayMonth !== month || todayYear !== year) {
            document.getElementById("archiveDate").value = `${todayYear}-${todayMonth.toString().padStart(2, '0')}`;
            document.getElementById("loadArchive").click();
        } else {
            // Same month, just update day
            currentArchiveDay = todayDay;
            updateThisDayInHistory(todayDay, todayMonth, todayYear, lat, lng);
        }
    };
}

function setupArchiveActions(year, month) {
    document.getElementById("exportArchive").onclick = () => {
        const data = {
            year, month,
            location: "Luxembourg (Findel)",
            source: "Open-Meteo Historical Weather API"
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `luxclima-archive-${year}-${month}.json`;
        a.click();
    };
    
    document.getElementById("shareArchive").onclick = () => {
        const text = `Check out the weather archive for ${year}-${month} in Luxembourg!`;
        if (navigator.share) {
            navigator.share({ text, title: 'LuxClima Archive' });
        } else {
            navigator.clipboard.writeText(text);
            alert('Link copied to clipboard!');
        }
    };
}