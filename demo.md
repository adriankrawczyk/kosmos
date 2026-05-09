# Jak pokazac zadanie - krok po kroku

## 0. Przygotowanie (raz)

```
docker run -d --rm --name rabbit -p 5672:5672 -p 15672:15672 rabbitmq:management
npm install
```

Sprawdz panel: http://localhost:15672 (login: guest, haslo: guest).

## 1. Otworz 5 terminali

Wszystkie w folderze `kosmos/`. Najwygodniej rozlozyc je w 2 rzedach.

### Terminal 1 - Przewoznik 1 (osoby + ladunek)
```
node przewoznik.js Przewoznik1 osoby,ladunek
```

### Terminal 2 - Przewoznik 2 (ladunek + satelita)
```
node przewoznik.js Przewoznik2 ladunek,satelita
```

### Terminal 3 - Agencja A
```
node agencja.js AgencjaA
```

### Terminal 4 - Agencja B
```
node agencja.js AgencjaB
```

### Terminal 5 - Admin
```
node admin.js
```

## 2. Co pokazac (i co powiedziec)

### a) Schemat (2 pkt)
Otworz `schemat.md`. Pokaz:
- jeden exchange `kosmos` typu **topic**
- routing keys dla zlecen, potwierdzen, admina
- ze przewoznicy obslugujacy ten sam typ uslugi konsumuja z **tej samej** kolejki

### b) Agencje i Przewoznicy (5 pkt)
Po starcie wszystkich agencji widac w terminalach:
- agencje wysylaja losowe zlecenia (`>>> zlecenie #N: typ`)
- przewoznicy odbieraja **tylko te typy ktore obsluguja**
- po wykonaniu agencja dostaje potwierdzenie (`potwierdzenie zlecenia #N (...)`)

**Co podkreslic:**
- gdy leci `osoby` -> dostaje **tylko Przewoznik1** (bo P2 nie obsluguje osob)
- gdy leci `satelita` -> dostaje **tylko Przewoznik2**
- gdy leci `ladunek` -> dostaje **pierwszy wolny** z dwoch (czasem P1, czasem P2)
- jedno zlecenie nigdy nie idzie do dwoch przewoznikow naraz

### c) Admin (3 pkt)
W terminalu admina widac log **kazdej** wiadomosci w systemie:
- zlecenia agencji
- potwierdzenia przewoznikow
- wlasne wiadomosci admina

W konsoli admina wpisz:
```
a witajcie agencje
```
-> dostaja **tylko AgencjaA i AgencjaB**, przewoznicy nic nie widza.

```
p hej przewoznicy
```
-> dostaja **tylko Przewoznik1 i Przewoznik2**.

```
w ogloszenie dla wszystkich
```
-> dostaja **wszyscy** (4 podmioty).

## 3. Bonus - co mozna pokazac w panelu rabbita
http://localhost:15672 -> Queues - widac:
- `q.zlecenia.osoby/ladunek/satelita` - z liczba consumerow (1 lub 2)
- `q.agencja.AgencjaA/B` - po jednym konsumencie
- `q.przewoznik.Przewoznik1/2`
- `q.admin` z bindingiem `#`

W zakladce Exchanges -> `kosmos` mozna zobaczyc wszystkie bindingi.

## 4. Zatrzymanie
Ctrl+C w kazdym terminalu, potem:
```
docker stop rabbit
```
