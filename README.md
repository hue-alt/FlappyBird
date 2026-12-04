# FlappyBird

Implementacja gry Flappy Bird z Wprowadzenia do Aplikacji Internetowych na Akademii Górniczo-Hutniczej.

## Funkcje

- Renderowanie na HTML5 Canvas (`288x512`) z animacją ptaka i przesuwającą się ziemią
- Płynny ruch ptaka z grawitacją, skokiem i obrotem
- Losowo generowane rury oraz wykrywanie kolizji
- Obsługa stanów gry (`START`, `PLAYING`, `FALLING`, `GAMEOVER`)
- Efekty dźwiękowe (`wing`, `point`, `hit`, `die`, `swoosh`) i zapętlona muzyka w tle
- Licznik punktów, ekran podsumowania Game Over oraz lista Top 5 i poprzedni wynik zapisywane w `localStorage`
- Restart gry przyciskiem `Play game` bez przeładowywania strony

## Sterowanie

- `Space` lub `ArrowUp` — start gry / skok
- Przycisk `Play game` — reset i nowa runda po przegranej

## Struktura projektu

- `index.html` — element canvas (`#gameboard`) i przycisk restartu (`#start-button`)
- `style.css` — układ Flexbox centrujący widok gry
- `script.js` — pętla gry, stany, fizyka, kolizje, dźwięk, rysowanie i zapis w `localStorage`
- `assets/` — grafiki gry, cyfry, ekrany UI i pliki dźwiękowe

## Uruchomienie lokalne

Uruchom lokalny serwer HTTP w katalogu projektu, na przykład:

```bash
python3 -m http.server
```

Następnie otwórz w przeglądarce `http://localhost:8000` (lub uruchom `index.html` bezpośrednio z IDE).

---

# FlappyBird

Implementation of the Flappy Bird game for the AGH UST Course *Introduction to the Web Applications*.

## Features

- HTML5 Canvas (`288x512`) rendering with sprite animation and scrolling ground
- Smooth bird movement with gravity, jumping, and rotation
- Random pipe obstacles and collision detection
- Finite state machine (`START`, `PLAYING`, `FALLING`, `GAMEOVER`)
- Sound effects (`wing`, `point`, `hit`, `die`, `swoosh`) and looping background music
- Score counter, Game Over summary panel, and Top 5 leaderboard + previous score persisted in `localStorage`
- In-place game restart via the `Play game` button without reloading the page

## Controls

- `Space` or `ArrowUp` — start the run / flap
- `Play game` button — reset and start a new round after Game Over

## Project Structure

- `index.html` — canvas element (`#gameboard`) and restart button (`#start-button`)
- `style.css` — Flexbox layout centering the game view
- `script.js` — game loop, state machine, physics, collision detection, audio, rendering, and `localStorage` persistence
- `assets/` — game sprites, UI digits/screens, and audio files

## Running Locally

Serve the repository folder with a local HTTP server, for example:

```bash
python3 -m http.server
```

Then open `http://localhost:8000` in your browser (or launch `index.html` directly from your IDE).
