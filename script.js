// ============================================================
//  WEATHER AI ASSISTANT — script.js
//  Technologie: Vanilla JS, DOM manipulation, if/else, switch,
//               LocalStorage, Fetch API, funkcje, animacje
// ============================================================

// ===== STAŁE I ZMIENNE GLOBALNE =====
const STORAGE_KEY_HISTORY  = 'weatherChatHistory';
const STORAGE_KEY_THEME    = 'weatherChatTheme';
const TYPING_DELAY_MS      = 1000;
let messageCount = 0;

// ===== INICJALIZACJA PO ZAŁADOWANIU STRONY =====
document.addEventListener('DOMContentLoaded', function () {
    setInitialTime();
    loadThemeFromStorage();
    loadChatHistory();
    updateMessageCounter();
    updateStorageStatus();
    updateApiStatus();
    setupEnterKey();
    setupSmoothScroll();
});

// ===== USTAWIENIE CZASU PIERWSZEJ WIADOMOŚCI =====
function setInitialTime() {
    const el = document.getElementById('initTime');
    if (el) el.textContent = getCurrentTime();
}

// ===== HELPER: Aktualny czas HH:MM =====
function getCurrentTime() {
    const now = new Date();
    const h   = String(now.getHours()).padStart(2, '0');
    const m   = String(now.getMinutes()).padStart(2, '0');
    return `${h}:${m}`;
}

// ===== GŁÓWNA FUNKCJA WYSYŁANIA WIADOMOŚCI =====
function sendMessage() {
    const input   = document.getElementById('chatInput');
    const sendBtn = document.getElementById('sendBtn');
    if (sendBtn.disabled) return;
    const text    = input.value.trim();

    if (!text) return;

    // Wyczyść i zablokuj input
    input.value  = '';
    sendBtn.disabled = true;

    // Ukryj przyciski szybkiego wyboru
    hideQuickButtons();

    // Dodaj wiadomość użytkownika do DOM
    addMessageToDOM(text, 'user');

    // Zapisz w LocalStorage
    saveMessageToStorage(text, 'user');

    // Pokaż animację pisania
    showTypingIndicator();

    // Generuj odpowiedź bota po opóźnieniu
    setTimeout(async function () {
        removeTypingIndicator();
        const response = await generateBotResponse(text);
        addMessageToDOM(response, 'bot');
        saveMessageToStorage(response, 'bot');
        sendBtn.disabled = false;
        updateMessageCounter();
        input.focus();
    }, TYPING_DELAY_MS);
}

// ===== DODAJ WIADOMOŚĆ DO DOM =====
function addMessageToDOM(text, sender) {
    const messages  = document.getElementById('chatMessages');
    const msgDiv    = document.createElement('div');
    const avatar    = sender === 'bot' ? '🤖' : '👤';
    const time      = getCurrentTime();

    msgDiv.classList.add('message', sender);

    // Jeśli bot — używaj innerHTML (HTML w odpowiedzi), user — textContent (XSS-safe)
    const bubbleContent = sender === 'bot'
        ? `<div class="message-bubble">${text}</div>`
        : `<div class="message-bubble">${escapeHtml(text)}</div>`;

    msgDiv.innerHTML = `
        <div class="message-avatar">${avatar}</div>
        <div class="message-content">
            ${bubbleContent}
            <div class="message-time">${time}</div>
        </div>
    `;

    messages.appendChild(msgDiv);
    scrollToBottom();
    messageCount++;
}

// ===== HELPER: Escape HTML (zabezpieczenie XSS) =====
function escapeHtml(str) {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

// ===== ANIMACJA PISANIA (typing indicator) =====
function showTypingIndicator() {
    const messages = document.getElementById('chatMessages');
    const div      = document.createElement('div');
    div.id         = 'typingIndicator';
    div.classList.add('message', 'bot');
    div.innerHTML  = `
        <div class="message-avatar">🤖</div>
        <div class="message-content">
            <div class="message-bubble">
                <div class="typing-indicator">
                    <span></span><span></span><span></span>
                </div>
            </div>
        </div>
    `;
    messages.appendChild(div);
    scrollToBottom();
}

function removeTypingIndicator() {
    const el = document.getElementById('typingIndicator');
    if (el) el.remove();
}

// ===== AUTO SCROLL NA DÓŁ =====
function scrollToBottom() {
    const messages = document.getElementById('chatMessages');
    messages.scrollTop = messages.scrollHeight;
}

// ===== UKRYJ SZYBKIE PRZYCISKI PO PIERWSZEJ WIADOMOŚCI =====
function hideQuickButtons() {
    const btns = document.getElementById('quickBtns');
    if (btns) {
        btns.style.transition = 'opacity 0.3s';
        btns.style.opacity    = '0';
        setTimeout(() => { btns.style.display = 'none'; }, 300);
    }
}

// ===== SZYBKIE WYSYŁANIE (klik na chip) =====
function quickSend(text) {
    if (document.getElementById('sendBtn').disabled) return;
    const input = document.getElementById('chatInput');
    input.value = text;
    sendMessage();
}

// ===== LICZNIK WIADOMOŚCI =====
function updateMessageCounter() {
    const el = document.getElementById('msgCount');
    if (el) el.textContent = `${messageCount} wiadomości`;
}

// ============================================================
//  GŁÓWNA LOGIKA CHATBOTA
//  Używa: if/else, switch, funcji pomocniczych
// ============================================================

async function generateBotResponse(userInput) {
    const apiCity = parseWeatherApiCommand(userInput);

    // Komenda API działa tylko wtedy, gdy użytkownik wyraźnie prosi o pogodę live,
    // np. "pogoda Warszawa" albo "weather London".
    if (apiCity) {
        return await getApiBotResponse(apiCity);
    }

    return generateLocalBotResponse(userInput);
}

function generateLocalBotResponse(userInput) {
    const lower = userInput.toLowerCase();

    // ===== SWITCH: Specjalne komendy =====
    switch (true) {
        case lower.includes('cześć') || lower.includes('hej') || lower.includes('witaj'):
            return getGreetingResponse();

        case lower.includes('pomoc') || lower.includes('help'):
            return getHelpResponse();

        case lower.includes('dziękuję') || lower.includes('dzięki'):
            return '😊 Nie ma za co! Miłego dnia i ubierz się odpowiednio do pogody! 🌤️';

        case lower.includes('historia') || lower.includes('poprzedni'):
            return getHistoryInfo();

        case lower.includes('api') && lower.includes('klucz'):
            return '🔑 Aby skonfigurować OpenWeather API, kliknij przycisk <strong>"🔑 API key"</strong> pod czatem. Klucz zostanie zapisany tylko lokalnie w Twojej przeglądarce.';
    }

    // ===== IF/ELSE: Analiza warunków pogodowych =====
    // Priorytet: najpierw zjawiska pogodowe, potem sama temperatura.

    // MRÓZ I ŚNIEG
    if (lower.includes('mróz') || lower.includes('minus') || lower.includes('śnieg') ||
        lower.includes('blizzard') || lower.includes('zamieć') ||
        containsTemperature(lower, -30, -1)) {
        return getWinterResponse(lower);
    }

    // DESZCZ I BURZA
    else if (lower.includes('deszcz') || lower.includes('mżawka') ||
             lower.includes('burza') || lower.includes('pioruny') ||
             lower.includes('ulewa')) {
        return getRainResponse(lower);
    }

    // WIATR — przed chłodem, żeby tekst "Wietrznie, 15°C" nie wpadał w samą temperaturę.
    else if (lower.includes('wiatr') || lower.includes('wichura') ||
             lower.includes('wietrzno') || lower.includes('wietrznie') ||
             lower.includes('huragan')) {
        return getWindyResponse();
    }

    // MGŁA I WILGOĆ — przed chłodem, żeby "Mgła i wilgoć, 8°C" dawało poprawny scenariusz.
    else if (lower.includes('mgła') || lower.includes('mglisty') ||
             lower.includes('mgliście') || lower.includes('wilgotno') ||
             lower.includes('wilgoć') || lower.includes('para')) {
        return getFoggyResponse();
    }

    // UPAŁ I GORĄCO
    else if (lower.includes('upał') || lower.includes('gorąco') ||
             lower.includes('upal') || lower.includes('skwar') ||
             containsTemperature(lower, 28, 50)) {
        return getHeatResponse();
    }

    // CIEPŁO / WIOSNA / LATO
    else if (lower.includes('ciepło') || lower.includes('słonecznie') ||
             lower.includes('słońce') || lower.includes('wiosna') ||
             lower.includes('lato') || containsTemperature(lower, 18, 27)) {
        return getWarmResponse();
    }

    // ZIMNO / CHŁÓD
    else if (lower.includes('zimno') || lower.includes('chłodno') ||
             lower.includes('jesień') || lower.includes('pochmurno') ||
             containsTemperature(lower, 0, 17)) {
        return getColdResponse();
    }

    // DOMYŚLNA ODPOWIEDŹ
    else {
        return getDefaultResponse(userInput);
    }
}

// ===== HELPER: Wykrycie temperatury liczbowej w tekście =====
function containsTemperature(text, min, max) {
    const regex = /(-?\d+)\s*°?[cC°]?/g;
    let match;
    while ((match = regex.exec(text)) !== null) {
        const temp = parseInt(match[1]);
        if (temp >= min && temp <= max) return true;
    }
    return false;
}

// ============================================================
//  FUNKCJE GENEROWANIA ODPOWIEDZI
// ============================================================

function getWinterResponse(lower) {
    const extra = lower.includes('rower') || lower.includes('jazd')
        ? '<br><br>🚴 <strong>Na rower:</strong> Dodaj termiczną balaclawę i ochraniacze na buty.'
        : '';
    return `❄️ <strong>Rekomendacja zimowa:</strong><br><br>
🧥 <strong>Kurtka:</strong> Puchowa kurtka z membraną lub parka z ocieplaczem<br>
🧣 <strong>Warstwy:</strong> Termoaktywna bielizna + wełniany sweter<br>
👖 <strong>Spodnie:</strong> Ocieplane spodnie lub wełniane legginsy pod spodniami<br>
👢 <strong>Buty:</strong> Śniegowce lub zimowe buty trekkingowe (co najmniej -20°C)<br>
🧤 <strong>Akcesoria:</strong> Czapka wełniana, szalik, rękawiczki narciarskie, kominiarka<br>
🔥 <strong>Bielizna termiczna</strong> to absolutna podstawa!${extra}<br><br>
<em>💡 Zasada warstw: baza termiczna → ciepła warstwa → wiatrówka/kurtka</em>`;
}

function getRainResponse(lower) {
    const isHeavy = lower.includes('ulewa') || lower.includes('burza');
    return `🌧️ <strong>Rekomendacja na deszcz:</strong><br><br>
🧥 <strong>Kurtka:</strong> ${isHeavy ? 'Ciężka kurtka hardshell, wodoodporność co najmniej 10 000 mm' : 'Lekka kurtka przeciwdeszczowa lub peleryna'}<br>
👕 <strong>Warstwy:</strong> Bluza polarowa lub lekki sweter<br>
👖 <strong>Spodnie:</strong> Spodnie szybkoschnące lub trekkingowe<br>
👟 <strong>Buty:</strong> ${isHeavy ? 'Kalosze gumowe' : 'Wodoodporne buty z membraną Gore-Tex'}<br>
☔ <strong>Akcesoria:</strong> Parasol, wodoodporny plecak z pokrowcem<br><br>
<em>💡 Unikaj bawełny — mokra bawełna wychładza ciało!</em>`;
}

function getHeatResponse() {
    return `☀️ <strong>Rekomendacja na upał:</strong><br><br>
👕 <strong>Góra:</strong> Lekka koszulka bawełniana lub lniana (oddychające tkaniny)<br>
🩳 <strong>Dół:</strong> Luźne szorty, lniane spodnie lub letnia sukienka<br>
👟 <strong>Buty:</strong> Lekkie sandały, klapki sportowe lub trampki z siateczki<br>
🧢 <strong>Akcesoria:</strong> Czapka z szerokim rondem lub kapelusz, okulary przeciwsłoneczne<br>
🧴 <strong>Ochrona:</strong> Krem z filtrem SPF 30+ — bezwzględnie obowiązkowo!<br><br>
<em>💧 Pamiętaj o nawadnianiu: minimum 2 litry wody dziennie podczas upału!</em>`;
}

function getWarmResponse() {
    return `🌤️ <strong>Rekomendacja na ciepły dzień:</strong><br><br>
👕 <strong>Góra:</strong> Koszulka z krótkim rękawem lub lekka koszula<br>
👖 <strong>Dół:</strong> Lekkie spodnie, jeansy lub midi-sukienka<br>
👟 <strong>Buty:</strong> Trampki, mokasyny lub lekkie buty na co dzień<br>
🕶️ <strong>Akcesoria:</strong> Okulary przeciwsłoneczne, lekka kurtka na wieczór<br><br>
<em>💡 Wieczorami temperatura może spaść — weź lekką kurtkę lub kardigan!</em>`;
}

function getColdResponse() {
    return `🌬️ <strong>Rekomendacja na chłodny dzień:</strong><br><br>
🧥 <strong>Kurtka:</strong> Softshell, wiatrówka lub lekka kurtka przejściowa<br>
👕 <strong>Warstwy:</strong> Bluza z kapturem lub cienki sweter<br>
👖 <strong>Spodnie:</strong> Jeansy lub spodnie materiałowe<br>
👟 <strong>Buty:</strong> Sneakersy z grubszą podeszwą lub botki<br>
🧣 <strong>Akcesoria:</strong> Lekki szalik, ewentualnie czapka<br><br>
<em>💡 Zasada: 15°C = długi rękaw, poniżej 10°C = definitywnie kurtka!</em>`;
}

function getWindyResponse() {
    return `💨 <strong>Rekomendacja na wietrznie:</strong><br><br>
🧥 <strong>Kurtka:</strong> Wiatrówka lub softshell (chroni przed podmuchami)<br>
👕 <strong>Warstwy:</strong> Bluza z kapturem — kaptur to Twój przyjaciel!<br>
👖 <strong>Spodnie:</strong> Przylegające spodnie — luźne "łapią" wiatr<br>
👟 <strong>Buty:</strong> Buty z dobrą przyczepnością do podłoża<br>
🧢 <strong>Akcesoria:</strong> Czapka dopasowana (nie zleci!), ciasny szalik<br><br>
<em>💡 Odczuwalna temperatura przy wietrze jest nawet 5-8°C niższa!</em>`;
}

function getFoggyResponse() {
    return `🌫️ <strong>Rekomendacja na mgłę i wilgoć:</strong><br><br>
🧥 <strong>Kurtka:</strong> Wodoodporna kurtka lub impregnowany płaszcz<br>
👕 <strong>Warstwy:</strong> Bluza z mikrofibry lub merynos (nie chłoną wilgoci)<br>
👖 <strong>Spodnie:</strong> Tkaniny odprowadzające wilgoć<br>
👟 <strong>Buty:</strong> Wodoodporne z suchą wkładką<br>
🌂 <strong>Akcesoria:</strong> Mały parasol składany na wszelki wypadek<br><br>
<em>💡 Mgła zwilża ubranie — unikaj bawełnianych tkanin!</em>`;
}

function getGreetingResponse() {
    const hour = new Date().getHours();
    let greeting = 'Cześć';
    if (hour < 12) greeting = 'Dzień dobry';
    else if (hour >= 20) greeting = 'Dobry wieczór';

    return `${greeting}! 👋 Jestem <strong>Weather AI Assistant</strong>.<br><br>
Opisz mi aktualną pogodę, a przygotuję dla Ciebie idealną stylizację!<br><br>
<em>Przykład: "Jest 5°C, deszcz i wiatr 20 km/h"</em>`;
}

function getHelpResponse() {
    return `ℹ️ <strong>Jak korzystać z chatbota?</strong><br><br>
Opisz mi pogodę używając słów-kluczy:<br>
❄️ zimno, mróz, śnieg, minus<br>
🌧️ deszcz, mżawka, burza, ulewa<br>
☀️ słońce, upał, gorąco, ciepło<br>
💨 wiatr, wichura, wietrzno<br>
🌫️ mgła, wilgotno<br><br>
<em>Możesz też podać temperaturę w stopniach!</em>`;
}

function getHistoryInfo() {
    const history = loadStoredHistory();
    const count   = history.length;
    return `💾 <strong>Historia rozmów:</strong><br><br>
Masz zapisanych <strong>${count}</strong> wiadomości w LocalStorage.<br><br>
<em>Historia jest zachowywana lokalnie w Twojej przeglądarce — nie wysyłamy danych na serwer.</em>`;
}

function getDefaultResponse(userInput) {
    return `🤔 Hmm... nie rozpoznałem konkretnych warunków pogodowych.<br><br>
Spróbuj podać:<br>
🌡️ <strong>Temperaturę</strong> — np. "5°C" lub "zimno"<br>
🌧️ <strong>Opady</strong> — np. "deszcz", "śnieg"<br>
💨 <strong>Wiatr</strong> — np. "wietrznie" lub "spokojnie"<br><br>
<em>Przykład: "Dziś jest 10°C, pochmurno i lekki wiatr"</em>`;
}

// ============================================================
//  LOCALSTORAGE — Zapis i odczyt historii rozmów
// ============================================================

function saveMessageToStorage(text, sender) {
    const history = loadStoredHistory();
    history.push({
        text:   text,
        sender: sender,
        time:   getCurrentTime(),
        date:   new Date().toLocaleDateString('pl-PL')
    });
    // Limit historii: max 100 wiadomości
    if (history.length > 100) history.shift();
    localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
    updateStorageStatus();
}

function loadStoredHistory() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY_HISTORY);
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        return [];
    }
}

function loadChatHistory() {
    const history = loadStoredHistory();
    if (history.length === 0) return;

    const messages = document.getElementById('chatMessages');

    history.forEach(function (item) {
        const msgDiv  = document.createElement('div');
        const avatar  = item.sender === 'bot' ? '🤖' : '👤';
        msgDiv.classList.add('message', item.sender);

        const bubbleContent = item.sender === 'bot'
            ? `<div class="message-bubble">${item.text}</div>`
            : `<div class="message-bubble">${escapeHtml(item.text)}</div>`;

        msgDiv.innerHTML = `
            <div class="message-avatar">${avatar}</div>
            <div class="message-content">
                ${bubbleContent}
                <div class="message-time">${item.date} ${item.time}</div>
            </div>
        `;
        messages.appendChild(msgDiv);
        messageCount++;
    });

    scrollToBottom();
    updateStorageStatus();
}

function clearHistory() {
    localStorage.removeItem(STORAGE_KEY_HISTORY);
    const messages = document.getElementById('chatMessages');
    messages.innerHTML = '';
    messageCount = 0;
    updateMessageCounter();

    // Przywróć wiadomość powitalną
    addMessageToDOM(
        'Cześć! 👋 Historia wyczyszczona. Opisz mi aktualną pogodę — dobiorę dla Ciebie idealną stylizację! 🧥',
        'bot'
    );
    messageCount = 0;
    updateMessageCounter();
    updateStorageStatus();
}

function updateStorageStatus() {
    const el = document.getElementById('storageStatus');
    if (!el) return;
    const history = loadStoredHistory();
    el.textContent = history.length > 0 ? `${history.length} msg.` : 'puste';
}

// ============================================================
//  DARK / LIGHT MODE TOGGLE
// ============================================================

function toggleDarkMode() {
    const body = document.body;
    const btn  = document.getElementById('darkModeBtn');
    body.classList.toggle('light-mode');

    const isLight = body.classList.contains('light-mode');
    btn.textContent = isLight ? '☀️' : '🌙';
    localStorage.setItem(STORAGE_KEY_THEME, isLight ? 'light' : 'dark');
}

function loadThemeFromStorage() {
    const saved = localStorage.getItem(STORAGE_KEY_THEME);
    if (saved === 'light') {
        document.body.classList.add('light-mode');
        const btn = document.getElementById('darkModeBtn');
        if (btn) btn.textContent = '☀️';
    }
}

// ============================================================
//  SETUP: Enter Key + Smooth Scroll
// ============================================================

function setupEnterKey() {
    const input = document.getElementById('chatInput');
    if (!input) return;
    input.addEventListener('keypress', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
}

function setupSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });
}

function scrollToChat() {
    const el = document.getElementById('chatbot');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
}

// ============================================================
//  OPENWEATHER API — Fetch API + LocalStorage
//  Użytkownik zapisuje klucz lokalnie przez przycisk "API key".
//  Przykładowa komenda w czacie: "pogoda Warszawa"
// ============================================================

const STORAGE_KEY_API = 'weatherApiKey';
const WEATHER_API_URL = 'https://api.openweathermap.org/data/2.5/weather';

function getWeatherApiKey() {
    return localStorage.getItem(STORAGE_KEY_API) || '';
}

function setWeatherApiKey() {
    const current = getWeatherApiKey();
    const key = prompt('Wklej klucz API OpenWeather. Zostanie zapisany tylko lokalnie w tej przeglądarce:', current);

    if (key === null) return;

    const trimmed = key.trim();

    if (!trimmed) {
        localStorage.removeItem(STORAGE_KEY_API);
        updateApiStatus();
        addMessageToDOM('🔐 Klucz OpenWeather API został usunięty z LocalStorage.', 'bot');
        return;
    }

    localStorage.setItem(STORAGE_KEY_API, trimmed);
    updateApiStatus();
    addMessageToDOM('✅ Klucz OpenWeather API zapisany lokalnie. Teraz wpisz np. <strong>pogoda Warszawa</strong> albo <strong>weather London</strong>.', 'bot');
}

function clearWeatherApiKey() {
    localStorage.removeItem(STORAGE_KEY_API);
    updateApiStatus();
    addMessageToDOM('🔐 Klucz OpenWeather API został usunięty z LocalStorage.', 'bot');
}

function updateApiStatus() {
    const el = document.getElementById('apiStatus');
    if (!el) return;
    el.textContent = getWeatherApiKey() ? 'aktywny' : 'brak klucza';
}

function parseWeatherApiCommand(input) {
    const text = input.trim();
    const patterns = [
        /^pogoda\s+(?:w\s+)?(.+)$/i,
        /^weather\s+(?:in\s+)?(.+)$/i,
        /^sprawdź\s+pogodę\s+(?:w\s+)?(.+)$/i,
        /^sprawdz\s+pogode\s+(?:w\s+)?(.+)$/i
    ];

    for (const pattern of patterns) {
        const match = text.match(pattern);
        if (match && match[1]) {
            return match[1].replace(/[.!?]+$/g, '').trim().slice(0, 60);
        }
    }

    return null;
}

async function getApiBotResponse(city) {
    if (!getWeatherApiKey()) {
        return `🔑 <strong>OpenWeather API nie jest jeszcze skonfigurowane.</strong><br><br>
Kliknij przycisk <strong>"🔑 API key"</strong> pod czatem, wklej swój klucz API, a potem wpisz np.:<br>
<code>pogoda Warszawa</code><br>
<code>weather London</code><br><br>
<em>Klucz jest przechowywany tylko lokalnie w LocalStorage Twojej przeglądarki.</em>`;
    }

    try {
        const data = await fetchWeatherByCity(city);
        const description = buildWeatherDescription(data);
        const recommendation = generateLocalBotResponse(description);

        return `🌍 <strong>Pogoda live z OpenWeather dla: ${escapeHtml(data.name)}</strong><br><br>
🌡️ <strong>Temperatura:</strong> ${Math.round(data.main.temp)}°C<br>
🌤️ <strong>Warunki:</strong> ${escapeHtml(data.weather[0].description)}<br>
💨 <strong>Wiatr:</strong> ${Math.round(data.wind.speed * 3.6)} km/h<br>
💧 <strong>Wilgotność:</strong> ${data.main.humidity}%<br><br>
${recommendation}`;
    } catch (error) {
        console.error('OpenWeather API błąd:', error);
        return `⚠️ <strong>Nie udało się pobrać pogody dla miasta:</strong> ${escapeHtml(city)}.<br><br>
Sprawdź nazwę miasta, klucz API oraz połączenie z internetem. Przykład poprawnej komendy:<br>
<code>pogoda Warszawa</code>`;
    }
}

async function fetchWeatherByCity(city) {
    const key = getWeatherApiKey();
    const url = `${WEATHER_API_URL}?q=${encodeURIComponent(city)}&units=metric&lang=pl&appid=${encodeURIComponent(key)}`;
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    return await response.json();
}

function buildWeatherDescription(data) {
    const temp = Math.round(data.main.temp);
    const desc = data.weather[0].description.toLowerCase();
    const wind = Math.round(data.wind.speed * 3.6); // m/s → km/h

    let text = `${temp}°C, ${desc}`;

    if (wind >= 25) text += `, mocny wiatr ${wind} km/h, wietrznie`;
    if (desc.includes('rain') || desc.includes('deszcz') || desc.includes('mżawka')) text += ', deszcz';
    if (desc.includes('snow') || desc.includes('śnieg')) text += ', śnieg';
    if (desc.includes('fog') || desc.includes('mist') || desc.includes('mgła')) text += ', mgła';
    if (desc.includes('thunder') || desc.includes('burza')) text += ', burza';
    if (desc.includes('clear') || desc.includes('słonecznie') || desc.includes('bezchmurnie')) text += ', słonecznie';

    return text;
}
