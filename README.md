# Kosmos - system posredniczacy (RabbitMQ)

System pomiedzy Agencjami kosmicznymi a Przewoznikami z modulem admina.

## Wymagania
- Node.js
- RabbitMQ na `localhost:5672`

Najszybciej (Docker):
```
docker run -d --rm --name rabbit -p 5672:5672 -p 15672:15672 rabbitmq:management
```
Panel rabbita: http://localhost:15672 (guest/guest).

## Instalacja
```
npm install
```

## Uruchomienie
Patrz `demo.md` - tam jest krok po kroku scenariusz prezentacji.

## Pliki
- `kosmos.js` - polaczenie z rabbitem, exchange, helpery
- `agencja.js` - klient agencji
- `przewoznik.js` - klient przewoznika
- `admin.js` - moduł admina
- `schemat.md` - schemat dzialania systemu (wymagana dokumentacja)
- `demo.md` - co i jak pokazac na prezentacji
- `learn/index.html` - **interaktywna stronka tlumaczaca caly system linia po linii** (otworz w przegladarce)
