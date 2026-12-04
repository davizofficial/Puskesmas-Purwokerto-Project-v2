import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePatientDto } from './dto/create-patient.dto.js';
import { UpdatePatientDto } from './dto/update-patient.dto.js';

const INITIAL_PATIENTS = [
  {
    id: 'PS-1042',
    nomorAntrean: 1,
    nama: 'Budi Santoso',
    nik: '3302101508920001',
    email: 'budi.santoso@example.com',
    telepon: '081234567890',
    alamat: 'Jln. Jend. Soedirman No. 12, Purwokerto',
    jenisKelamin: 'Laki-laki',
    tanggalLahir: '1992-08-15',
    poli: 'Pemeriksaan Umum',
    keluhan: 'Demam tinggi dan flu batuk berdahak sejak 3 hari',
    waktuDaftar: '08:15 WIB',
    status: 'Sedang Diperiksa',
    aktif: true,
    createdAt: new Date('2026-11-23T08:15:00+07:00'),
  },
  {
    id: 'PS-1043',
    nomorAntrean: 2,
    nama: 'Siti Rahmawati',
    nik: '3302104512950003',
    email: 'siti.rahmawati@example.com',
    telepon: '085678901234',
    alamat: 'Jln. Gatot Subroto No. 45, Purwokerto',
    jenisKelamin: 'Perempuan',
    tanggalLahir: '1995-12-05',
    poli: 'Gigi & Mulut',
    keluhan: 'Gigi geraham belakang berlubang dan nyeri saat makan',
    waktuDaftar: '08:30 WIB',
    status: 'Menunggu',
    aktif: true,
    createdAt: new Date('2026-11-23T08:30:00+07:00'),
  },
  {
    id: 'PS-1044',
    nomorAntrean: 3,
    nama: 'Muhammad Alif Pratama',
    nik: '3302102003180002',
    email: 'alif.pratama@example.com',
    telepon: '081398765432',
    alamat: 'Jln. HR Bunyamin No. 88, Purwokerto',
    jenisKelamin: 'Laki-laki',
    tanggalLahir: '2018-03-20',
    poli: 'Imunisasi',
    keluhan: 'Pemeriksaan imunisasi rutin & pemantauan gizi balita',
    waktuDaftar: '08:45 WIB',
    status: 'Menunggu',
    aktif: true,
    createdAt: new Date('2026-11-23T08:45:00+07:00'),
  },
  {
    id: 'PS-1045',
    nomorAntrean: 4,
    nama: 'Dewi Lestari',
    nik: '3302105407900004',
    email: 'dewi.lestari@example.com',
    telepon: '082134567891',
    alamat: 'Jln. Dr. Angka No. 34, Purwokerto',
    jenisKelamin: 'Perempuan',
    tanggalLahir: '1990-07-14',
    poli: 'Pemeriksaan Umum',
    keluhan: 'Kontrol tensi darah dan keluhan migrain berkala',
    waktuDaftar: '07:55 WIB',
    status: 'Selesai',
    aktif: false,
    createdAt: new Date('2026-11-23T07:55:00+07:00'),
  },
];

@Injectable()
export class PatientsService {
  constructor(private readonly prisma: PrismaService) {}

  private normalizeGender(gender: string): string {
    return gender.toLowerCase() === 'perempuan' ? 'Perempuan' : 'Laki-laki';
  }

  private formatWaktuSekarang(): string {
    const now = new Date();
    const jam = String(now.getHours()).padStart(2, '0');
    const menit = String(now.getMinutes()).padStart(2, '0');
    return `${jam}:${menit} WIB`;
  }

  async create(createPatientDto: CreatePatientDto) {
    const duplicateActive = await this.prisma.patient.findFirst({
      where: {
        nik: createPatientDto.nik,
        status: { not: 'Selesai' },
      },
    });

    if (duplicateActive) {
      throw new ConflictException(
        `Pasien dengan NIK ${createPatientDto.nik} masih terdaftar dalam antrean aktif (${duplicateActive.id}).`,
      );
    }

    const lastPatient = await this.prisma.patient.findFirst({
      orderBy: { nomorAntrean: 'desc' },
    });

    const nextNomor = lastPatient ? lastPatient.nomorAntrean + 1 : 1;
    const nextId = `PS-${1041 + nextNomor}`;

    return this.prisma.patient.create({
      data: {
        id: nextId,
        nomorAntrean: nextNomor,
        nama: createPatientDto.nama.trim(),
        nik: createPatientDto.nik.trim(),
        email: createPatientDto.email?.trim() || null,
        telepon: createPatientDto.telepon.trim(),
        alamat: createPatientDto.alamat.trim(),
        jenisKelamin: this.normalizeGender(createPatientDto.jenisKelamin),
        tanggalLahir: createPatientDto.tanggalLahir,
        poli: createPatientDto.poli,
        keluhan:
          createPatientDto.keluhan?.trim() ||
          'Pemeriksaan umum dan konsultasi dokter',
        waktuDaftar: this.formatWaktuSekarang(),
        status: createPatientDto.status ?? 'Menunggu',
        aktif: createPatientDto.aktif ?? true,
      },
    });
  }

  async findAll(status?: string, poli?: string) {
    const where: { status?: string; poli?: string } = {};
    if (status) {
      where.status = status;
    }
    if (poli) {
      where.poli = poli;
    }

    return this.prisma.patient.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const patient = await this.prisma.patient.findUnique({
      where: { id },
    });

    if (!patient) {
      throw new NotFoundException(
        `Data pasien dengan nomor antrean ${id} tidak ditemukan.`,
      );
    }

    return patient;
  }

  async update(id: string, updatePatientDto: UpdatePatientDto) {
    const existing = await this.findOne(id);

    if (existing.status === 'Selesai' && updatePatientDto.status === 'Menunggu') {
      throw new BadRequestException(
        `Pasien ${id} yang sudah berstatus Selesai tidak dapat dikembalikan ke status Menunggu.`,
      );
    }

    if (updatePatientDto.nik && updatePatientDto.nik !== existing.nik) {
      const nikUsed = await this.prisma.patient.findFirst({
        where: {
          id: { not: id },
          nik: updatePatientDto.nik,
          status: { not: 'Selesai' },
        },
      });

      if (nikUsed) {
        throw new ConflictException(
          `NIK ${updatePatientDto.nik} sudah digunakan pada antrean aktif lain.`,
        );
      }
    }

    const updatedStatus = updatePatientDto.status ?? existing.status;

    return this.prisma.patient.update({
      where: { id },
      data: {
        ...updatePatientDto,
        jenisKelamin: updatePatientDto.jenisKelamin
          ? this.normalizeGender(updatePatientDto.jenisKelamin)
          : existing.jenisKelamin,
        status: updatedStatus,
        aktif:
          updatePatientDto.aktif !== undefined
            ? updatePatientDto.aktif
            : updatedStatus !== 'Selesai',
      },
    });
  }

  async remove(id: string) {
    const existing = await this.findOne(id);

    await this.prisma.patient.delete({
      where: { id },
    });

    return {
      message: `Data pasien ${id} (${existing.nama}) berhasil dihapus.`,
      deleted: existing,
    };
  }

  async getStats() {
    const total = await this.prisma.patient.count();
    const menunggu = await this.prisma.patient.count({
      where: { status: 'Menunggu' },
    });
    const sedangDiperiksa = await this.prisma.patient.count({
      where: { status: 'Sedang Diperiksa' },
    });
    const selesai = await this.prisma.patient.count({
      where: { status: 'Selesai' },
    });

    return {
      total,
      menunggu,
      sedangDiperiksa,
      selesai,
    };
  }

  async clearAll() {
    await this.prisma.patient.deleteMany();
    return { message: 'Seluruh data antrean pasien telah dikosongkan.' };
  }

  async resetSampleData() {
    await this.prisma.patient.deleteMany();
    await this.prisma.patient.createMany({
      data: INITIAL_PATIENTS,
    });
    return this.findAll();
  }
}
