# Schemat systemu

Caly system opiera sie na **jednym exchange'u typu topic** o nazwie `kosmos`.
Routing keys decyduja gdzie trafia wiadomosc.

## Diagram

```mermaid
graph LR
    A1([Agencja A]):::ag
    A2([Agencja B]):::ag
    P1([Przewoznik 1<br/>osoby + ladunek]):::pr
    P2([Przewoznik 2<br/>ladunek + satelita]):::pr
    AD([Admin]):::ad

    EX{{kosmos<br/>topic exchange}}:::ex

    QO[/q.zlecenia.osoby/]
    QL[/q.zlecenia.ladunek/]
    QS[/q.zlecenia.satelita/]
    QAA[/q.agencja.AgencjaA/]
    QAB[/q.agencja.AgencjaB/]
    QP1[/q.przewoznik.Przewoznik1/]
    QP2[/q.przewoznik.Przewoznik2/]
    QAD[/q.admin/]

    A1 -- "zlecenie.osoby/ladunek/satelita" --> EX
    A2 -- "zlecenie.osoby/ladunek/satelita" --> EX
    P1 -- "potwierdzenie.AgencjaA/B" --> EX
    P2 -- "potwierdzenie.AgencjaA/B" --> EX
    AD -- "admin.agencje / admin.przewoznicy / admin.wszyscy" --> EX

    EX -- "zlecenie.osoby" --> QO
    EX -- "zlecenie.ladunek" --> QL
    EX -- "zlecenie.satelita" --> QS
    EX -- "potwierdzenie.AgencjaA + admin.agencje + admin.wszyscy" --> QAA
    EX -- "potwierdzenie.AgencjaB + admin.agencje + admin.wszyscy" --> QAB
    EX -- "admin.przewoznicy + admin.wszyscy" --> QP1
    EX -- "admin.przewoznicy + admin.wszyscy" --> QP2
    EX -- "#" --> QAD

    QO --> P1
    QL --> P1
    QL --> P2
    QS --> P2
    QAA --> A1
    QAB --> A2
    QP1 --> P1
    QP2 --> P2
    QAD --> AD

    classDef ag fill:#cce5ff,stroke:#004085
    classDef pr fill:#d4edda,stroke:#155724
    classDef ad fill:#fff3cd,stroke:#856404
    classDef ex fill:#f8d7da,stroke:#721c24
```

## Routing keys (klucze wiazania)

### Wysylanie:
| Kto wysyla | Routing key |
|------------|-------------|
| Agencja | `zlecenie.osoby` / `zlecenie.ladunek` / `zlecenie.satelita` |
| Przewoznik (potwierdzenie) | `potwierdzenie.<nazwa_agencji>` |
| Admin | `admin.agencje` / `admin.przewoznicy` / `admin.wszyscy` |

### Wiazania kolejek:
| Kolejka | Klucze wiazania | Po co |
|---------|-----------------|-------|
| `q.zlecenia.osoby` | `zlecenie.osoby` | wspoldzielona, kazdy przewoznik osob konsumuje |
| `q.zlecenia.ladunek` | `zlecenie.ladunek` | wspoldzielona |
| `q.zlecenia.satelita` | `zlecenie.satelita` | wspoldzielona |
| `q.agencja.<nazwa>` | `potwierdzenie.<nazwa>`, `admin.agencje`, `admin.wszyscy` | potwierdzenia + wiad. od admina |
| `q.przewoznik.<nazwa>` | `admin.przewoznicy`, `admin.wszyscy` | wiad. od admina dla przewoznika |
| `q.admin` | `#` | kopia kazdej wiadomosci w systemie |

## Dlaczego to dziala

### Pierwszy wolny przewoznik
Wszyscy przewoznicy obslugujacy dany typ konsumuja z **tej samej kolejki**
(np. dwoch przewoznikow z usluga "ladunek" konsumuje z `q.zlecenia.ladunek`).
RabbitMQ rozdziela wiadomosci, a `prefetch(1)` + recznie `ack` powoduja, ze
przewoznik dostaje nowe zlecenie dopiero po skonczeniu poprzedniego — wiec
nowe zlecenie zawsze leci do **pierwszego wolnego**.

### Tylko jeden przewoznik dostaje zlecenie
Zlecenie ma jeden routing key i trafia do **jednej** kolejki. Z jednej
kolejki tylko jeden konsument odbiera dana wiadomosc (work queue pattern).

### Admin widzi wszystko
`q.admin` ma binding `#` (wildcard topica) — pasuje do kazdego routing key,
wiec admin dostaje kopie wszystkich wiadomosci.

### Tryby admina
- `admin.agencje` -> tylko kolejki agencji (binding na ten klucz)
- `admin.przewoznicy` -> tylko kolejki przewoznikow
- `admin.wszyscy` -> kolejki agencji **i** przewoznikow (oba bindingi)
