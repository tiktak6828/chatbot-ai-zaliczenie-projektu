# Opis techniczny projektu — Weather AI Assistant

## Cel

Celem projektu jest stworzenie responsywnego chatbota WWW, który analizuje warunki pogodowe opisane przez użytkownika i rekomenduje odpowiedni ubiór.

## Architektura

```text
Frontend HTML/CSS
       ↓
JavaScript Chat Engine
       ↓
Analiza tekstu użytkownika
       ↓
Logika warunkowa + opcjonalnie OpenWeather API
       ↓
Rekomendacja ubioru
```

## Moduły

- `index.html` — struktura strony, sekcje, chatbot, przyciski.
- `style.css` — UI/UX, glassmorphism, responsywność, animacje.
- `script.js` — logika chatbota, DOM, LocalStorage, Fetch API.
- `assets/` — grafiki projektu.

## OpenWeather API

API jest obsługiwane przez komendę w czacie, np. `pogoda Warszawa`. Klucz API jest zapisywany lokalnie w przeglądarce przez przycisk `API key`, a nie commitowany do repozytorium.

## Testy manualne

Przykłady:

- `Zimno, -5°C, śnieg i wiatr` → rekomendacja zimowa.
- `Deszczowo, 10°C, silny deszcz` → rekomendacja na deszcz.
- `Słonecznie i gorąco, 30°C` → rekomendacja na upał.
- `Wietrznie, 15°C` → rekomendacja na wiatr.
- `Mgła i wilgoć, 8°C` → rekomendacja na mgłę.
- `pogoda Warszawa` → pobranie pogody live z API, jeśli zapisano klucz.
