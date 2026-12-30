# Filmownia

Paczka do robienia filmów animowanych razem z Claude: szesnaście skilli (instrukcji dla agenta) i mały silnik, który rysuje ujęcia na karcie graficznej i **wypala je raz** do zwykłego wideo.

![Malowana plansza, która mówi, mruga i rusza głową](docs/mowi.webp)

**To jest jedna nieruchoma plansza.** Paczka wyjmuje postać z tła i ożywia sam rysunek: usta, powieki, oczy, brwi, głowę. Kreska i kolory zostają takie, jak je namalowano. Tak samo zadziała z Twoimi planszami.

![Cztery ujęcia: rozmowa, zbliżenie, chata z ogniem, zimowa wieś](docs/kadry.webp)

Całość w ruchu, 14 sekund, bez głosu: [docs/pokaz.mp4](docs/pokaz.mp4). W dwóch górnych ujęciach postać mówi, w dwóch dolnych żyje miejsce: płomienie i blask pieca, iskry, śnieg, ruch kamery.

![Ręka wycięta z planszy macha, łokieć trzyma się pod rękawem](docs/macha.webp)

**Z tej planszy wycięto jedno przedramię.** Macha w łokciu i w nadgarstku, a rękaw zakrywa zawias.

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
| usta otwierają się od głośności | jedenaście kształtów ust, ustawionych w czasie według nagrania |
| plansza przesuwana pod kamerą | postać stawia kroki, a stopa zostaje tam, gdzie stanęła |
| usta i oczy to małe naklejki na planszy | ruszają się piksele samej planszy, w pełnej ostrości |
| tło jedzie razem z postacią | postać odcięta od tła, osobna ostrość i osobny ruch |
| ręce i tułów stoją jak na zdjęciu | przedramię albo cała ręka wycięta z planszy: wskazuje, macha, podnosi kubek |
| głowa patrzy tylko w jedną stronę | trzy plansze tej samej osoby i obrót schowany za mrugnięciem |
| cisza albo jedna muzyka pod wszystkim | pokój, las, deszcz, tłum, drzwi, kubek i muzyka z jednego motywu, robione kodem, bez licencji |
| złe ujęcia wyrzucane po zrobieniu | szkic całego filmu z głosami, zanim powstanie pierwsze ujęcie |
| twarz co ujęcie trochę inna | jedna postać dla całego filmu albo jedna plansza z ruchomą twarzą |

Stare plansze i głosy się nie marnują: `kit/unpack.mjs` wyjmuje je z odcinka, a gotowa plansza z zamkniętymi ustami może mówić, mrugać, patrzeć i ruszać głową. Powiedz agentowi: „Weź najlepszą scenę z tego odcinka, ożyw jej plansze i pokaż mi starą i nową wersję obok siebie”.

## Czego ta paczka nie umie

- Postać z kodu jest prosta i czysta, nie malarska. Najpiękniejsze zbliżenia nadal dają Twoje plansze.
- Jedna plansza obraca głowę o około 8 stopni, do większego obrotu trzeba trzech. Plansza nie chodzi: do chodzenia jest postać z kodu.
- Wycięta dłoń się nie zaciska. Inny kształt dłoni to druga plansza.
- Usta trafiają w nagranie wtedy, gdy wpisany tekst jest dokładnie tym, co słychać. W próbie na trzech kwestiach syntetycznego głosu właściwy kształt był przez 84 do 89 % czasu. Krzyku, szeptu i śpiewu nikt nie zmierzył.
- Dźwięki i muzyka z kodu są proste. Prawdziwego konia ani orkiestry nie zastąpią.
- Plansz paczka nie maluje. Daje gotowe polecenia dla generatora obrazów i sprawdza to, co z niego wyjdzie.
- Sprawdzone na Windows z kartą NVIDIA. Na Macu i Linuksie powinno działać, ale nikt tego jeszcze nie sprawdził.
- Czy scena wzrusza albo śmieszy, powie tylko człowiek.

## Co jest w środku

| Miejsce | Co to |
|---|---|
| `AGENTS.md` | wyjaśnienie dla agenta: po co to wszystko i jak pracować |
| `.claude/skills/film` | od tego zaczyna się praca: kolejność i wybór drogi dla ujęcia |
| `.claude/skills/film-*` | scenopis, szkic filmu, plansze, gra twarzą, obroty głowy, ręce, ruch, trudne ujęcia, obraz, dźwięk, tytuły i przejścia, wypalanie, sprawdzanie, publikacja, serial |
| `kit/film.mjs` | szkic, plansze, podgląd, wypalanie, sprawdzanie, montaż, zwiastun, wersja pionowa, porównanie odcinków |
| `kit/audit.mjs`, `kit/unpack.mjs` | przegląd gotowych filmów, rozpakowanie starego odcinka |
| `kit/demo` | prosty film testowy rysowany kodem: sprawdza chód, usta i kartę graficzną na nowym komputerze. To nie wzór wyglądu |

## Prawa

Kod i skille są na licencji MIT (plik `LICENSE`). Obrazy i film z folderu `docs/` pokazują tylko, co paczka potrafi. Nie są objęte tą licencją i nie wolno ich używać we własnych pracach.
