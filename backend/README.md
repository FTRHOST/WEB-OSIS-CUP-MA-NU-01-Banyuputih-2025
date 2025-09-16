# Panduan Instalasi Backend OSIS CUP di aaPanel

Dokumen ini menjelaskan langkah-langkah untuk menginstal dan menjalankan aplikasi backend Node.js ini di server yang menggunakan aaPanel.

## Prasyarat

1.  Server dengan **aaPanel** sudah terinstal.
2.  **MySQL** sudah terinstal di aaPanel.
3.  **PM2 Manager** dan **Node.js Version Manager** sudah terinstal dari App Store di aaPanel. Pastikan Anda sudah menginstal versi Node.js yang direkomendasikan (misalnya, v16, v18, atau v20).

---

## Langkah 1: Persiapan Database

Anda perlu membuat database MySQL terlebih dahulu.

1.  Login ke dashboard aaPanel Anda.
2.  Buka menu **Database** di sidebar kiri.
3.  Klik **"Add database"**.
4.  Isi form yang muncul:
    *   **Database name:** Misalnya, `osis_cup_db`
    *   **Username:** Misalnya, `osis_cup_user`
    *   **Password:** Buat password yang kuat atau gunakan yang di-generate otomatis.
5.  **Penting:** Simpan (catat) **nama database**, **username**, dan **password** ini. Anda akan membutuhkannya nanti.
6.  Klik **"Submit"**.

---

## Langkah 2: Upload File Proyek

Upload seluruh kode proyek (frontend dan backend) ke server Anda.

1.  Buka menu **Files** di sidebar kiri.
2.  Navigasi ke direktori `/www/wwwroot/`.
3.  Buat folder baru untuk proyek Anda, misalnya `osis-cup-app`.
4.  Masuk ke folder tersebut, lalu upload file ZIP dari seluruh proyek Anda dan ekstrak di sana.

Struktur folder Anda seharusnya terlihat seperti ini:
```
/www/wwwroot/osis-cup-app/
├── backend/
│   ├── server.js
│   ├── package.json
│   └── ... (file backend lainnya)
├── components/
├── pages/
├── index.html
└── ... (file frontend lainnya)
```

---

## Langkah 3: Konfigurasi Proyek Node.js di aaPanel

Sekarang, kita akan mengkonfigurasi backend sebagai sebuah "Node project" di aaPanel.

1.  Buka menu **Website** di sidebar kiri.
2.  Klik tab **"Node project"**, lalu klik **"Add Node project"**.
3.  Isi formulir konfigurasi:
    *   **Project name:** Beri nama proyek, misalnya `osis-cup-backend`.
    *   **Project path:** Klik "Select" dan arahkan ke folder backend Anda: `/www/wwwroot/osis-cup-app/backend`.
    *   **Node Version:** Pilih versi Node.js yang sudah Anda instal.
    *   **Startup file:** `server.js`.
    *   **Port:** Biarkan default (misalnya `3002`) atau pilih port lain yang belum terpakai.
4.  Klik **"Submit"**.

---

## Langkah 4: Instal Dependensi & Konfigurasi Environment

Setelah proyek dibuat, aaPanel akan membawa Anda ke halaman manajemen Node project.

1.  **Instal Dependensi:**
    *   Di halaman manajemen proyek, klik tombol **"Install dependencies"**.
    *   Tunggu hingga proses instalasi (seperti `npm install`) selesai. Anda bisa melihat log-nya dengan mengklik "Log".

2.  **Konfigurasi Variabel Lingkungan:**
    *   Klik tab **"Config file"**.
    *   Editor teks akan muncul. **Hapus semua konten yang ada** jika ada.
    *   Salin dan tempelkan (copy-paste) **seluruh kode di bawah ini** ke dalam editor:
        ```ini
        # --- Konfigurasi Server ---
        # Port di mana aplikasi Node.js akan berjalan. Pastikan sesuai dengan yang di-set di aaPanel.
        PORT=3002

        # --- Konfigurasi Database MySQL ---
        # Host database. Biasanya '127.0.0.1' atau 'localhost' jika database berada di server yang sama.
        DB_HOST=127.0.0.1

        # Nama database yang telah Anda buat di Langkah 1.
        DB_NAME=osis_cup_db

        # Username untuk mengakses database.
        DB_USER=osis_cup_user

        # Password untuk user database.
        DB_PASSWORD=password_anda_disini
        ```
    *   **Penting:** Ganti nilai `DB_NAME`, `DB_USER`, dan `DB_PASSWORD` dengan kredensial database yang telah Anda buat pada **Langkah 1**.
    *   Klik **"Save"**.

---

## Langkah 5: Jalankan Proyek

1.  Kembali ke tab **"Configuration"**.
2.  Klik tombol **"Start"**.
3.  Jika semua berjalan lancar, status proyek akan berubah menjadi "Running". Anda bisa memeriksa log dengan mengklik tombol "Log" untuk memastikan tidak ada error.

Saat pertama kali dijalankan, skrip akan **otomatis membuat semua tabel** yang diperlukan di database dan **mengisinya dengan data awal (seed data)**.

---

## Langkah 6: Mapping Domain (Proxy)

Agar backend Anda bisa diakses dari internet melalui domain, Anda perlu melakukan mapping.

1.  Di halaman manajemen Node project, klik tombol **"Mapping"**.
2.  Masukkan nama domain atau subdomain yang ingin Anda gunakan (misalnya, `api.domainanda.com`).
3.  Klik **"Submit"**.

aaPanel akan secara otomatis membuat konfigurasi proxy di Nginx untuk meneruskan permintaan dari domain Anda ke port aplikasi Node.js. Jangan lupa untuk mengarahkan DNS domain/subdomain Anda ke IP server.

---

## Verifikasi

Buka browser dan kunjungi domain yang sudah Anda mapping (misalnya, `http://api.domainanda.com/api/lomba`). Jika Anda melihat output data JSON, maka backend Anda sudah berhasil di-deploy!