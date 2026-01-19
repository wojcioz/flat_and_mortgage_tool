# Functional Requirements – Mortgage Calculator Web Application

## 1. Overview

This document defines the functional requirements for a web-based mortgage calculator application for the Polish market. The application allows users to create, save, view, and compare mortgage calculations without authentication.

---

## 2. Application Screens

### 2.1 Screen List

| Screen ID | Screen Name | Description |
|-----------|-------------|-------------|
| SCR-01 | Home / Dashboard | Landing page with navigation to other screens |
| SCR-02 | New Mortgage Calculator | Form for entering new mortgage parameters |
| SCR-03 | Saved Mortgages List | List of previously saved mortgage calculations |
| SCR-04 | Mortgage Details | Detailed view with graphs, tables, and summary |

---

## 3. Functional Requirements by Screen

### 3.1 SCR-01: Home / Dashboard

#### FR-01-001: Display Navigation Options
- **Description**: The home screen shall display clear navigation options to:
  - Create new mortgage calculation
  - View saved mortgage calculations
- **Priority**: High

#### FR-01-002: Quick Statistics
- **Description**: The home screen may display a summary of saved mortgages count
- **Priority**: Low

---

### 3.2 SCR-02: New Mortgage Calculator

#### FR-02-001: Mortgage Name Input
- **Description**: User shall be able to enter a custom name/label for the mortgage calculation
- **Field**: `mortgage_name` (text, required)
- **Priority**: High

#### FR-02-002: Property Details Input
- **Description**: User shall be able to enter property-related information:
  - Property price (Cena nieruchomości) – PLN
  - Own contribution / Down payment (Wkład własny) – PLN or % of property price
- **Validation**: 
  - Property price > 0
  - Own contribution >= 10% of property price
- **Priority**: High

#### FR-02-003: Auto-Calculate Loan Amount
- **Description**: System shall automatically calculate and display loan amount:
  - `loan_amount = property_price - own_contribution`
- **Priority**: High

#### FR-02-004: Loan Period Input
- **Description**: User shall be able to enter loan period in years
- **Field**: `loan_period_years` (integer)
- **Validation**: Value between 5 and 35 years
- **Priority**: High

#### FR-02-005: Repayment Type Selection
- **Description**: User shall be able to select repayment type:
  - Annuity (Raty równe) – equal monthly payments
  - Linear (Raty malejące) – decreasing payments
- **Field**: `repayment_type` (enum)
- **Default**: Annuity
- **Priority**: High

#### FR-02-006: Interest Rate Input
- **Description**: User shall be able to enter interest rate components:
  - Base rate (WIBOR/WIRON) – percentage
  - Bank margin (Marża banku) – percentage
- **Display**: Total interest rate shall be calculated and displayed
- **Validation**: Total interest rate > 0
- **Priority**: High

#### FR-02-007: Bank Commission Input
- **Description**: User shall be able to enter bank commission as percentage of loan amount
- **Field**: `bank_commission_percent` (number)
- **Auto-calculate**: `bank_commission_amount = loan_amount * bank_commission_percent / 100`
- **Priority**: Medium

#### FR-02-008: Additional Costs Input
- **Description**: User shall be able to enter additional one-time costs:
  - Property valuation cost (Wycena nieruchomości) – PLN
  - Notary cost (Koszty notarialne) – PLN
  - Court fees (Opłaty sądowe) – PLN
- **Priority**: Medium

#### FR-02-009: Low Down Payment Insurance
- **Description**: User shall be able to configure low down payment insurance (ubezpieczenie niskiego wkładu):
  - Enable/disable toggle
  - Rate percentage
  - Duration in months
- **Note**: Automatically suggested when LTV > 80%
- **Priority**: Medium

#### FR-02-010: Bridge Insurance Input
- **Description**: User shall be able to configure bridge insurance (ubezpieczenie pomostowe):
  - Enable/disable toggle
  - Monthly rate percentage
  - Duration in months
- **Priority**: Medium

#### FR-02-011: Life Insurance Input
- **Description**: User shall be able to configure life insurance:
  - Enable/disable toggle
  - Monthly cost – PLN
- **Priority**: Medium

#### FR-02-012: Property Insurance Input
- **Description**: User shall be able to configure property insurance:
  - Enable/disable toggle
  - Annual cost – PLN
- **Priority**: Medium

#### FR-02-013: Calculate Button
- **Description**: User shall be able to trigger calculation by clicking "Calculate" button
- **Action**: Validate inputs and compute full mortgage schedule
- **Priority**: High

#### FR-02-014: Save Mortgage Option
- **Description**: After calculation, user shall be able to save the mortgage to local storage
- **Action**: Store all inputs and calculated results
- **Priority**: High

#### FR-02-015: Input Validation Messages
- **Description**: System shall display clear validation error messages for invalid inputs
- **Priority**: High

#### FR-02-016: Real-time LTV Display
- **Description**: System shall display LTV (Loan-to-Value) ratio in real-time as user enters data
- **Formula**: `LTV = loan_amount / property_price * 100`
- **Priority**: Medium

---

### 3.3 SCR-03: Saved Mortgages List

#### FR-03-001: Display Saved Mortgages
- **Description**: System shall display a list of all saved mortgage calculations
- **Display fields**:
  - Mortgage name
  - Property price
  - Loan amount
  - Monthly installment (first)
  - Total cost
  - Date created
- **Priority**: High

#### FR-03-002: Select Mortgage for Details
- **Description**: User shall be able to click on a saved mortgage to view its full details
- **Action**: Navigate to SCR-04 with selected mortgage data
- **Priority**: High

#### FR-03-003: Delete Saved Mortgage
- **Description**: User shall be able to delete a saved mortgage calculation
- **Confirmation**: Display confirmation dialog before deletion
- **Priority**: High

#### FR-03-004: Empty State
- **Description**: When no mortgages are saved, display a message with link to create new calculation
- **Priority**: Medium

#### FR-03-005: Sort Mortgages
- **Description**: User shall be able to sort the list by:
  - Date created (newest/oldest)
  - Loan amount (highest/lowest)
  - Monthly payment (highest/lowest)
- **Priority**: Low

#### FR-03-006: Search/Filter Mortgages
- **Description**: User shall be able to search mortgages by name
- **Priority**: Low

---

### 3.4 SCR-04: Mortgage Details View

#### FR-04-001: Display Summary Card
- **Description**: System shall display a summary card with key mortgage information:
  - Loan amount (Kwota kredytu)
  - Loan period (Okres kredytowania)
  - Interest rate (Oprocentowanie)
  - Repayment type (Rodzaj rat)
  - First monthly installment
  - Last monthly installment (for linear)
  - Average monthly installment
- **Priority**: High

#### FR-04-002: Display Total Costs Summary
- **Description**: System shall display total cost breakdown:
  - Total amount to repay (Całkowita kwota do spłaty)
  - Total interest paid (Suma odsetek)
  - Total insurance costs (Koszty ubezpieczeń)
  - Total commissions (Prowizje)
  - Total credit cost (Całkowity koszt kredytu)
- **Priority**: High

#### FR-04-003: Monthly Payment Schedule Table
- **Description**: System shall display a table showing payment schedule for each month:
  - Month number (Miesiąc)
  - Payment date (Data płatności)
  - Capital payment (Część kapitałowa)
  - Interest payment (Część odsetkowa)
  - Insurance costs (Ubezpieczenia)
  - Total installment (Rata całkowita)
  - Remaining balance (Saldo pozostałe)
- **Priority**: High

#### FR-04-004: Table Pagination/Scrolling
- **Description**: For long loan periods, table shall support:
  - Pagination (e.g., 12 months per page) OR
  - Virtual scrolling for performance
- **Priority**: Medium

#### FR-04-005: Table Search by Month
- **Description**: User shall be able to jump to a specific month/year in the schedule
- **Priority**: Low

---

## 4. Graphs and Visualizations

### 4.1 FR-04-006: Payment Breakdown Pie Chart
- **Description**: Display a pie chart showing breakdown of total payment:
  - Capital (principal)
  - Interest
  - Insurance
  - Commissions/fees
- **Priority**: High

### 4.2 FR-04-007: Monthly Payment Over Time Chart
- **Description**: Display a line/bar chart showing monthly payment amounts over the loan period
- **X-axis**: Month/Year
- **Y-axis**: Payment amount (PLN)
- **Series**: Total payment, Capital portion, Interest portion
- **Priority**: High

### 4.3 FR-04-008: Remaining Balance Chart
- **Description**: Display a chart showing remaining balance over time
- **X-axis**: Month/Year
- **Y-axis**: Remaining balance (PLN)
- **Priority**: High

### 4.4 FR-04-009: Capital vs Interest Chart
- **Description**: Display a stacked area/bar chart showing cumulative capital vs interest paid over time
- **Priority**: Medium

### 4.5 FR-04-010: Yearly Summary Chart
- **Description**: Display a bar chart with yearly totals:
  - Total paid per year
  - Interest per year
  - Capital per year
- **Priority**: Medium

---

## 5. Data Persistence

### 5.1 FR-05-001: Local Storage Persistence
- **Description**: All saved mortgages shall be stored in browser's local storage
- **Data format**: JSON
- **Priority**: High

### 5.2 FR-05-002: Data Structure
- **Description**: Each saved mortgage shall contain:
  - Unique identifier (UUID)
  - Mortgage name
  - All input parameters
  - Calculated results
  - Full payment schedule
  - Creation timestamp
  - Last modified timestamp
- **Priority**: High

### 5.3 FR-05-003: Storage Limit Handling
- **Description**: System shall handle local storage limits gracefully:
  - Display warning when approaching limit
  - Suggest deleting old calculations
- **Priority**: Low

---

## 6. Export Functionality

### 6.1 FR-06-001: Export to CSV
- **Description**: User shall be able to export payment schedule to CSV file
- **Priority**: Medium

### 6.2 FR-06-002: Export to JSON
- **Description**: User shall be able to export full mortgage data to JSON file
- **Priority**: Medium

### 6.3 FR-06-003: Print View
- **Description**: User shall be able to print mortgage details with optimized print layout
- **Priority**: Low

---

## 7. Calculation Requirements

### 7.1 FR-07-001: Annuity Calculation
- **Description**: System shall calculate annuity payments using formula:
  - `R = K * r * (1+r)^n / ((1+r)^n - 1)`
  - Where K = loan amount, r = monthly rate, n = number of months
- **Priority**: High

### 7.2 FR-07-002: Linear Calculation
- **Description**: System shall calculate linear payments using formulas:
  - `capital_payment = loan_amount / loan_period_months`
  - `interest_payment = remaining_balance * monthly_rate`
- **Priority**: High

### 7.3 FR-07-003: Insurance Cost Calculation
- **Description**: System shall calculate insurance costs per month based on enabled insurances
- **Priority**: High

### 7.4 FR-07-004: Rounding Rules
- **Description**: All monetary values shall be rounded to 2 decimal places
- **Priority**: High

### 7.5 FR-07-005: Full Schedule Generation
- **Description**: System shall generate complete payment schedule for all months
- **Priority**: High

---

## 8. User Interface Requirements

### 8.1 FR-08-001: Responsive Design
- **Description**: Application shall be fully responsive and work on:
  - Desktop (1920px+)
  - Tablet (768px - 1024px)
  - Mobile (320px - 767px)
- **Priority**: High

### 8.2 FR-08-002: Polish Language
- **Description**: All labels, messages, and content shall be in Polish
- **Priority**: High

### 8.3 FR-08-003: Currency Formatting
- **Description**: All monetary values shall be displayed with:
  - PLN currency symbol
  - Space as thousands separator
  - Comma as decimal separator
  - Example: 1 234 567,89 PLN
- **Priority**: High

### 8.4 FR-08-004: Percentage Formatting
- **Description**: Percentages shall be displayed with % symbol
- **Example**: 7,25%
- **Priority**: High

### 8.5 FR-08-005: Loading States
- **Description**: Display loading indicators during calculations and data loading
- **Priority**: Medium

### 8.6 FR-08-006: Error Handling
- **Description**: Display user-friendly error messages for all error conditions
- **Priority**: High

### 8.7 FR-08-007: Tooltips/Help Text
- **Description**: Provide tooltips or help text for complex financial terms
- **Priority**: Medium

---

## 9. Navigation Requirements

### 9.1 FR-09-001: Main Navigation
- **Description**: Application shall have persistent navigation with links to:
  - Home
  - New calculation (Nowa kalkulacja)
  - Saved mortgages (Zapisane kredyty)
- **Priority**: High

### 9.2 FR-09-002: Breadcrumb Navigation
- **Description**: Display breadcrumb navigation on detail pages
- **Priority**: Low

### 9.3 FR-09-003: Back Navigation
- **Description**: Provide clear back navigation from detail views
- **Priority**: Medium

---

## 10. Optional/Future Features

### 10.1 FR-10-001: Comparison Mode
- **Description**: Allow comparing 2-3 saved mortgages side by side
- **Priority**: Future

### 10.2 FR-10-002: Interest Rate Simulation
- **Description**: Simulate schedule changes when interest rate changes
- **Priority**: Future

### 10.3 FR-10-003: Early Repayment Calculator
- **Description**: Calculate impact of early partial repayment
- **Priority**: Future

### 10.4 FR-10-004: Import Mortgage Data
- **Description**: Import mortgage data from JSON file
- **Priority**: Future

---

## 11. Requirements Traceability Matrix

| Functional Req | Business Req Reference |
|----------------|------------------------|
| FR-02-002 | Section 3.1 (property_price, own_contribution) |
| FR-02-004 | Section 3.1 (loan_period_years) |
| FR-02-005 | Section 2.2 (Repayment Types) |
| FR-02-006 | Section 2.1 (Interest Rate) |
| FR-02-007 | Section 3.2 (bank_commission) |
| FR-02-008 | Section 3.2 (Fees & Costs) |
| FR-02-009 to FR-02-012 | Section 3.3 (Insurance) |
| FR-04-003 | Section 5.3 (Monthly Schedule Fields) |
| FR-07-001 | Section 2.2 (Annuity formula) |
| FR-07-002 | Section 2.2 (Linear formula) |
| FR-07-004 | Section 9 (rounding to 2 decimal places) |
| FR-06-001, FR-06-002 | Section 8 (Export Formats) |

---

## 12. Deployment Requirements

### 12.1 FR-12-001: Docker Containerization
- **Description**: Application shall be containerized using Docker
- **Dockerfile**: Multi-stage build for optimized production image
- **Priority**: High

### 12.2 FR-12-002: Docker Compose Orchestration
- **Description**: Application shall run via Docker Compose with a single command
- **Command**: `docker-compose up`
- **Network**: Container ports must be exposed to host network
- **Priority**: High

### 12.3 FR-12-003: Development Mode Support
- **Description**: Docker setup shall support hot-reload for development
- **Port**: 5173 (Vite default)
- **Priority**: Medium

### 12.4 FR-12-004: Production Mode Support
- **Description**: Docker setup shall support optimized production builds
- **Port**: 80 (nginx)
- **Priority**: High

---

## 13. Acceptance Criteria Summary

1. User can create a new mortgage calculation with all required inputs
2. System correctly calculates annuity and linear payments
3. User can save multiple mortgage calculations to local storage
4. User can view list of saved mortgages and select one for details
5. Mortgage details screen displays summary, graphs, and full payment schedule
6. All graphs accurately represent the mortgage data
7. User can delete saved mortgages
8. Application works on desktop and mobile devices
9. All text is in Polish language
10. Monetary values are formatted according to Polish conventions
11. Application runs with single `docker-compose up` command
12. Application accessible on host network via exposed ports
