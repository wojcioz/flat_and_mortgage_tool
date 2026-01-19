# Kalkulator Kredytu Hipotecznego 🏠

Aplikacja webowa do kalkulacji kredytów hipotecznych dla rynku polskiego.

## Funkcje

- ✅ Kalkulacja rat równych (annuitetowych) i malejących (kapitałowych)
- ✅ Obsługa ubezpieczeń (niski wkład, pomostowe, na życie, nieruchomości)
- ✅ Pełny harmonogram spłat
- ✅ Wykresy: struktura kosztów i saldo w czasie
- ✅ Zapisywanie kalkulacji w localStorage
- ✅ W pełni responsywna (mobile/tablet/desktop)
- ✅ Interfejs w języku polskim

## Szybki start z Docker

### Tryb produkcyjny
```bash
docker-compose up
```
Aplikacja dostępna pod: http://localhost:80

### Tryb developerski (z hot-reload)
```bash
docker-compose -f docker-compose.dev.yml up
```
Aplikacja dostępna pod: http://localhost:5173

### Zatrzymanie
```bash
docker-compose down
```

## Stack technologiczny

- **Frontend:** React 18 + TypeScript
- **Bundler:** Vite
- **Styling:** Tailwind CSS
- **Wykresy:** Chart.js + react-chartjs-2
- **Routing:** React Router v6
- **Konteneryzacja:** Docker + nginx

## Struktura projektu

```
mortgage-calculator/
├── src/
│   ├── components/          # Komponenty UI
│   │   ├── Layout.tsx       # Nagłówek, nawigacja, stopka
│   │   ├── MortgageForm.tsx # Formularz kalkulacji
│   │   ├── MortgageDetails.tsx # Podsumowanie wyników
│   │   ├── PaymentTable.tsx # Tabela harmonogramu
│   │   ├── Charts.tsx       # Wykresy
│   │   └── MortgageList.tsx # Lista zapisanych
│   ├── pages/               # Strony aplikacji
│   │   ├── CalculatorPage.tsx
│   │   ├── SavedMortgagesPage.tsx
│   │   └── DetailsPage.tsx
│   ├── utils/               # Logika biznesowa
│   │   ├── calculator.ts    # Obliczenia kredytowe
│   │   ├── storage.ts       # Operacje localStorage
│   │   ├── formatters.ts    # Formatowanie walut/dat
│   │   └── validators.ts    # Walidacja formularza
│   ├── types.ts             # Typy TypeScript
│   ├── constants.ts         # Etykiety PL, domyślne wartości
│   └── App.tsx              # Router
├── Dockerfile               # Build produkcyjny
├── docker-compose.yml       # Orchestracja produkcyjna
├── docker-compose.dev.yml   # Orchestracja developerska
└── nginx.conf               # Konfiguracja nginx dla SPA
```

## Wzory obliczeniowe

### Rata annuitetowa (równa)
```
R = K × r × (1+r)^n / ((1+r)^n - 1)

gdzie:
K = kwota kredytu
r = miesięczna stopa procentowa (roczna / 12 / 100)
n = liczba miesięcy
```

### Rata malejąca (kapitałowa)
```
Część kapitałowa = K / n
Część odsetkowa = saldo_pozostałe × r
```

## Wymagania

- Docker i Docker Compose

## Licencja

MIT
