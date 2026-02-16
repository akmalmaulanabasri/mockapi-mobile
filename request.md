Kamu adalah senior backend engineer. Di workspace ini hanya ada 1 file: api-spec.md.
Tugas kamu: buat project Mock API menggunakan Express.js yang mengimplementasikan SELURUH endpoint di api-spec.md (Draft v1 KIMS Parent Mobile), lengkap dengan response shape, error shape, auth, pagination, dan behavior stateful yang dijelaskan di spec.

KONSTRAIN UTAMA
- Database harus berupa file JSON di folder: src/data/
  Contoh: src/data/users.json, students.json, infos.json, bills.json, payments.json, permissions.json, dll.
- Data harus dibaca & ditulis ulang ke file JSON (persistent). Tidak pakai DB lain.
- Semua endpoint harus tersedia sesuai spec: method, path, request/response, status code, dan error format.
- Base path server: /v1 (jadi endpoint real: /v1/auth/login, dll).
- Semua response harus JSON UTF-8, kecuali 204 (no content) sesuai spec.
- Timezone: Asia/Jakarta (date/datetime harus konsisten dengan contoh spec).

TARGET STRUKTUR FOLDER
Buat struktur berikut:
- package.json
- README.md (cara run, env, contoh curl)
- .env.example
- src/
  - index.js (boot server)
  - app.js (express app init)
  - routes/ (route per domain)
  - controllers/
  - services/
  - middleware/
  - utils/
  - data/
    - users.json
    - students.json
    - infos.json
    - bills.json
    - payment_methods.json
    - payments.json
    - permissions.json
    - schedule.json
    - btq_sessions.json
    - prayer_summary.json
    - behavior_notes.json
    - communities.json
    - reports.json
    - calendar_events.json

LIBRARY & IMPLEMENTASI
- Gunakan Node.js + Express.
- Gunakan fs/promises untuk read/write JSON.
- Gunakan uuid untuk requestId + id generation (atau crypto.randomUUID).
- Gunakan dotenv untuk env.
- Gunakan morgan untuk logging.
- Gunakan express.json() untuk body parser.
- Buat helper DataStore (src/services/datastore.js) yang:
  - load(file) -> object/array
  - save(file, data) -> persist
  - atomic-ish write (tulis ke temp lalu rename) untuk menghindari file korup.
  - basic locking / queue per file supaya write berurutan (minimal implement an in-process mutex/queue).
- Buat util untuk pagination: applyPagination(list, page, limit) => {data, meta}.
- Buat util untuk error response sesuai spec.

FORMAT RESPONSE & ERROR (WAJIB)
- Sukses: 2xx dengan { data: ... } atau { data: [...], meta: {...} } sesuai spec.
- Gagal: status >=400 dengan:
  {
    "error": { "code": "STRING_CODE", "message": "Deskripsi" },
    "meta": { "requestId": "..." }
  }
- Setiap request harus punya requestId (middleware). Return requestId di meta saat error.

AUTH (JWT-LIKE MOCK)
- Implement Bearer token untuk endpoint non-auth.
- Karena ini mock, token boleh berupa string random (bukan JWT sungguhan), tapi harus mengikuti pola:
  - accessToken, refreshToken, expiresIn (detik).
- Simpan token issuance di src/data/users.json (atau file tokens.json kalau mau) agar persistent.
- Middleware auth:
  - cek header Authorization: Bearer <token>
  - token valid & belum expired => allow
  - invalid/expired => 401 dengan error.code yang sesuai spec (misalnya UNAUTHORIZED / TOKEN_EXPIRED / INVALID_TOKEN; pakai yang paling dekat dengan spec).
- Endpoint auth:
  - POST /v1/auth/login
  - POST /v1/auth/refresh
  - POST /v1/auth/logout
  Semua harus sesuai status code dan payload di spec.

STATEFUL BEHAVIOR (PENTING UNTUK MOCK)
Implement behavior stateful minimal untuk flow berikut:
1) Info Confirmation
- POST /v1/infos/{infoId}/confirm -> 204
- Setelah confirm, item info terkait harus berubah menjadi isConfirmed=true (persist ke infos.json).

2) Payments
- POST /v1/payments/checkout -> 201
  - generate paymentId baru
  - status awal: "pending"
  - set expiresAt (ISO datetime +07:00) beberapa menit ke depan
  - persist di payments.json
- GET /v1/payments/{paymentId}
  - kalau sekarang > expiresAt dan status masih pending -> ubah jadi "expired"
  - return payment object sesuai spec
- POST /v1/payments/{paymentId}/cancel -> 204
  - ubah status menjadi "failed" atau semacamnya yang kompatibel dengan spec (jangan invent status baru bila tidak ada di spec)
  - persist

3) Permissions
- GET /v1/permissions -> paginated sesuai spec
- POST /v1/permissions -> create permission baru, status "pending", persist
- GET /v1/permissions/{permissionId} -> detail
- DELETE /v1/permissions/{permissionId}
  - hanya boleh jika status masih pending; kalau tidak, return error 409/400 dengan code yang cocok.

PAGINATION
- Implement pagination pada endpoint yang menyatakan page/limit.
- Response list harus mengandung meta: { page, limit, total }.

ENDPOINTS (WAJIB ADA SEMUA)
Implement semua endpoint yang tertulis di api-spec.md (jangan ada yang terlewat), termasuk:
- Auth:
  - POST /auth/login
  - POST /auth/refresh
  - POST /auth/logout
- Profile:
  - GET /profile
  - PUT /profile
- Students:
  - GET /students/{studentId}/achievements
  - GET /students/{studentId}/activities
- Infos:
  - GET /infos (pagination + filter jika ada di spec)
  - GET /infos/{infoId}
  - POST /infos/{infoId}/confirm (204)
- Bills & Payments:
  - GET /bills (pagination jika ada)
  - GET /bills/{billId}
  - GET /payment-methods
  - POST /payments/checkout (201)
  - GET /payments/{paymentId}
  - POST /payments/{paymentId}/cancel (204)
- Schedule:
  - GET /schedule
- Permissions:
  - GET /permissions (pagination)
  - POST /permissions
  - GET /permissions/{permissionId}
  - DELETE /permissions/{permissionId}
- BTQ:
  - GET /btq/summary (pakai query studentId)
  - GET /btq/sessions (pakai query studentId)
- Prayer:
  - GET /prayer/summary (query studentId)
- Behavior:
  - GET /behavior/notes (query studentId)
- Communities:
  - GET /communities (query studentId)
- Reports:
  - GET /reports (query studentId)
  - GET /reports/{reportId}
- Calendar:
  - GET /calendar/events

VALIDASI INPUT (MINIMAL)
- Untuk endpoint POST/PUT, lakukan validasi minimal required fields sesuai spec.
- Jika invalid, return 400 dengan error.code "VALIDATION_ERROR" (atau sesuai spec) dan message yang jelas.

SEED DATA
- Isi file JSON awal dengan seed data yang masuk akal agar app bisa langsung dipakai:
  - 1 parent user (email+password), 1-2 students, beberapa infos (confirmed/unconfirmed), beberapa bills, payment methods, schedule, dsb.
- Buat semua relasi konsisten (studentId dipakai di banyak endpoint).
- Pastikan semua ID unik dan konsisten.

DX / RUNNING
- Script:
  - npm run dev (nodemon)
  - npm start
- Server port dari env (default 3000)
- README berisi:
  - cara install/run
  - contoh request login + pakai token
  - contoh pagination
  - contoh flow confirm info, checkout payment, cancel payment
- Tambahkan healthcheck GET /v1/health -> { "data": { "status": "ok" } }

OUTPUT YANG AKU MAU
- Buat semua file di atas.
- Pastikan semua endpoint benar-benar jalan.
- Jangan cuma stub kosong: minimal implement read/write JSON + behavior stateful yang diminta.
- Jangan mengubah api-spec.md.

Mulai dengan membaca api-spec.md, lalu implementasikan projectnya.
