# Weather AI Assistant — Doradca Ubioru do Pogody

Inteligentny chatbot WWW, który analizuje pogodę wpisaną przez użytkownika i rekomenduje odpowiedni ubiór. Projekt został wykonany w technologiach: **HTML5, CSS3, Vanilla JavaScript, Git, GitHub, Responsive Web Design** oraz opcjonalnie **OpenWeather API przez Fetch API**.

## Funkcje

- interaktywny chatbot działający bezpośrednio na stronie WWW,
- analiza tekstu użytkownika: temperatura, deszcz, śnieg, wiatr, mgła, upał,
- dynamiczne rekomendacje ubioru,
- nowoczesny interfejs: glassmorphism, gradienty, animacje,
- responsive design dla desktop/tablet/mobile,
- LocalStorage dla historii rozmowy,
- dark/light mode,
- typing animation i auto scroll,
- opcjonalna pogoda live z OpenWeather API.

## Struktura projektu

```text
weather-chatbot/
├── index.html
├── style.css
├── script.js
├── README.md
├── .gitignore
├── docs/
│   ├── opis-techniczny.md
│   └── prezentacja-projektu.md
└── assets/
    ├── bot.png
    ├── background.jpg
    └── icons/
```

## Uruchomienie lokalne

Najprościej otworzyć plik `index.html` w przeglądarce.

Opcjonalnie można użyć lokalnego serwera w VS Code, np. rozszerzenia **Live Server**.

Test wysyłania wiadomości można uruchomić przez `node --test tests/send-message.test.js`
(Node.js 18+). Nie wymaga instalowania dodatkowych pakietów.

## OpenWeather API

Projekt obsługuje API bez wpisywania klucza do kodu źródłowego.

1. Załóż konto na OpenWeather.
2. Skopiuj swój API key.
3. Uruchom stronę.
4. Kliknij w chatbocie przycisk **🔑 API key**.
5. Wklej klucz.
6. Wpisz w czacie np.:

```text
pogoda Warszawa
weather London
sprawdź pogodę w Kraków
```

Klucz API jest zapisany tylko lokalnie w `LocalStorage` przeglądarki. Nie należy commitować prywatnych kluczy API do repozytorium GitHub.

## Przykładowe rozmowy

```text
Użytkownik: Zimno, -5°C, śnieg i wiatr
Bot: Rekomendacja zimowa: kurtka puchowa, bielizna termiczna, śniegowce...
```

```text
Użytkownik: Deszczowo, 10°C, silny deszcz
Bot: Rekomendacja na deszcz: kurtka przeciwdeszczowa, wodoodporne buty, parasol...
```

```text
Użytkownik: pogoda Warszawa
Bot: Pogoda live z OpenWeather dla Warszawy + rekomendacja ubioru.
```

## Git workflow

Przykładowe commity:

```bash
git add .
git commit -m "Initial project structure"

git add .
git commit -m "Added chatbot UI"

git add .
git commit -m "Implemented chatbot logic"

git add .
git commit -m "Added OpenWeather API integration"

git add .
git commit -m "Added documentation and responsive design"
```

## Deployment GitHub Pages

1. Wejdź do repozytorium na GitHub.
2. Otwórz **Settings**.
3. Wybierz **Pages**.
4. Source: branch `main`.
5. Folder: `/root`.
6. Kliknij **Save**.

Adres po publikacji:

```text
https://TWOJ-LOGIN.github.io/weather-chatbot
```

## Kryteria spełnione

| Wymaganie | Status |
|---|---|
| HTML5 | Tak |
| CSS3 | Tak |
| JavaScript Vanilla | Tak |
| Git/GitHub | Do wykonania w repozytorium |
| Responsive Web Design | Tak |
| LocalStorage | Tak |
| Fetch API | Tak |
| OpenWeather API | Tak, opcjonalnie po dodaniu klucza |
| GitHub Pages | Do wykonania po pushu |
| Dokumentacja | Tak |

## Autor

Projekt edukacyjny przygotowany na ćwiczenia techniczne: **GitHub + Repozytorium + Projekt AI Chatbot WWW**.
