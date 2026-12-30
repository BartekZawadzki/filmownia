# Filmownia

Paczka do robienia filmów animowanych razem z Claude: osiem skilli (instrukcji dla agenta) i mały silnik, który rysuje ujęcia na karcie graficznej i **wypala je raz** do zwykłego wideo.

**Najlepszy obraz dają Twoje własne plansze.** Paczka odcina postać od tła i ożywia samą planszę: usta, powieki, oczy, brwi, głowę, warkocz, światło ognia, śnieg za oknem. Kreska i kolory zostają Twoje.

![Cztery ujęcia z filmu próbnego](docs/latarnik.webp)

[docs/latarnik.mp4](docs/latarnik.mp4) to **test mechaniki, nie wzór wyglądu**: 14 sekund narysowane w całości kodem, bez malarza i bez głosu. Sprawdza chód, usta i spójność postaci na nowym komputerze.

## Start

1. Zainstaluj [Node 22 lub nowszy](https://nodejs.org), [ffmpeg](https://ffmpeg.org/download.html) (na Windows: `winget install Gyan.FFmpeg`) oraz aktualną przeglądarkę Chrome lub Edge.
2. Pobierz paczkę i otwórz jej folder w Claude Code:
   ```
   git clone https://github.com/BartekZawadzki/filmownia
   cd filmownia
   claude
   ```
   Skille leżą w `.claude/skills`, więc Claude widzi je od razu. Nic więcej nie instalujesz.
3. Napisz do niego na przykład:
   - „Sprawdź, czy wszystko działa na tym komputerze, i zrób film próbny.”
   - „Obejrzyj moje odcinki w folderze X i powiedz, co najbardziej psuje odbiór.”
   - „Weź ten odcinek i popraw 10 najgorszych ujęć: twarze i ruch.”
   - „Zróbmy nowy film, 60 sekund, o …”

Swoje filmy trzymaj w `films/`. Ten folder nie należy do paczki, więc `git pull` go nie ruszy. Rób jego kopie.

## Co się zmienia w stosunku do odcinka w jednym pliku HTML

| Teraz | Tutaj |
|---|---|
| obraz składa się na żywo u widza | rysowany raz u Ciebie, widz dostaje zwykłe wideo |
| cały odcinek siedzi w stronie i musi się pobrać przed pierwszym obrazem | do kliknięcia pobiera się tylko strona i plakat |
| usta otwierają się od głośności | jedenaście kształtów ust, z tekstu kwestii |
| plansza przesuwana pod kamerą | postać stawia kroki, a stopa zostaje tam, gdzie stanęła |
| usta i oczy to małe naklejki na planszy | ruszają się piksele samej planszy, w pełnej ostrości |
| tło jedzie razem z postacią | postać odcięta od tła, osobna ostrość i osobny ruch |
| twarz co ujęcie trochę inna | jedna postać dla całego filmu albo jedna plansza z ruchomą twarzą |

Stare plansze i głosy się nie marnują: `kit/unpack.mjs` wyjmuje je z odcinka, a gotowa plansza z zamkniętymi ustami może mówić, mrugać, patrzeć i ruszać głową. Powiedz agentowi: „Weź najlepszą scenę z tego odcinka, ożyw jej plansze i pokaż mi starą i nową wersję obok siebie”.

## Czego ta paczka nie umie

- Postać z kodu jest prosta i czysta, nie malarska. Najpiękniejsze zbliżenia nadal dają Twoje plansze.
- Plansza obraca głowę o około 8 stopni i nie chodzi. Do chodzenia jest postać z kodu.
- Usta są rozłożone w czasie według tekstu, a nie rozpoznane z dźwięku. Przy bardzo bliskim ujęciu trzeba je poprawić ręcznie.
- Sprawdzone na Windows z kartą NVIDIA. Na Macu i Linuksie powinno działać, ale nikt tego jeszcze nie sprawdził.
- Czy scena wzrusza albo śmieszy, powie tylko człowiek.

## Co jest w środku

| Miejsce | Co to |
|---|---|
| `AGENTS.md` | wyjaśnienie dla agenta: po co to wszystko i jak pracować |
| `.claude/skills/film` | od tego zaczyna się praca: kolejność i wybór drogi dla ujęcia |
| `.claude/skills/film-*` | scenopis, gra twarzą, ruch, obraz, dźwięk, wypalanie, sprawdzanie |
| `kit/film.mjs` | podgląd, wypalanie, sprawdzanie, montaż |
| `kit/audit.mjs`, `kit/unpack.mjs` | przegląd gotowych filmów, rozpakowanie starego odcinka |
| `kit/demo` | film próbny, od którego kopiuje się nowy |
