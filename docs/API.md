# SAVERA API Documentation

Base URL: `http://localhost:5000/api`

## Authentication

All protected routes require: `Authorization: Bearer <token>`

## Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login with email/password |
| POST | `/auth/refresh` | Refresh access token |
| POST | `/auth/otp/send` | Send OTP to phone |
| POST | `/auth/otp/verify` | Verify OTP |
| GET | `/auth/me` | Get current user profile |

### Wallet
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/wallet` | Get wallet info |
| PUT | `/wallet/settings` | Update wallet settings |
| POST | `/wallet/onboarding` | Complete onboarding |

### Transactions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/transactions` | List transactions (paginated) |
| POST | `/transactions` | Create transaction |
| DELETE | `/transactions/:id` | Delete transaction |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/analytics/dashboard` | Dashboard analytics |
| GET | `/analytics/monthly` | Monthly chart data |
| GET | `/analytics/category` | Category breakdown |
| GET | `/analytics/daily` | Daily spending chart |
| GET | `/analytics/insights` | Smart insights |

### Saving Goals
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/saving-goals` | List saving goals |
| POST | `/saving-goals` | Create saving goal |
| PUT | `/saving-goals/:id` | Update saving goal |
| DELETE | `/saving-goals/:id` | Delete saving goal |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/notifications` | List notifications |
| PUT | `/notifications/:id/read` | Mark as read |
| PUT | `/notifications/read-all` | Mark all as read |

### Parent
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/parent/students` | Get linked students |
| GET | `/parent/students/:id/dashboard` | Student dashboard |

### Export
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/export/transactions?format=xlsx` | Export to XLSX |
| GET | `/export/transactions?format=csv` | Export to CSV |

## Response Format

```json
{
  "success": true,
  "message": "Success",
  "data": { ... }
}
```
