# Mortgage Credit Calculator – Poland

## 1. Scope

Application calculates mortgage loans according to Polish banking rules.
The calculator is analytical, not advisory.

Supported:
- mortgage loans in PLN
- annuity and linear repayment
- variable and fixed interest
- insurance and bank fees
- full repayment schedule

---

## 2. Credit Model (Poland)

### 2.1 Interest Rate

Interest rate is composed of:
- base rate (WIBOR / WIRON / EURIBOR)
- bank margin

Formula:
interest_rate = base_rate + bank_margin

Interest is calculated monthly:
monthly_rate = interest_rate / 12

---

### 2.2 Repayment Types

#### Annuity (equal installment)
- constant monthly payment
- decreasing interest, increasing capital

Formula:
R = K * r * (1+r)^n / ((1+r)^n - 1)

Where:
- K = loan amount
- r = monthly interest rate
- n = number of months

---

#### Linear (constant capital)
- fixed capital installment
- decreasing interest

Formula:
capital_payment = K / n
interest_payment = remaining_balance * r

---

## 3. Inputs

### 3.1 Mandatory Inputs

property_price: number (PLN)
own_contribution: number (PLN)
loan_amount: number (PLN) [computed]
loan_period_years: integer
loan_period_months: integer [computed]
repayment_type: enum [annuity, linear]

base_interest_rate: number (%)
bank_margin: number (%)

currency: enum [PLN]

---

### 3.2 Fees & Costs

bank_commission_percent: number (%)
bank_commission_amount: number (PLN) [computed]

property_valuation_cost: number (PLN)
notary_cost: number (PLN)
court_fees: number (PLN)

---

### 3.3 Insurance

low_down_payment_insurance:
  enabled: boolean
  rate_percent: number (%)
  duration_months: integer

bridge_insurance:
  enabled: boolean
  monthly_rate_percent: number (%)
  duration_months: integer

life_insurance:
  enabled: boolean
  monthly_cost: number (PLN)

property_insurance:
  enabled: boolean
  annual_cost: number (PLN)

---

## 4. Constraints & Validation Rules

- own_contribution >= 10% of property_price
- loan_period_years ∈ [5, 35]
- interest_rate > 0
- currency must be PLN
- insurance applied only if enabled
- low down payment insurance applies if LTV > 80%

LTV = loan_amount / property_price

---

## 5. Computations

### 5.1 Loan Amount

loan_amount = property_price - own_contribution

---

### 5.2 Monthly Installment

If repayment_type == annuity:
  use annuity formula

If repayment_type == linear:
  capital_payment = loan_amount / loan_period_months

---

### 5.3 Monthly Schedule Fields

For each month:
- month_index
- starting_balance
- capital_payment
- interest_payment
- insurance_costs
- total_installment
- ending_balance

---

### 5.4 Total Costs

total_interest_paid = sum(interest_payment)
total_capital_paid = loan_amount
total_insurance_cost = sum(insurance)
total_commissions = bank_commission_amount

total_credit_cost =
  total_interest_paid +
  total_insurance_cost +
  total_commissions

---

## 6. Outputs

### 6.1 Primary Outputs

monthly_installment_first
monthly_installment_last
average_monthly_installment

total_credit_cost
total_interest_paid
total_insurance_cost

---

### 6.2 Repayment Schedule

Array of objects:
[
  {
    month: number,
    capital: number,
    interest: number,
    insurance: number,
    total: number,
    remaining_balance: number
  }
]

---

## 7. Scenario Simulation

Optional:
- interest_rate_change_percent
- recompute schedule from selected month

---

## 8. Export Formats

- JSON
- CSV
- PDF (optional)

---

## 9. Non-Functional Requirements

- deterministic calculations
- reproducible results
- rounding to 2 decimal places
- no external APIs required
- time complexity O(n)

---

## 10. Deployment Requirements

### 10.1 Docker & Docker Compose

- Application must run via Docker Compose with a single command
- Container must expose network to host for local development
- Production-ready Dockerfile with multi-stage build
- Hot-reload support in development mode

Run command:
```bash
docker-compose up
```

Access:
- Development: http://localhost:5173
- Production: http://localhost:80

---

## 11. Future Extensions (Not MVP)

- creditworthiness calculation
- bank offer comparison
- interest rate history simulation
- negotiation margin estimator
- tax & subsidy simulation (BGK programs)

