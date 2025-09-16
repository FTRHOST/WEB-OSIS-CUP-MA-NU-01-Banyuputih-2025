export type KategoriLomba = 'Olahraga' | 'Seni';

export interface Pemenang {
  peringkat: 1 | 2 | 3;
  nama: string;
  kelas: string;
}

export interface Lomba {
  id: number;
  nama: string;
  kategori: KategoriLomba;
  icon: string;
  isTeam: boolean;
  tanggal: string;
  jam: string;
  tempat: string;
  juriWasit: string[];
  pemenang: Pemenang[];
  koordinatorId?: number;
}

export interface Peserta {
  id: number;
  nama: string;
  kelas: string;
  lomba: string;
  kategori: KategoriLomba;
  noHp: string;
  nomorUndi?: number;
}

export interface Klasemen {
  kelas: string;
  emas: number;
  perak: number;
  perunggu: number;
}

export type UserRole = 'admin' | 'koordinator';

export interface User {
  id: number;
  username: string;
  password?: string;
  role: UserRole;
  namaLengkap: string;
  lombaKoordinatorIds?: number[];
}

export interface MedalPoints {
  emas: number;
  perak: number;
  perunggu: number;
}

export interface Settings {
  logo: string | null; // Base64 string
  points: MedalPoints;
}
