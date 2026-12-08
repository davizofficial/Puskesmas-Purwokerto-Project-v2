# Sistem Informasi Antrean Puskesmas Purwokerto

Aplikasi web fullstack Sistem Informasi Antrean dan Pelayanan Puskesmas Purwokerto yang dibangun menggunakan **NestJS** dengan struktur **MVC**, basis data **PostgreSQL**, dan **Prisma ORM** pada sisi backend, serta **React + Vite + Tailwind CSS** pada sisi frontend.

Dokumentasi ini disusun untuk **Tugas 10 PPW: Implementasi REST API + PostgreSQL + ORM (Prisma)**.
*(Dokumentasi dan kode versi Tugas Pekan 9 berbasis in-memory array tersedia pada git tag `pekan-9`.)*

---

## Deskripsi Proyek

Aplikasi ini mengelola data utama berupa entitas **Pasien** (`Patient`) untuk pendaftaran antrean baru, pemantauan status pemeriksaan pasien secara langsung, statistik antrean, serta manajemen antrean oleh petugas medis (memanggil pasien, menyelesaikan pemeriksaan, dan menghapus data antrean) dengan penyimpanan data permanen pada basis data PostgreSQL melalui Prisma Client.

---

## Endpoint API

Base URL: `http://localhost:3000/patients`

| Method | Endpoint | Keterangan |
|---|---|---|
| `GET` | `/patients` | Menampilkan seluruh data antrean pasien (mendukung filter `?status=` dan `?poli=`) |
| `GET` | `/patients/stats` | Menampilkan statistik jumlah pasien berdasarkan status antrean (`count`) |
| `GET` | `/patients/:id` | Menampilkan detail pasien berdasarkan ID antrean |
| `POST` | `/patients` | Mendaftarkan pasien baru (validasi DTO dan cek duplikasi NIK) |
| `PATCH` | `/patients/:id` | Mengubah data atau status pemeriksaan pasien berdasarkan ID |
| `DELETE` | `/patients/:id` | Menghapus data pasien berdasarkan ID |
| `POST` | `/patients/reset` | Memulihkan data contoh awal pasien |
| `DELETE` | `/patients/clear/all` | Mengosongkan seluruh data antrean sementara |

---

## Implementasi PostgreSQL dan Prisma ORM

1. **Model Prisma (`backend/prisma/schema.prisma`)**: Mendefinisikan model `Patient` dengan field `id`, `nomorAntrean`, `nama`, `nik`, `email`, `telepon`, `alamat`, `jenisKelamin`, `tanggalLahir`, `poli`, `keluhan`, `waktuDaftar`, `status`, `aktif`, dan `createdAt`.
2. **Migrasi Database (`backend/prisma/migrations/`)**: Tabel `Patient` dibentuk di PostgreSQL melalui `npx prisma migrate dev --name init`.
3. **Provider Prisma (`PrismaService` dan `PrismaModule`)**: Mengelola koneksi `PrismaClient` ke PostgreSQL pada siklus hidup modul NestJS.
4. **Service CRUD (`PatientsService`)**: Menggantikan penyimpanan array memori dengan query `this.prisma.patient` (`create`, `findMany`, `findUnique`, `update`, `delete`, `count`) tanpa mengubah kontrak endpoint CRUD pada `PatientsController`.
5. **Query Lanjutan**: Mendukung filter data menggunakan `where` pada `GET /patients` serta statistik jumlah pasien berdasarkan status pada `GET /patients/stats`.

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

## Dokumentasi Screenshot (Pekan 10)

Berikut adalah tangkapan layar tahapan implementasi PostgreSQL + Prisma ORM serta tampilan desktop dan mobile yang tersimpan pada folder `docs/screenshots/`:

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

### 7. Pengujian CRUD, Persistensi Data, dan Endpoint Statistik (REST Client)
Tangkapan layar pengujian seluruh endpoint REST API yang terhubung ke PostgreSQL melalui `backend/requests.http`:

#### a. GET Seluruh Data Pasien
![GET Seluruh Data Pasien](docs/screenshots/17-get-api-0.png)

#### b. GET Filter Pasien Berdasarkan Status (`where`)
![GET Filter Status Menunggu](docs/screenshots/17-get-api-menunggu.png)

#### c. GET Statistik Jumlah Pasien (`count`)
![GET Statistik Jumlah Pasien](docs/screenshots/17-get-status-jumlah-pasien.png)

#### d. GET Detail Pasien Berdasarkan ID
![GET Detail Pasien](docs/screenshots/17-get-id-pasien.png)

#### e. POST Tambah Pasien Baru ke PostgreSQL
![POST Tambah Pasien](docs/screenshots/17-post-tambah-pasien.png)

#### f. PATCH Ubah Status Pasien
![PATCH Ubah Status Pasien](docs/screenshots/17-patch-ubah-status-pasien.png)

#### g. DELETE Hapus Data Pasien
![DELETE Hapus Pasien](docs/screenshots/17-hapus-pasien.png)

#### h. Uji Validasi DTO (400 Bad Request)
![Uji Validasi DTO 400](docs/screenshots/17-uji-validasi-DTO-400.png)

#### i. Uji Exception Handling NotFoundException (404 Not Found)
![Uji NotFoundException 404](docs/screenshots/17-uji-exception-handling.png)

#### j. Uji Exception Handling ConflictException (409 Conflict - NIK Duplikat)
![Uji ConflictException 409](docs/screenshots/17-uji-exception-handling-409.png)
