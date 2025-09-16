import { Lomba, Peserta, User, Klasemen } from '../types';

export const kelasList: string[] = [
  '10.1', '10.2', '10.3', '10.4', '10.5', '10.6', '10.7', '10.8',
  '11.1', '11.2', '11.3', '11.4', '11.5', '11.6', '11.7', '11.8',
  '12.1', '12.2', '12.3', '12.4', '12.5', '12.6', '12.7', '12.8',
];

export const dataLomba: Lomba[] = [
  // --- Kategori Seni ---
  { id: 1, nama: 'Biografi', kategori: 'Seni', icon: 'fa-address-card', isTeam: false, tanggal: '2025-02-01', jam: '09:00', tempat: 'Aula', juriWasit: ['Tim Juri'], pemenang: [], koordinatorId: 3 },
  { id: 2, nama: 'Kaligrafi', kategori: 'Seni', icon: 'fa-pen-nib', isTeam: false, tanggal: '2025-02-02', jam: '09:00', tempat: 'Ruang Seni', juriWasit: ['Tim Juri'], pemenang: [], koordinatorId: 3 },
  { id: 3, nama: 'MTQ (Putra)', kategori: 'Seni', icon: 'fa-quran', isTeam: false, tanggal: '2025-02-03', jam: '09:00', tempat: 'Masjid', juriWasit: ['Tim Juri'], pemenang: [], koordinatorId: 3 },
  { id: 4, nama: 'MTQ (Putri)', kategori: 'Seni', icon: 'fa-quran', isTeam: false, tanggal: '2025-02-03', jam: '13:00', tempat: 'Masjid', juriWasit: ['Tim Juri'], pemenang: [], koordinatorId: 3 },
  { id: 5, nama: 'Pidato 4 Bahasa', kategori: 'Seni', icon: 'fa-microphone-lines', isTeam: false, tanggal: '2025-02-04', jam: '09:00', tempat: 'Aula', juriWasit: ['Tim Juri'], pemenang: [], koordinatorId: 3 },
  { id: 6, nama: 'Qosidah (Putra)', kategori: 'Seni', icon: 'fa-music', isTeam: true, tanggal: '2025-02-05', jam: '09:00', tempat: 'Aula', juriWasit: ['Tim Juri'], pemenang: [], koordinatorId: 3 },
  { id: 7, nama: 'Qosidah (Putri)', kategori: 'Seni', icon: 'fa-music', isTeam: true, tanggal: '2025-02-05', jam: '13:00', tempat: 'Aula', juriWasit: ['Tim Juri'], pemenang: [], koordinatorId: 3 },
  { id: 8, nama: 'Baca Puisi', kategori: 'Seni', icon: 'fa-book-open-reader', isTeam: false, tanggal: '2025-02-06', jam: '09:00', tempat: 'Perpustakaan', juriWasit: ['Tim Juri'], pemenang: [], koordinatorId: 3 },
  { id: 9, nama: 'Reportase', kategori: 'Seni', icon: 'fa-video', isTeam: false, tanggal: '2025-02-07', jam: '09:00', tempat: 'Lapangan', juriWasit: ['Tim Juri'], pemenang: [] },
  { id: 10, nama: 'Olimpiade ASWAJA', kategori: 'Seni', icon: 'fa-brain', isTeam: false, tanggal: '2025-02-08', jam: '09:00', tempat: 'Ruang Kelas', juriWasit: ['Tim Juri'], pemenang: [] },
  { id: 11, nama: 'Poster Digital', kategori: 'Seni', icon: 'fa-palette', isTeam: false, tanggal: '2025-02-09', jam: '09:00', tempat: 'Lab Komputer', juriWasit: ['Tim Juri'], pemenang: [] },
  { id: 12, nama: 'Hafalan Nadhom Aqidatul Awam', kategori: 'Seni', icon: 'fa-book-quran', isTeam: false, tanggal: '2025-02-10', jam: '09:00', tempat: 'Masjid', juriWasit: ['Tim Juri'], pemenang: [] },

  // --- Kategori Olahraga ---
  { id: 13, nama: 'Futsal', kategori: 'Olahraga', icon: 'fa-futbol', isTeam: true, tanggal: '2025-01-20', jam: '08:00', tempat: 'Lapangan Futsal', juriWasit: ['Tim Juri'], pemenang: [], koordinatorId: 2 },
  { id: 14, nama: 'Voli (Putra)', kategori: 'Olahraga', icon: 'fa-volleyball', isTeam: true, tanggal: '2025-01-21', jam: '08:00', tempat: 'Lapangan Voli', juriWasit: ['Tim Juri'], pemenang: [], koordinatorId: 2 },
  { id: 15, nama: 'Voli (Putri)', kategori: 'Olahraga', icon: 'fa-volleyball', isTeam: true, tanggal: '2025-01-21', jam: '13:00', tempat: 'Lapangan Voli', juriWasit: ['Tim Juri'], pemenang: [], koordinatorId: 2 },
  { id: 16, nama: 'Takraw', kategori: 'Olahraga', icon: 'fa-circle-dot', isTeam: true, tanggal: '2025-01-22', jam: '08:00', tempat: 'Lapangan Takraw', juriWasit: ['Tim Juri'], pemenang: [], koordinatorId: 2 },
  { id: 17, nama: 'Badminton (Putra)', kategori: 'Olahraga', icon: 'fa-feather-pointed', isTeam: false, tanggal: '2025-01-23', jam: '08:00', tempat: 'GOR', juriWasit: ['Tim Juri'], pemenang: [], koordinatorId: 2 },
  { id: 18, nama: 'Badminton (Putri)', kategori: 'Olahraga', icon: 'fa-feather-pointed', isTeam: false, tanggal: '2025-01-23', jam: '13:00', tempat: 'GOR', juriWasit: ['Tim Juri'], pemenang: [], koordinatorId: 2 },
  { id: 19, nama: 'Catur (Putra)', kategori: 'Olahraga', icon: 'fa-chess-king', isTeam: false, tanggal: '2025-01-24', jam: '08:00', tempat: 'Aula', juriWasit: ['Tim Juri'], pemenang: [], koordinatorId: 2 },
  { id: 20, nama: 'Catur (Putri)', kategori: 'Olahraga', icon: 'fa-chess-king', isTeam: false, tanggal: '2025-01-24', jam: '08:00', tempat: 'Aula', juriWasit: ['Tim Juri'], pemenang: [], koordinatorId: 2 },
  { id: 21, nama: 'Tolak Peluru (Putra)', kategori: 'Olahraga', icon: 'fa-bowling-ball', isTeam: false, tanggal: '2025-01-25', jam: '08:00', tempat: 'Lapangan Utama', juriWasit: ['Tim Juri'], pemenang: [] },
  { id: 22, nama: 'Tolak Peluru (Putri)', kategori: 'Olahraga', icon: 'fa-bowling-ball', isTeam: false, tanggal: '2025-01-25', jam: '10:00', tempat: 'Lapangan Utama', juriWasit: ['Tim Juri'], pemenang: [] },
  { id: 23, nama: 'Lari 100m (Putra)', kategori: 'Olahraga', icon: 'fa-person-running', isTeam: false, tanggal: '2025-01-26', jam: '08:00', tempat: 'Lintasan Lari', juriWasit: ['Tim Juri'], pemenang: [] },
  { id: 24, nama: 'Lari 100m (Putri)', kategori: 'Olahraga', icon: 'fa-person-running', isTeam: false, tanggal: '2025-01-26', jam: '09:00', tempat: 'Lintasan Lari', juriWasit: ['Tim Juri'], pemenang: [] },
  { id: 25, nama: 'Lari 400m (Putra)', kategori: 'Olahraga', icon: 'fa-person-running', isTeam: false, tanggal: '2025-01-26', jam: '10:00', tempat: 'Lintasan Lari', juriWasit: ['Tim Juri'], pemenang: [] },
  { id: 26, nama: 'Lari 400m (Putri)', kategori: 'Olahraga', icon: 'fa-person-running', isTeam: false, tanggal: '2025-01-26', jam: '11:00', tempat: 'Lintasan Lari', juriWasit: ['Tim Juri'], pemenang: [] },
  { id: 27, nama: 'Lari Maraton (Putra)', kategori: 'Olahraga', icon: 'fa-person-running', isTeam: false, tanggal: '2025-01-27', jam: '07:00', tempat: 'Rute Desa', juriWasit: ['Tim Juri'], pemenang: [] },
  { id: 28, nama: 'Lari Maraton (Putri)', kategori: 'Olahraga', icon: 'fa-person-running', isTeam: false, tanggal: '2025-01-27', jam: '07:30', tempat: 'Rute Desa', juriWasit: ['Tim Juri'], pemenang: [] },
  { id: 29, nama: 'Senam Lantai (Putra)', kategori: 'Olahraga', icon: 'fa-child-reaching', isTeam: false, tanggal: '2025-01-28', jam: '08:00', tempat: 'Aula', juriWasit: ['Tim Juri'], pemenang: [] },
  { id: 30, nama: 'Senam Lantai (Putri)', kategori: 'Olahraga', icon: 'fa-child-reaching', isTeam: false, tanggal: '2025-01-28', jam: '10:00', tempat: 'Aula', juriWasit: ['Tim Juri'], pemenang: [] },
  { id: 31, nama: 'Senam NU', kategori: 'Olahraga', icon: 'fa-users', isTeam: true, tanggal: '2025-01-29', jam: '08:00', tempat: 'Lapangan Utama', juriWasit: ['Tim Juri'], pemenang: [] },
  { id: 32, nama: 'Lompat Jauh (Putra)', kategori: 'Olahraga', icon: 'fa-shoe-prints', isTeam: false, tanggal: '2025-01-30', jam: '08:00', tempat: 'Bak Lompat', juriWasit: ['Tim Juri'], pemenang: [] },
  { id: 33, nama: 'Lompat Jauh (Putri)', kategori: 'Olahraga', icon: 'fa-shoe-prints', isTeam: false, tanggal: '2025-01-30', jam: '10:00', tempat: 'Bak Lompat', juriWasit: ['Tim Juri'], pemenang: [] },
  { id: 34, nama: 'Tenis Meja (Putra)', kategori: 'Olahraga', icon: 'fa-table-tennis-paddle-ball', isTeam: false, tanggal: '2025-01-31', jam: '08:00', tempat: 'GOR', juriWasit: ['Tim Juri'], pemenang: [] },
  { id: 35, nama: 'Tenis Meja (Putri)', kategori: 'Olahraga', icon: 'fa-table-tennis-paddle-ball', isTeam: false, tanggal: '2025-01-31', jam: '13:00', tempat: 'GOR', juriWasit: ['Tim Juri'], pemenang: [] }
];

const generatedPeserta: Peserta[] = [];
let pesertaIdCounter = 1;
const namaSiswaPa = ['Budi', 'Ahmad', 'Eko', 'Fajar', 'Guntur', 'Hadi', 'Irfan', 'Joko'];
const namaSiswaPi = ['Ani', 'Bella', 'Citra', 'Dewi', 'Eka', 'Fitri', 'Gita', 'Hana'];
const namaFamily = ['Santoso', 'Wijaya', 'Kusuma', 'Pratama', 'Lestari', 'Nugroho', 'Wahyudi'];

dataLomba.forEach(lomba => {
    const usedClasses = new Set<string>();
    for (let i = 0; i < 5; i++) {
        let randomKelas: string;
        do {
            randomKelas = kelasList[Math.floor(Math.random() * kelasList.length)];
        } while (usedClasses.has(randomKelas));
        usedClasses.add(randomKelas);

        let namaPeserta: string;
        if (lomba.isTeam) {
            namaPeserta = `TIM ${lomba.nama.replace(/ \((Putra|Putri)\)/, '').toUpperCase()} - ${randomKelas}`;
        } else {
            const isPutra = lomba.nama.toLowerCase().includes('putra');
            const namaDepan = isPutra
                ? namaSiswaPa[Math.floor(Math.random() * namaSiswaPa.length)]
                : namaSiswaPi[Math.floor(Math.random() * namaSiswaPi.length)];
            const namaBelakang = namaFamily[Math.floor(Math.random() * namaFamily.length)];
            namaPeserta = `${namaDepan} ${namaBelakang}`;
        }

        generatedPeserta.push({
            id: pesertaIdCounter++,
            nama: namaPeserta.toUpperCase(),
            kelas: randomKelas,
            lomba: lomba.nama,
            kategori: lomba.kategori,
            noHp: `081234567${pesertaIdCounter.toString().padStart(3, '0')}`,
        });
    }
});

export const dataPeserta: Peserta[] = generatedPeserta;

const lombaToHaveWinners = [1, 3, 5, 8, 11, 13, 14, 15, 17, 19, 21, 23, 31, 34];
lombaToHaveWinners.forEach(lombaId => {
    const lomba = dataLomba.find(l => l.id === lombaId);
    if (lomba) {
        const pesertaLomba = dataPeserta.filter(p => p.lomba === lomba.nama);
        if (pesertaLomba.length >= 3) {
            const shuffledPeserta = [...pesertaLomba].sort(() => 0.5 - Math.random());
            lomba.pemenang = [
                { peringkat: 1, nama: shuffledPeserta[0].nama, kelas: shuffledPeserta[0].kelas },
                { peringkat: 2, nama: shuffledPeserta[1].nama, kelas: shuffledPeserta[1].kelas },
                { peringkat: 3, nama: shuffledPeserta[2].nama, kelas: shuffledPeserta[2].kelas },
            ];
        }
    }
});

export const dataUsers: User[] = [
  { id: 1, username: 'admin', password: 'password123', role: 'admin', namaLengkap: 'Administrator Utama', lombaKoordinatorIds: [] },
  { id: 2, username: 'koord_olahraga', password: 'password123', role: 'koordinator', namaLengkap: 'Budi Santoso', lombaKoordinatorIds: [13, 14, 15, 16, 17, 18, 19, 20] },
  { id: 3, username: 'koord_seni', password: 'password123', role: 'koordinator', namaLengkap: 'Citra Lestari', lombaKoordinatorIds: [1, 2, 3, 4, 5, 6, 7, 8] },
];

const calculateKlasemen = (): Klasemen[] => {
    const klasemenMap: { [key: string]: Klasemen } = {};

    dataLomba.forEach(lomba => {
        if (lomba.pemenang) {
            lomba.pemenang.forEach(p => {
                if (!klasemenMap[p.kelas]) {
                    klasemenMap[p.kelas] = { kelas: p.kelas, emas: 0, perak: 0, perunggu: 0 };
                }
                if (p.peringkat === 1) klasemenMap[p.kelas].emas++;
                if (p.peringkat === 2) klasemenMap[p.kelas].perak++;
                if (p.peringkat === 3) klasemenMap[p.kelas].perunggu++;
            });
        }
    });

    return Object.values(klasemenMap);
};

export const dataKlasemen: Klasemen[] = calculateKlasemen();
