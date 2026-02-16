# KIMS Parent Mobile Mock API

Mock API untuk aplikasi KIMS Parent Mobile. Menggunakan Express.js dan file JSON sebagai database.

## Prerequisites

- Node.js >= 16

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Run the server:
   - Development:
     ```bash
     npm run dev
     ```
   - Production:
     ```bash
     npm start
     ```

## Base URL

`http://localhost:3000/v1`

## Authentication

Login untuk mendapatkan Access Token.

**Request:**
`POST /v1/auth/login`
```json
{
  "email": "parent@kims.com",
  "password": "password",
  "deviceId": "ios-xxxxx"
}
```

**Response:**
```json
{
  "data": {
    "accessToken": "jwt_access_...",
    ...
  }
}
```

Gunakan header `Authorization: Bearer <accessToken>` untuk endpoint yang dilindungi.

## Examples

### Pagination
`GET /v1/infos?page=1&limit=10`

### Info Confirmation
`POST /v1/infos/{infoId}/confirm`

### Payment Checkout
`POST /v1/payments/checkout`
```json
{
  "billIds": ["b1"],
  "method": "VA_BCA"
}
```

### Cancel Payment
`POST /v1/payments/{paymentId}/cancel`
