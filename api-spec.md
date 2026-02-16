# API Specification – KIMS Parent Mobile

Status: Draft v1
Audience: Backend & Mobile engineers
Scope: Endpoint yang dibutuhkan aplikasi (tanpa mock), berdasarkan fitur visual yang ada.

## Dasar
- Base URL: https://api.kims.id/v1 (contoh; sesuaikan di env)
- Format: JSON; UTF-8
- Auth: Bearer Token (JWT)
- Headers umum:
  - Content-Type: application/json
  - Authorization: Bearer <access_token> (kecuali endpoint publik/auth)
- Timezone: Asia/Jakarta (kecuali disepakati lain)
- Konvensi respons:
  - Sukses: 2xx, payload data/metadata
  - Gagal: status code ≥400 dengan
    ```json
    { "error": { "code": "STRING_CODE", "message": "Deskripsi" }, "meta": { "requestId": "…" } }
    ```
- Paginasi (bila daftar panjang): `?page=1&limit=20` →
  ```json
  { "data": [ … ], "meta": { "page": 1, "limit": 20, "total": 123 } }
  ```

---

## 1) Authentication

### POST /auth/login
Login orang tua menggunakan email/telepon + password + deviceId.

Request
```json
{ "email": "parent@kims.com", "password": "password", "deviceId": "ios-xxxxx" }
```

Response 200
```json
{
  "data": {
    "user": { "id": "u_123", "username": "parent@kims.com", "displayName": "Bpk/Ibu …" },
    "accessToken": "jwt_access",
    "refreshToken": "jwt_refresh",
    "expiresIn": 3600
  }
}
```

Error 401: invalid_credentials

### POST /auth/refresh
Tukar refreshToken → accessToken baru.

Request
```json
{ "refreshToken": "jwt_refresh" }
```

Response 200
```json
{ "data": { "accessToken": "jwt_access", "expiresIn": 3600 } }
```

### POST /auth/logout
Invalidasi refresh token aktif pada device.

Request
```json
{ "deviceId": "ios-xxxxx" }
```

Response 204 (tanpa body)

### (Opsional) Biometric/Passkey

• POST /auth/biometric/challenge  
Minta challenge untuk tanda tangan biometrik/passkey.
```json
{ "username": "parent@kims.com", "deviceId": "ios-xxxxx" }
```
Response
```json
{ "data": { "challenge": "base64url", "rpId": "kims.id" } }
```

• POST /auth/biometric/verify  
Kirim hasil tanda tangan perangkat.
```json
{
  "username": "parent@kims.com",
  "deviceId": "ios-xxxxx",
  "response": {
    "clientDataJSON": "…",
    "authenticatorData": "…",
    "signature": "…",
    "userHandle": "…"
  }
}
```
Response sama seperti /auth/login.

---

## 2) Profile & Students

### GET /profile
Data profil orang tua dan ringkas siswa.

Response 200
```json
{
  "data": {
    "name": "Bpk. Hermawan",
    "email": "hermawan@example.com",
    "phone": "+62 812-3456-7890",
    "avatarUrl": "https://…/avatar.jpg",
    "students": [
      {
        "id": "s_001",
        "name": "Rizky Pratama",
        "grade": "XII-9",
        "avatarUrl": "https://…/rizky.jpg",
        "nis": "219302",
        "waliKelas": "Drs. Hendra Wijaya"
      }
    ]
  }
}
```

### PUT /profile
Update data dasar profil orang tua.

Request
```json
{ "name": "Bpk. Hermawan", "phone": "+62 …", "avatarUrl": "https://…" }
```
Response 200: payload profil terbaru.

### GET /students/{studentId}/achievements
Daftar prestasi siswa (untuk tampilan kartu).
```json
{ "data": [ { "id": "a1", "title": "Olimpiade Matematika", "subtitle": "Juara 2 • Kota (2023)" } ] }
```

### GET /students/{studentId}/activities
Daftar aktivitas/ekskul.
```json
{ "data": [ { "id": "act1", "title": "Pramuka Inti", "role": "Anggota", "period": "2022 - Sekarang", "isActive": true } ] }
```

(Opsional CRUD admin: POST/PUT/DELETE untuk achievements/activities tidak diperlukan di aplikasi orang tua)

---

## 3) Information Center (Info/Announcements)

### GET /infos
Daftar info dengan filter sederhana.

Query
- `?category=all|important|confirmed`
- `?page=1&limit=20`

Response
```json
{
  "data": [
    { "id": "info_1", "title": "Libur Maulid", "category": "Umum", "date": "2026-02-17", "isConfirmed": false }
  ],
  "meta": { "page": 1, "limit": 20, "total": 10 }
}
```

### GET /infos/{infoId}
Detail info.
```json
{
  "data": {
    "id": "info_1",
    "title": "Libur Maulid",
    "category": "Umum",
    "date": "2026-02-17",
    "author": "Admin",
    "description": "Sekolah libur …",
    "isConfirmed": false
  }
}
```

### POST /infos/{infoId}/confirm
Tandai info telah dibaca/diakui orang tua.

Response 204

---

## 4) Bills & Payments

### GET /bills
Daftar tagihan aktif milik siswa-orang tua.

Query: `?studentId=s_001`

Response
```json
{
  "data": [
    { "id": "b1", "title": "SPP Bulan Oktober", "amount": 850000, "dueDate": "2026-10-10", "status": "unpaid" }
  ]
}
```

### GET /bills/{billId}
Detail tagihan.
```json
{ "data": { "id": "b1", "title": "SPP …", "amount": 850000, "dueDate": "2026-10-10", "status": "unpaid", "description": "…" } }
```

### GET /payment-methods
Daftar metode pembayaran yang didukung (untuk pilihan UI).
```json
{
  "data": [
    { "code": "VA_BCA", "name": "BCA Virtual Account" },
    { "code": "QRIS", "name": "QRIS" }
  ]
}
```

### POST /payments/checkout
Buat sesi pembayaran dari beberapa tagihan terpilih.

Request
```json
{
  "billIds": ["b1", "b2"],
  "method": "VA_BCA",
  "callbackUrl": "kims://payment-callback"
}
```

Response 201
```json
{
  "data": {
    "paymentId": "pay_123",
    "amount": 1200000,
    "method": "VA_BCA",
    "virtualAccount": "1234567890123",
    "expiresAt": "2026-10-10T23:59:59+07:00",
    "qrisPayload": null
  }
}
```

### GET /payments/{paymentId}
Cek status pembayaran.
```json
{
  "data": {
    "paymentId": "pay_123",
    "status": "pending|paid|expired|failed",
    "paidAt": null
  }
}
```

### POST /payments/{paymentId}/cancel
Batalkan sesi pembayaran (jika didukung).

Response 204

Catatan: Konfirmasi akhir idealnya via webhook ke backend sekolah; mobile polling status melalui GET /payments/{paymentId}.

---

## 5) Schedule (Jadwal)

### GET /schedule
Ambil jadwal untuk siswa dan tanggal/hari tertentu.

Query
- `?studentId=s_001`
- `?date=2026-02-17` (atau `?weekday=MON`)

Response
```json
{
  "data": [
    { "title": "Matematika", "time": "07:00 - 08:30", "location": "R. 102", "isBreak": false },
    { "title": "Istirahat", "time": "08:30 - 08:50", "isBreak": true, "breakLabel": "ISTIRAHAT" }
  ]
}
```

---

## 6) Permissions (Izin Ketidakhadiran)

### GET /permissions
Riwayat izin milik orang tua (semua siswa atau filter).

Query: `?studentId=s_001&page=1&limit=20`

Response
```json
{
  "data": [
    { "id": "perm_1", "studentId": "s_001", "reason": "Sakit", "date": "2026-02-01", "status": "approved" }
  ],
  "meta": { "page": 1, "limit": 20, "total": 5 }
}
```

### POST /permissions
Ajukan izin.
```json
{ "studentId": "s_001", "date": "2026-02-18", "reason": "Keperluan keluarga" }
```
Response 201
```json
{ "data": { "id": "perm_2", "status": "pending" } }
```

### GET /permissions/{permissionId}
Detail izin.

### DELETE /permissions/{permissionId}
Batalkan permohonan (selama masih pending).

---

## 7) BTQ

### GET /btq/summary?studentId=s_001
Ringkasan progres BTQ.
```json
{ "data": { "level": "Jilid 3", "progress": 0.6, "lastUpdated": "2026-02-10" } }
```

### GET /btq/sessions?studentId=s_001
Daftar sesi/penilaian.
```json
{ "data": [ { "date": "2026-02-10", "topic": "Tajwid", "score": 85 } ] }
```

---

## 8) Prayer & Behavior (Solat & Sikap)

### GET /prayer/summary?studentId=s_001
Ringkasan kepatuhan solat.
```json
{ "data": { "period": "Feb 2026", "score": 88 } }
```

### GET /behavior/notes?studentId=s_001
Catatan sikap.
```json
{ "data": [ { "date": "2026-02-12", "note": "Disiplin dan rapi" } ] }
```

---

## 9) Community & Extracurricular (Komunitas/Ekskul)

### GET /communities?studentId=s_001
Daftar ekskul/komunitas yang diikuti dan status.
```json
{ "data": [ { "id": "com_1", "title": "Pramuka Inti", "role": "Anggota", "period": "2022 - Sekarang", "isActive": true } ] }
```

(Hanya baca untuk mobile; aksi pendaftaran biasanya melalui admin/guru)

---

## 10) Reports (Raport)

### GET /reports?studentId=s_001
Daftar raport per semester.
```json
{ "data": [ { "id": "r_2025_ganjil", "term": "2025/2026 - Ganjil", "publishedAt": "2026-01-15" } ] }
```

### GET /reports/{reportId}
Detail raport (ringkas nilai & komentar).
```json
{
  "data": {
    "id": "r_2025_ganjil",
    "term": "2025/2026 - Ganjil",
    "grades": [ { "subject": "Matematika", "score": 89, "predicate": "A" } ],
    "notes": "Tetap pertahankan …"
  }
}
```

---

## 11) Academic Calendar (Kalender)

### GET /calendar/events
Event kalender akademik.

Query: `?month=2026-02` atau rentang `?start=2026-02-01&end=2026-02-29`

Response
```json
{
  "data": [
    { "id": "ev_1", "title": "Ujian Tengah Semester", "date": "2026-02-21", "type": "exam" },
    { "id": "ev_2", "title": "Libur Maulid", "date": "2026-02-26", "type": "holiday" }
  ]
}
```

---

## Error Codes (Contoh)
- invalid_credentials
- token_expired
- not_found
- validation_error
- permission_denied
- payment_failed

---

## Keamanan & Praktik
- Gunakan HTTPS selalu.
- Access token pendek umur; refresh token terikat deviceId.
- Batasi rate login dan endpoint sensitif.
- Audit log untuk aksi penting (checkout, konfirmasi info, pengajuan izin).

