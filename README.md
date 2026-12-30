# Filmownia

Paczka do robienia filmów animowanych razem z Claude: osiem skilli (instrukcji dla agenta) i mały silnik, który rysuje ujęcia na karcie graficznej i **wypala je raz** do zwykłego wideo.

![Cztery ujęcia z filmu próbnego](docs/latarnik.webp)

Film próbny (14 sekund, wszystko narysowane kodem): [docs/latarnik.mp4](docs/latarnik.mp4). Nie ma w nim głosu, tylko kroki i wiatr: pokazuje ruch, usta i spójność postaci.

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
| twarz co ujęcie trochę inna | jedna postać dla całego filmu albo jedna plansza z ruchomą twarzą |

Stare plansze i głosy się nie marnują: `kit/unpack.mjs` wyjmuje je z odcinka, a gotowa plansza z zamkniętymi ustami może mówić, mrugać i ruszać głową.

## Czego ta paczka nie umie

- Postać z kodu jest prosta i czysta, nie malarska. Najpiękniejsze zbliżenia nadal dają Twoje plansze.
- Plansza obraca głowę o około 15 stopni i nie chodzi. Do chodzenia jest postać z kodu.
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
