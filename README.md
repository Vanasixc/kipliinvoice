# KIPLI Official - Invoice Generator 🚀

Sebuah aplikasi web modern untuk membuat, mencetak, dan mengelola invoice secara dinamis. Dibangun menggunakan React (Vite), TypeScript, dan Tailwind CSS, aplikasi ini menyediakan antarmuka pengguna yang sangat responsif, mendukung *Dark Mode*, dan penyimpanan data lokal *(local storage)*.

---

## ✨ Fitur Utama

- **Authentication & Hak Akses (Role-based)**
  - Terdapat akun **Super Admin** yang dapat mengelola hak akses sistem.
  - Akun **User** reguler (dibuat oleh Super Admin) yang dapat membuat dan melihat riwayat invoice.
- **Dynamic Invoice Form**
  - Mengelola data perusahaan pengirim, data pelanggan, dan *item* yang ditagihkan.
  - **Kolom Kustom**: Fitur untuk menambahkan kolom khusus (tipe *Text*, *Number*, atau *Image*) secara dinamis pada tabel produk.
  - Perhitungan **Otomatis**: Subtotal, Diskon, PPN, dan Grand Total dihitung secara *real-time*.
- **Real-time A4 Preview & PDF Export**
  - Tampilan langsung (*WYSIWYG*) *preview* invoice dalam ukuran standar A4.
  - Unduh langsung sebagai **PDF** atau **Cetak** via browser.
- **Penyimpanan Lokal (Local Storage)**
  - Riwayat invoice yang telah dibuat otomatis tersimpan di peramban pengguna.
  - Menyimpan rancangan *(Draft)* dan melihat kembali (*Sent/Paid*) di menu **Riwayat**.
- **Pengaturan Template Perusahaan**
  - Halaman **Settings** untuk menyimpan pengaturan standar perusahaan (Logo, Nama, Alamat, Pesan Catatan, Tanda Tangan, Konfigurasi Pajak) yang akan otomatis terisi saat membuat invoice baru.
- **Modern UI & UX**
  - Desain elegan (*glassmorphism* & animasi mikro).
  - Terdapat opsi tema gelap/terang *(Dark/Light Mode)*.

---

## 🛠️ Teknologi yang Digunakan

- **Framework**: [React 19](https://react.dev/) dengan [Vite](https://vitejs.dev/)
- **Bahasa**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Ikon**: [Lucide React](https://lucide.dev/)
- **PDF Export**: [html2canvas](https://html2canvas.hertzen.com/) & [jsPDF](https://parall.ax/products/jspdf)
- **Routing**: [React Router DOM](https://reactrouter.com/)
- **Notifikasi**: [React Hot Toast](https://react-hot-toast.com/)

---

## 🚀 Cara Menjalankan Project Secara Lokal

1. **Clone repository ini**
   ```bash
   git clone https://github.com/username/repo-name.git
   cd "repo-name"
   ```

2. **Install semua dependensi**
   Pastikan kamu sudah menginstal Node.js di komputermu, lalu jalankan:
   ```bash
   npm install
   ```

3. **Jalankan *Development Server***
   ```bash
   npm run dev
   ```

4. **Buka di Browser**
   Buka `http://localhost:5173` di browsermu.

---

## 🔐 Akun Akses Default

Untuk mengakses aplikasi saat dijalankan pertama kali, gunakan kredensial **Super Admin** berikut:

- **Username** : `KIPLI`
- **Password** : `Lab3ILKOM`

> Sebagai *Super Admin*, Anda dapat membuka menu **"Manage Account"** dari bilah navigasi untuk membuat akun-akun baru bagi staf atau karyawan (yang tidak akan memiliki akses ke halaman manajemen ini).

---

## 📦 Deployment (Vercel)

Aplikasi ini sudah dioptimalkan untuk di-*deploy* menggunakan **Vercel**:

1. Login ke [Vercel](https://vercel.com/) dan buat *New Project*.
2. Import *repository* GitHub ini.
3. Vercel akan mendeteksi project Vite secara otomatis.
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Klik **Deploy**.

---

## 📄 Lisensi

© 2026 KIPLI Official. All rights reserved.
Tujuan dari repositori ini hanya untuk digunakan sebagai sistem manajemen internal.
