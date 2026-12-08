# Sistem Informasi Antrean Puskesmas Purwokerto - Backend dan Frontend

Aplikasi web fullstack Sistem Informasi Antrean dan Pelayanan Puskesmas Purwokerto yang dibangun menggunakan **NestJS** dengan struktur **MVC**, basis data **PostgreSQL**, dan **Prisma ORM** pada sisi backend, serta **React + Vite + Tailwind CSS** pada sisi frontend.

Repository ini melanjutkan pengembangan dari Tugas Pekan 9 ke Tugas Pekan 10:
- **Arsip Versi Pekan 9 (In-Memory Array)**: tersedia pada git tag `pekan-9`
- **Versi Terbaru Pekan 10 (PostgreSQL + Prisma ORM)**: tersedia pada branch `main`

---

## Deskripsi Proyek

Aplikasi ini mengelola data utama berupa entitas **Pasien** (`Patient`) untuk kebutuhan pendaftaran antrean baru, pemantauan status pemeriksaan pasien secara langsung, statistik antrean, serta manajemen antrean oleh petugas medis (memanggil pasien, menyelesaikan pemeriksaan, dan menghapus data antrean) dengan penyimpanan data permanen pada PostgreSQL.

---

## Endpoint API

Base URL: `http://localhost:3000/patients`

| Method | Endpoint | Keterangan |
|---|---|---|
| `GET` | `/patients` | Menampilkan seluruh data antrean pasien (mendukung filter `?status=` dan `?poli=`) |
| `GET` | `/patients/stats` | Menampilkan statistik jumlah pasien berdasarkan status antrean |
| `GET` | `/patients/:id` | Menampilkan detail pasien berdasarkan ID antrean |
| `POST` | `/patients` | Mendaftarkan pasien baru (validasi DTO dan cek duplikasi NIK) |
| `PATCH` | `/patients/:id` | Mengubah data atau status pemeriksaan pasien berdasarkan ID |
| `DELETE` | `/patients/:id` | Menghapus data pasien berdasarkan ID |
| `POST` | `/patients/reset` | Memulihkan data contoh awal pasien |
| `DELETE` | `/patients/clear/all` | Mengosongkan seluruh data antrean sementara |

---

## Fitur Implementasi Backend

1. **Entity dan Model Prisma (`Patient`)**: Merepresentasikan struktur data pasien pada `prisma/schema.prisma` dengan field `id`, `nomorAntrean`, `nama`, `nik`, `email`, `telepon`, `alamat`, `jenisKelamin`, `tanggalLahir`, `poli`, `keluhan`, `waktuDaftar`, `status`, `aktif`, dan `createdAt`.
2. **PrismaService (`PrismaModule`)**: Provider koneksi basis data PostgreSQL menggunakan `PrismaClient` yang terhubung langsung ke `PatientsService`.
3. **Service (`PatientsService`)**: Mengimplementasikan operasi CRUD lengkap (`create`, `findAll`, `findOne`, `update`, `remove`) serta statistik (`getStats`) dan filter `where` menggunakan Prisma Client.
4. **Controller (`PatientsController`)**: Menyediakan seluruh HTTP method (`GET`, `POST`, `PATCH`, `DELETE`) dengan *dependency injection* ke `PatientsService`.
5. **DTO dan Validasi (`class-validator`)**: Menggunakan `CreatePatientDto` dan `UpdatePatientDto` serta `ValidationPipe` global pada `main.ts`.
6. **Exception Handling**: Menangani skenario error menggunakan `NotFoundException` (data tidak ditemukan), `ConflictException` (NIK duplikat pada antrean aktif), dan `BadRequestException` (validasi input atau transisi status tidak valid).

---

## Cara Menjalankan

### 1. Menjalankan Database PostgreSQL (Docker)

```bash
docker run -d --name puskesmas-postgres -e POSTGRES_USER=puskesmas -e POSTGRES_PASSWORD=puskesmas_password -e POSTGRES_DB=puskesmas_purwokerto -p 5432:5432 -v postgres_data:/var/lib/postgresql/data --restart unless-stopped postgres:16-alpine
```

Salin konfigurasi environment pada backend:

```bash
cp backend/.env.example backend/.env
```

### 2. Menjalankan Backend (NestJS + Prisma)

```bash
cd backend
npm install
npx prisma migrate dev
npm run start:dev
```
*Backend berjalan di port `3000`. Pengujian endpoint dapat menggunakan file `backend/requests.http`.*

### 3. Menjalankan Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```
*Frontend berjalan di port `5173` dan terhubung ke `http://localhost:3000/patients`.*

### 4. Mengakses Halaman Petugas (Dashboard Manajemen Antrean)

Aplikasi frontend menggunakan navigasi berbasis state pada alamat `http://localhost:5173`. Untuk membuka halaman petugas:

1. Buka `http://localhost:5173`, lalu gulir ke bagian paling bawah halaman (Footer) dan klik **Portal Petugas**.
2. Masuk menggunakan akun petugas berikut:
   - **Username**: `petugas`
   - **Kata Sandi**: `puskesmas123`
3. Setelah berhasil masuk, halaman **Manajemen Antrean** akan terbuka untuk mengelola status pemeriksaan pasien (`Panggil`, `Selesai`) dan menghapus data antrean.

---

## Dokumentasi Pekan 9: NestJS Dasar dan Struktur MVC

Dokumentasi implementasi REST API NestJS dengan penyimpanan *in-memory array* (arsip kode pada tag `pekan-9`):

### 1. Patient Entity
![Patient Entity](docs/screenshots/01-patient-entity.png.png)

### 2. Patients Module
![Patients Module](docs/screenshots/02-patients-module.png)

### 3. Patients Controller
![Patients Controller](docs/screenshots/03-patients-controller.png)

### 4. Patients Service (CRUD)
![Patients Service](docs/screenshots/04-patients-service.png)

### 5. CreatePatientDto
![CreatePatientDto](docs/screenshots/05-create-patient-dto.png)

### 6. UpdatePatientDto
![UpdatePatientDto](docs/screenshots/06-update-patient-dto.png)

### 7. Global ValidationPipe dan CORS (main.ts)
![main.ts](docs/screenshots/07-main-validationpipe.png)

### 8. Exception Handling
![Exception Handling](docs/screenshots/08-exception-handling.png)

### 9. Pengujian REST Client

#### a. GET Seluruh Data Pasien
![Pengujian REST Client GET All](docs/screenshots/09-rest-client-testing.png)

#### b. GET Data Pasien Berdasarkan ID
![Pengujian REST Client GET by ID](docs/screenshots/09-rest-client-testing-get-by-id.png)

#### c. POST Tambah Data Pasien
![Pengujian REST Client POST Data](docs/screenshots/09-rest-client-testing-post-data.png)

#### d. PATCH Ubah Status Pasien Berdasarkan ID
![Pengujian REST Client PATCH Status](docs/screenshots/09-rest-client-testing-patch-status-by-id.png)

#### e. DELETE Hapus Data Pasien Berdasarkan ID
![Pengujian REST Client DELETE by ID](docs/screenshots/09-rest-client-testing-delete-by-id.png)

#### f. Uji Exception Handling (Validasi DTO dan NotFoundException)
![Uji Exception Handling](docs/screenshots/09-uji-exception-handling.png)

#### g. Uji Exception Handling (ConflictException - NIK Duplikat)
![Uji ConflictException](docs/screenshots/09-uji-exception-handling-conflictexception.png)

### 10. Integrasi Frontend dan Backend
![Integrasi Frontend dan Backend](docs/screenshots/10-integrasi-frontend-backend.png)

---

## Dokumentasi Pekan 10: REST API, PostgreSQL, dan Prisma ORM

Dokumentasi migrasi basis data ke PostgreSQL menggunakan Prisma ORM, penyimpanan permanen, serta tampilan responsif desktop dan mobile:

### 1. Tampilan Desktop Aplikasi
Tampilan antarmuka web Puskesmas Purwokerto pada ukuran layar desktop (`1440x900`).
![Tampilan Desktop](docs/screenshots/11-tampilan-desktop.png)

### 2. Tampilan Mobile Aplikasi
Tampilan responsif antarmuka web Puskesmas Purwokerto pada ukuran layar mobile (`390x844`).
![Tampilan Mobile](docs/screenshots/12-tampilan-mobile.png)

### 3. Basis Data PostgreSQL melalui Prisma Studio
Tampilan tabel `Patient` pada basis data PostgreSQL menggunakan `npx prisma studio`.
![Prisma Studio Database](docs/screenshots/13-prisma-studio-database.png)

### 4. Migrasi Awal Database (`npx prisma migrate dev`)
Hasil terminal eksekusi migrasi Prisma (`npx prisma migrate dev` / `npx prisma migrate status`) yang menunjukkan skema database telah sinkron.
![Migrasi Prisma](docs/screenshots/14-prisma-migrate.png)

### 5. Skema Prisma dan PrismaService
Tangkapan layar kode `backend/prisma/schema.prisma` dan `backend/src/prisma/prisma.service.ts` di editor.
![Skema Prisma dan PrismaService](docs/screenshots/15-prisma-schema-dan-service.png)

### 6. PatientsService dengan Prisma Client dan Query Lanjutan
Tangkapan layar kode `backend/src/patients/patients.service.ts` yang menggunakan `this.prisma.patient` untuk operasi CRUD dan statistik `count`.
![PatientsService Prisma](docs/screenshots/16-patients-service-prisma.png)

### 7. Pengujian Persistensi Data Setelah Restart Server dan Endpoint Statistik
Tangkapan layar pengujian `GET /patients/stats` dan `GET /patients` melalui REST Client (`backend/requests.http`) atau terminal setelah server NestJS di-restart untuk membuktikan data tersimpan permanen di PostgreSQL.
![Uji Persistensi dan Statistik](docs/screenshots/17-uji-persistensi-dan-stats.png)
