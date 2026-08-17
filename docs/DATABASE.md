# SAVERA Database Documentation

## Database: PostgreSQL

## Tables

### User
Primary user account table.
- `id` (CUID) - Primary key
- `name` - Full name
- `email` - Unique email
- `phone` - Optional phone number
- `password` - Bcrypt hashed
- `role` - STUDENT | PARENT | ADMIN
- `isOnboarded` - Onboarding completion flag
- `googleId` - Google OAuth ID

### Student
Student profile (1:1 with User).
- `userId` - FK to User
- `parentId` - FK to Parent (optional)

### Parent
Parent profile (1:1 with User).
- `userId` - FK to User

### Wallet
Financial wallet per student.
- `balance` - Current balance (Decimal 15,2)
- `monthlyAllowance` - Monthly allowance
- `dailyBudget` - Daily budget limit
- `monthlyBudget` - Monthly budget limit

### Transaction
All financial transactions.
- `walletId` - FK to Wallet
- `type` - INCOME | EXPENSE
- `amount` - Transaction amount
- `category` - Expense category
- `remainingBalance` - Balance after transaction (ML dataset field)
- `spendingFrequency` - Daily frequency count (ML dataset field)

### SavingGoal
Saving targets.
- `name` - Goal name
- `targetAmount` - Target amount
- `currentAmount` - Amount saved so far
- `deadline` - Optional deadline

### FinancialInsight
Monthly financial analytics cache.
- `financialStatus` - AMAN | WASPADA | KRITIS
- `behaviorLabel` - HEMAT | NORMAL | BOROS
- `predictedEndBalance` - End-of-month prediction

## ERD

User (1) --- (1) Student
Student (1) --- (1) Wallet
Wallet (1) --- (N) Transaction
Student (1) --- (N) SavingGoal
Student (1) --- (N) FinancialInsight
Parent (1) --- (N) Student
User (1) --- (N) Notification
