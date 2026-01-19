# Implementation Plan – Mortgage Calculator Web Application

## 1. Technology Stack (Simplified)

### 1.1 Frontend – Minimal Dependencies
| Technology | Purpose | Justification |
|------------|---------|---------------|
| **React 18+** | UI Framework | Component-based, industry standard |
| **TypeScript** | Language | Type safety, better IDE support |
| **Vite** | Build Tool | Fast development, optimized builds |
| **React Router** | Routing | Client-side navigation (2-3 routes only) |
| **Chart.js + react-chartjs-2** | Charts | Lightweight, 2 chart types needed |
| **Tailwind CSS** | Styling | Rapid development, responsive utilities |

**Total: 6 core dependencies** (reduced from 11)

### 1.2 Removed Dependencies (Not Needed)
| Removed | Reason | Alternative |
|---------|--------|-------------|
| ~~Zustand~~ | Overkill for this app | React Context + useState |
| ~~React Hook Form~~ | Over-engineered for single form | Native controlled inputs |
| ~~Zod~~ | Extra abstraction | Simple validation functions |
| ~~date-fns~~ | Only basic date display needed | `Date.toLocaleDateString('pl-PL')` |
| ~~uuid~~ | Overkill | `crypto.randomUUID()` (native) |

### 1.3 Storage
| Technology | Purpose |
|------------|---------|
| **localStorage** | Persist saved mortgages (no backend needed) |

### 1.4 Development Tools
| Tool | Purpose |
|------|---------|
| **ESLint** | Code linting |
| **Prettier** | Code formatting |
| **Vitest** | Unit testing (calculator logic only) |

---

## 2. Project Structure (Simplified)

**~12 files instead of 40+** – Less navigation overhead, easier to maintain.

```
mortgage-calculator/
├── public/
│   └── favicon.ico
├── src/
│   ├── components/
│   │   ├── Layout.tsx              # Header, navigation, footer
│   │   ├── MortgageForm.tsx        # Single form with collapsible sections
│   │   ├── MortgageDetails.tsx     # Summary cards + charts container
│   │   ├── MortgageList.tsx        # Saved mortgages list
│   │   ├── PaymentTable.tsx        # Scrollable payment schedule
│   │   └── Charts.tsx              # Both charts in one file
│   ├── pages/
│   │   ├── CalculatorPage.tsx      # Home page = Calculator
│   │   ├── SavedMortgagesPage.tsx  # List of saved mortgages
│   │   └── DetailsPage.tsx         # View saved mortgage details
│   ├── utils/
│   │   ├── calculator.ts           # All calculation logic (single file)
│   │   ├── storage.ts              # localStorage operations
│   │   ├── formatters.ts           # Currency, percentage formatting
│   │   └── validators.ts           # Simple validation functions
│   ├── types.ts                    # All TypeScript interfaces
│   ├── constants.ts                # Polish labels, default values
│   ├── App.tsx                     # Router setup
│   ├── main.tsx                    # Entry point
│   └── index.css                   # Tailwind imports + custom styles
├── tests/
│   └── calculator.test.ts          # Unit tests for calculation logic
├── Dockerfile                      # Multi-stage production build
├── docker-compose.yml              # Production compose
├── docker-compose.dev.yml          # Development compose (hot-reload)
├── nginx.conf                      # Nginx config for SPA routing
├── .dockerignore                   # Exclude node_modules, etc.
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

### 2.1 Key Simplifications

| Before | After | Benefit |
|--------|-------|---------|
| 5 form section components | 1 MortgageForm with `<details>` | Single state, no prop drilling |
| 3 calculator files | 1 calculator.ts | Easy to find, ~150 lines total |
| 5 chart components | 1 Charts.tsx | Shared config, less code |
| 8 common UI components | Native HTML + Tailwind | Faster, no abstraction |
| Home page + 3 screens | Calculator as home + 2 screens | One less click |
| i18n folder | constants.ts | Polish-only, no complexity |

---

## 3. Feature Breakdown (Prioritized)

### 3.1 P0 – Must Have (MVP Core)

| Feature ID | Feature | Effort | Notes |
|------------|---------|--------|-------|
| F-01 | Project Setup (Vite, TS, Tailwind, ESLint) | 1h | Single command + config |
| F-02 | TypeScript types/interfaces | 1h | Single types.ts file |
| F-03 | Polish constants/labels | 30min | constants.ts |
| F-04 | Layout component (header, nav) | 1h | Simple, native HTML + Tailwind |
| F-05 | React Router setup (2 routes) | 30min | Calculator + Saved list |
| F-06 | Calculator logic (annuity + linear) | 3h | Single calculator.ts file |
| F-07 | Schedule generator | 2h | Part of calculator.ts |
| F-08 | Insurance calculations | 1.5h | Part of calculator.ts |
| F-09 | Mortgage form (single component) | 4h | Collapsible sections with `<details>` |
| F-10 | Form validation | 1.5h | Simple validation functions |
| F-11 | Results display (summary cards) | 2h | Part of MortgageDetails.tsx |
| F-12 | Payment schedule table | 2h | Scrollable, no pagination |
| F-13 | localStorage service | 1h | Simple CRUD in storage.ts |
| F-14 | Save mortgage flow | 1h | Button + storage call |
| F-15 | Saved mortgages list | 2h | Simple list with delete |
| F-16 | Number formatters (PLN, %) | 1h | formatters.ts |
| F-17 | Basic responsive design | 2h | Tailwind breakpoints |

**P0 Total: ~24 hours**

### 3.2 P1 – Should Have (MVP Complete)

| Feature ID | Feature | Effort | Notes |
|------------|---------|--------|-------|
| F-18 | Payment breakdown pie chart | 2h | Chart.js pie |
| F-19 | Remaining balance line chart | 2h | Chart.js line |
| F-20 | Mortgage details page | 2h | View saved mortgage |
| F-21 | Delete confirmation modal | 1h | Simple confirm dialog |
| F-22 | Real-time LTV display | 30min | Computed in form |
| F-23 | Error handling & edge cases | 1.5h | Validation messages |
| F-24 | Mobile polish | 2h | Touch targets, spacing |

**P1 Total: ~11 hours**

### 3.3 P2 – Could Have (Post-MVP)

| Feature ID | Feature | Effort | Notes |
|------------|---------|--------|-------|
| F-25 | CSV export | 2h | Move to post-MVP |
| F-26 | JSON export | 1h | Move to post-MVP |
| F-27 | Tooltips/help text | 1.5h | Nice to have |
| F-28 | Sort/filter saved list | 1.5h | Nice to have |
| F-29 | Capital vs interest chart | 2h | 3rd chart if needed |

**P2 Total: ~8 hours**

### 3.4 P3 – Won't Have (Future)

| Feature ID | Feature | Notes |
|------------|---------|-------|
| F-30 | Monthly payment over time chart | Not essential |
| F-31 | Yearly summary chart | Not essential |
| F-32 | Print view | Rarely used |
| F-33 | Mortgage comparison | Complex feature |
| F-34 | Interest rate simulation | Complex feature |
| F-35 | Early repayment calculator | Future scope |
| F-36 | Dark mode | Nice to have |
| F-37 | Data import | Nice to have |

### 3.5 Effort Summary

| Priority | Hours | Features |
|----------|-------|----------|
| P0 (Must) | 24h | 17 features |
| P1 (Should) | 11h | 7 features |
| **MVP Total** | **35h** | **24 features** |
| P2 (Could) | 8h | 5 features |

**Reduced from 60h to 35h for MVP**

---

## 4. Implementation Phases (7 Days)

**Reduced from 14 days to 7 days** by eliminating over-engineering.

### Phase 1: Foundation + Calculator (Day 1)
**Goal: Working calculation engine + Docker setup**

| Task | Description | Duration |
|------|-------------|----------|
| 1.1 | Initialize Vite + React + TypeScript project | 20min |
| 1.2 | Configure Tailwind CSS | 20min |
| 1.3 | Setup ESLint + Prettier | 20min |
| 1.4 | Create Dockerfile (multi-stage) | 20min |
| 1.5 | Create docker-compose.yml + docker-compose.dev.yml | 20min |
| 1.6 | Create nginx.conf + .dockerignore | 10min |
| 1.7 | Define all TypeScript interfaces (types.ts) | 1h |
| 1.8 | Create Polish constants (constants.ts) | 30min |
| 1.9 | Implement calculator.ts (annuity + linear + insurance) | 3h |
| 1.10 | Implement formatters.ts (PLN, %) | 1h |
| 1.11 | Write unit tests for calculator | 1.5h |

**Deliverable:** Tested calculation engine, project foundation, Docker ready

---

### Phase 2: Form + Results (Days 2-3)
**Goal: Working form that produces calculations**

| Task | Description | Duration |
|------|-------------|----------|
| 2.1 | Build Layout component (header, nav) | 1h |
| 2.2 | Configure React Router (2 routes) | 30min |
| 2.3 | Build MortgageForm component | 4h |
| 2.4 | Implement validation functions | 1.5h |
| 2.5 | Add real-time LTV display | 30min |
| 2.6 | Build MortgageDetails component (summary cards) | 2h |
| 2.7 | Connect form → calculator → display | 1.5h |
| 2.8 | Build PaymentTable component (scrollable) | 2h |

**Deliverable:** User can enter data and see results + schedule

---

### Phase 3: Persistence (Day 4)
**Goal: Save and load mortgages**

| Task | Description | Duration |
|------|-------------|----------|
| 3.1 | Implement storage.ts (CRUD) | 1h |
| 3.2 | Add save button to form | 30min |
| 3.3 | Build MortgageList component | 2h |
| 3.4 | Build SavedMortgagesPage | 1h |
| 3.5 | Build DetailsPage (view saved) | 2h |
| 3.6 | Implement delete with confirmation | 1h |

**Deliverable:** Full CRUD for mortgages

---

### Phase 4: Charts (Day 5)
**Goal: Add visualizations**

| Task | Description | Duration |
|------|-------------|----------|
| 4.1 | Install Chart.js + react-chartjs-2 | 15min |
| 4.2 | Build Charts component | 30min |
| 4.3 | Implement PaymentBreakdownPie | 2h |
| 4.4 | Implement RemainingBalanceChart | 2h |
| 4.5 | Add charts to MortgageDetails | 1h |
| 4.6 | Style chart containers (responsive) | 1h |

**Deliverable:** 2 working charts integrated

---

### Phase 5: Polish + Responsive (Day 6)
**Goal: Production-ready UI**

| Task | Description | Duration |
|------|-------------|----------|
| 5.1 | Mobile responsive adjustments | 2h |
| 5.2 | Touch targets, spacing | 1h |
| 5.3 | Error handling & edge cases | 1.5h |
| 5.4 | Form error messages (Polish) | 1h |
| 5.5 | Empty states | 30min |
| 5.6 | Final UI polish | 1.5h |

**Deliverable:** Polished, responsive application

---

### Phase 6: Testing + Deploy (Day 7)
**Goal: Deployed application via Docker**

| Task | Description | Duration |
|------|-------------|----------|
| 6.1 | Manual testing all flows | 2h |
| 6.2 | Cross-browser testing (Chrome, Firefox, Safari) | 1h |
| 6.3 | Fix discovered bugs | 2h |
| 6.4 | Test Docker build (docker-compose up) | 30min |
| 6.5 | Test production container locally | 30min |
| 6.6 | Update README with Docker instructions | 30min |

**Deliverable:** Live application running via `docker-compose up`

---

### Phase 7 (Optional): Post-MVP
**Goal: Additional features if time permits**

| Task | Description | Duration |
|------|-------------|----------|
| 7.1 | CSV export | 2h |
| 7.2 | JSON export | 1h |
| 7.3 | Tooltips/help text | 1.5h |
| 7.4 | Sort/filter saved list | 1.5h |
| 7.5 | 3rd chart (capital vs interest) | 2h |

---

## 5. Data Models (Simplified)

All types in a single `types.ts` file.

```typescript
// types.ts

// ===== INPUT =====
export interface MortgageInput {
  name: string;
  
  // Property
  propertyPrice: number;
  ownContribution: number;
  
  // Loan
  loanPeriodYears: number;
  repaymentType: 'annuity' | 'linear';
  
  // Interest
  baseInterestRate: number;
  bankMargin: number;
  
  // Fees
  bankCommissionPercent: number;
  propertyValuationCost: number;
  notaryCost: number;
  courtFees: number;
  
  // Insurance (simplified - all optional with defaults)
  lowDownPaymentInsurance: InsuranceConfig;
  bridgeInsurance: InsuranceConfig;
  lifeInsurance: { enabled: boolean; monthlyCost: number };
  propertyInsurance: { enabled: boolean; annualCost: number };
}

export interface InsuranceConfig {
  enabled: boolean;
  ratePercent: number;
  durationMonths: number;
}

// ===== CALCULATION RESULT =====
export interface MortgageCalculation {
  loanAmount: number;
  loanPeriodMonths: number;
  totalInterestRate: number;
  monthlyInterestRate: number;
  ltv: number;
  
  firstInstallment: number;
  lastInstallment: number;
  averageInstallment: number;
  
  totalCapitalPaid: number;
  totalInterestPaid: number;
  totalInsuranceCost: number;
  totalCommissions: number;
  totalCreditCost: number;
  totalAmountToRepay: number;
  
  schedule: MonthlyPayment[];
}

// ===== SCHEDULE =====
export interface MonthlyPayment {
  monthIndex: number;
  date: string;  // ISO string, formatted with toLocaleDateString()
  startingBalance: number;
  capitalPayment: number;
  interestPayment: number;
  insuranceCost: number;
  totalInstallment: number;
  endingBalance: number;
}

// ===== STORAGE =====
export interface SavedMortgage {
  id: string;  // crypto.randomUUID()
  input: MortgageInput;
  calculation: MortgageCalculation;
  createdAt: string;  // ISO string
}
```

---

## 6. Service Functions (Simplified)

All in single files, no over-abstraction.

### 6.1 calculator.ts
```typescript
// utils/calculator.ts - ALL calculation logic in one file (~150 lines)

export function calculateMortgage(input: MortgageInput): MortgageCalculation;
export function calculateAnnuityPayment(principal: number, rate: number, months: number): number;
export function calculateLinearPayment(balance: number, rate: number, totalMonths: number): { capital: number; interest: number };
export function generateSchedule(input: MortgageInput, calculation: MortgageCalculation): MonthlyPayment[];
export function calculateInsuranceCost(input: MortgageInput, monthIndex: number): number;
```

### 6.2 storage.ts
```typescript
// utils/storage.ts - Simple localStorage wrapper (~50 lines)

const STORAGE_KEY = 'mortgage_calculator_data';

export function saveMortgage(mortgage: SavedMortgage): void;
export function getMortgages(): SavedMortgage[];
export function getMortgageById(id: string): SavedMortgage | null;
export function deleteMortgage(id: string): void;
```

### 6.3 formatters.ts
```typescript
// utils/formatters.ts - Number formatting (~30 lines)

export function formatCurrency(value: number): string;
// Returns: "1 234 567,89 PLN"

export function formatPercent(value: number): string;
// Returns: "7,25%"

export function formatDate(date: Date): string;
// Returns: "styczeń 2026" using toLocaleDateString('pl-PL')
```

### 6.4 validators.ts
```typescript
// utils/validators.ts - Simple validation (~40 lines)

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateMortgageInput(input: Partial<MortgageInput>): ValidationResult;
```

---

## 7. UI/UX Specifications

### 7.1 Color Palette
```css
/* Primary Colors */
--primary-500: #2563eb;      /* Blue - main actions */
--primary-600: #1d4ed8;      /* Blue - hover */

/* Semantic Colors */
--success: #22c55e;          /* Green - positive values */
--warning: #f59e0b;          /* Amber - warnings */
--error: #ef4444;            /* Red - errors */

/* Neutral Colors */
--gray-50: #f9fafb;          /* Background */
--gray-100: #f3f4f6;         /* Cards */
--gray-500: #6b7280;         /* Secondary text */
--gray-900: #111827;         /* Primary text */

/* Chart Colors */
--chart-capital: #3b82f6;    /* Blue */
--chart-interest: #ef4444;   /* Red */
--chart-insurance: #f59e0b;  /* Amber */
--chart-fees: #8b5cf6;       /* Purple */
```

### 7.2 Typography
```css
/* Font Family */
font-family: 'Inter', system-ui, sans-serif;

/* Sizes */
--text-xs: 0.75rem;
--text-sm: 0.875rem;
--text-base: 1rem;
--text-lg: 1.125rem;
--text-xl: 1.25rem;
--text-2xl: 1.5rem;
--text-3xl: 1.875rem;
```

### 7.3 Breakpoints
```css
/* Mobile first */
sm: 640px    /* Small tablets */
md: 768px    /* Tablets */
lg: 1024px   /* Desktop */
xl: 1280px   /* Large desktop */
```

---

## 8. Validation Rules Summary

| Field | Rule | Error Message (PL) |
|-------|------|-------------------|
| propertyPrice | > 0 | Cena nieruchomości musi być większa od 0 |
| ownContribution | >= 10% of propertyPrice | Wkład własny musi wynosić min. 10% ceny nieruchomości |
| loanPeriodYears | 5 - 35 | Okres kredytowania musi wynosić od 5 do 35 lat |
| baseInterestRate | >= 0 | Stopa bazowa nie może być ujemna |
| bankMargin | >= 0 | Marża banku nie może być ujemna |
| totalInterestRate | > 0 | Całkowite oprocentowanie musi być większe od 0 |
| name | required, max 100 chars | Nazwa jest wymagana |

---

## 9. Testing Strategy (Simplified)

### 9.1 Unit Tests (Required)
Focus on calculation logic only – this is where bugs cause real problems.

```typescript
// tests/calculator.test.ts
describe('calculateAnnuityPayment', () => { ... });
describe('calculateLinearPayment', () => { ... });
describe('generateSchedule', () => { ... });
describe('calculateInsuranceCost', () => { ... });
```

### 9.2 Manual Testing Checklist
- [ ] Form validation shows errors
- [ ] Annuity calculation matches expected values
- [ ] Linear calculation matches expected values
- [ ] Save to localStorage works
- [ ] Load from localStorage works
- [ ] Delete with confirmation works
- [ ] Charts render correctly
- [ ] Table scrolls smoothly
- [ ] Mobile layout works
- [ ] Cross-browser (Chrome, Firefox, Safari)

### 9.3 Skip for MVP
- E2E tests (Playwright) – overkill for this scale
- Integration tests – manual testing is faster
- Full code coverage – focus on calculator only

---

## 10. Deployment (Docker)

### 10.1 Docker Setup (Required)
Application runs via Docker Compose with a single command.

```bash
# Start application
docker-compose up

# Start in background
docker-compose up -d

# Stop application
docker-compose down
```

### 10.2 Dockerfile (Multi-stage)
```dockerfile
# Dockerfile

# Stage 1: Build
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Production
FROM nginx:alpine AS production
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### 10.3 Docker Compose Configuration
```yaml
# docker-compose.yml
version: '3.8'

services:
  mortgage-calculator:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "80:80"      # Production: exposed to host
    restart: unless-stopped
    networks:
      - mortgage-net

networks:
  mortgage-net:
    driver: bridge
```

### 10.4 Development Docker Compose (Optional)
```yaml
# docker-compose.dev.yml
version: '3.8'

services:
  mortgage-calculator-dev:
    image: node:20-alpine
    working_dir: /app
    volumes:
      - .:/app
      - /app/node_modules
    ports:
      - "5173:5173"  # Vite dev server exposed to host
    command: sh -c "npm install && npm run dev -- --host 0.0.0.0"
    networks:
      - mortgage-net

networks:
  mortgage-net:
    driver: bridge
```

### 10.5 Nginx Configuration
```nginx
# nginx.conf
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### 10.6 Alternative: Vercel (Cloud)
- Free tier is sufficient
- Automatic deploys from Git
- Zero configuration needed

```bash
# One-time setup
npm i -g vercel
vercel login

# Deploy
vercel --prod
```

### 10.7 Build Output
```bash
# Production build
npm run build

# Output (~500KB total)
dist/
├── index.html
├── assets/
│   ├── index-[hash].js    # ~150KB gzipped
│   └── index-[hash].css   # ~20KB gzipped
```

---

## 11. Timeline Summary (Revised)

| Phase | Duration | Focus |
|-------|----------|-------|
| Phase 1 | Day 1 | Foundation + Calculator Engine |
| Phase 2 | Days 2-3 | Form + Results Display |
| Phase 3 | Day 4 | Persistence (Save/Load) |
| Phase 4 | Day 5 | Charts (2 charts only) |
| Phase 5 | Day 6 | Polish + Responsive |
| Phase 6 | Day 7 | Testing + Deploy |

**Total: 7 working days (~1.5 weeks)**

*Reduced from 14 days by eliminating over-engineering.*

---

## 12. Risk Assessment (Updated)

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| localStorage limit (~5MB) | Medium | Low | Warn at 10+ saved mortgages |
| Calculation errors | High | Medium | Unit tests + manual verification |
| Browser compatibility | Low | Low | Modern browsers only, no IE |
| Performance (420 row table) | Low | Low | CSS scroll, no virtualization needed |

---

## 13. Key Simplifications Summary

| Area | Before | After | Benefit |
|------|--------|-------|---------|
| Dependencies | 11 libraries | 6 libraries | Less complexity, smaller bundle |
| Files | 40+ files | ~12 files | Easier navigation |
| Charts | 5 charts | 2 charts | Faster development |
| Form | 5 section components | 1 component | Single state, no prop drilling |
| Calculator | 3 files | 1 file | All logic in one place |
| Table | Pagination | Scrollable | Simpler, works fine for 420 rows |
| State | Zustand | React Context/useState | Native React, no extra library |
| Validation | Zod schemas | Simple functions | Less abstraction |
| IDs | uuid library | crypto.randomUUID() | Native browser API |
| Dates | date-fns | toLocaleDateString() | Native browser API |
| Screens | 4 (with home) | 3 (calculator = home) | One less click |
| Timeline | 14 days | 7 days | Ship faster |
| MVP effort | 60 hours | 35 hours | 40% reduction |

---

## 14. Success Criteria (MVP)

1. User can create mortgage calculation with all input types
2. Annuity and linear calculations match business requirement formulas
3. 2 charts display correctly (pie + line)
4. Payment schedule table shows all months (scrollable)
5. Mortgages persist across browser sessions (localStorage)
6. Application works on mobile devices
7. All text in Polish language
8. No console errors in production
9. Page load time < 2 seconds

### Post-MVP Success Criteria

10. Export to CSV works
11. Export to JSON works
12. Additional charts if requested