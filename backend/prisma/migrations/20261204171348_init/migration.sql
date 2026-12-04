-- CreateTable
CREATE TABLE "Patient" (
    "id" TEXT NOT NULL,
    "nomorAntrean" INTEGER NOT NULL,
    "nama" TEXT NOT NULL,
    "nik" TEXT NOT NULL,
    "email" TEXT,
    "telepon" TEXT NOT NULL,
    "alamat" TEXT NOT NULL,
    "jenisKelamin" TEXT NOT NULL,
    "tanggalLahir" TEXT NOT NULL,
    "poli" TEXT NOT NULL,
    "keluhan" TEXT NOT NULL,
    "waktuDaftar" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Menunggu',
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Patient_pkey" PRIMARY KEY ("id")
);
