# TSP Solver — Kruskal MST & Double Tree Heuristic

Aplikasi web interaktif untuk memvisualisasikan penyelesaian **Travelling Salesman Problem (TSP)** menggunakan gabungan **Algoritma Kruskal (Minimum Spanning Tree / MST)** dan **Heuristik Double Tree (Shortcut Hamiltonian Cycle)**. Aplikasi ini dirancang untuk kebutuhan praktikum mata kuliah Riset Operasi.

---

## 👥 Pengembang
* **Muhammad Alif Abrar** (NPM: 2317051017)
* **Yusuf Herlian Ananta Ril** (NPM: 2317051083)

---

## 🚀 Fitur Utama
1. **Interactive Leaflet Map (Fokus Lampung)**:
   * Menggunakan basemap **OpenStreetMap Standard** dengan detail jalan, nama gedung, toko, kafe, hotel, dan Point of Interest (POI) lainnya secara mendalam.
   * Diposisikan default di Kota **Bandar Lampung** dengan jangkauan pengujian acak lokal di sekitar Lampung.
2. **Fleksibilitas Penambahan Titik**:
   * **Double Click pada Peta**: Klik dua kali pada peta untuk menyalin koordinat secara otomatis ke formulir manual dan memfokuskan kursor pada nama tempat.
   * **Formulir Manual**: Masukkan nama tempat, latitude, dan longitude secara manual, lalu tekan **Enter** atau klik tombol "Tambah Titik".
   * **Generate Titik Acak**: Membuat 6–9 lokasi acak secara otomatis di wilayah Lampung untuk pengujian cepat.
3. **Navigasi & Dynamic Zooming**:
   * Klik pada daftar titik di panel kiri untuk melakukan *pan* dan *zoom* otomatis ke lokasi tersebut pada zoom level `15` (menampilkan detail gedung/jalan).
   * Peta secara dinamis melakukan *fit bounds* (zoom in/out otomatis) sesuai persebaran titik koordinat yang ada (baik lokal dalam kota maupun antar kota).
4. **Visualisasi Alur MST & Rute TSP**:
   * Menampilkan garis putus-putus abu-abu untuk **Minimum Spanning Tree (MST)** hasil Algoritma Kruskal.
   * Menampilkan garis biru solid teranimasi untuk **Rute Hamiltonian TSP**.
   * Toggle visualisasi untuk menyembunyikan/menampilkan MST dan Rute TSP sesuai kebutuhan.
5. **Rincian Langkah Algoritma (Show/Hide Details)**:
   * Tabel iterasi langkah-langkah **Algoritma Kruskal** beserta bobot jarak (dalam km) dan status apakah *edge* diterima atau dilewati (*skip* karena membentuk siklus).
   * Alur perjalanan **Eulerian Tour** hasil penerapan algoritma Hierholzer pada Double-Tree.
   * Alur akhir **Hamiltonian Cycle** (rute TSP) setelah melakukan *shortcutting* (melewati titik yang sudah dikunjungi).
6. **Aset Visual Premium & Bebas Emoji**:
   * Semua tombol dan penanda menggunakan ikon grafis SVG kustom (tanpa menggunakan emoji bawaan) demi estetika visual yang konsisten dan profesional.

---

## 🛠️ Teknologi yang Digunakan
* **HTML5 & Vanilla CSS**: Struktur halaman responsif dengan tema *"Clean Cartography"* (light mode premium dengan *focus ring*, bayangan lembut, dan transisi mulus).
* **JavaScript (ES6)**: Logika aplikasi modular terbagi menjadi:
  * `app.js`: Inisialisasi peta, penanganan event DOM, visualisasi rute, dan antarmuka pengguna.
  * `haversine.js`: Perhitungan jarak ortodromik (melengkung) antar koordinat di permukaan bumi menggunakan rumus Haversine.
  * `kruskal.js`: Algoritma Kruskal dengan struktur data *Disjoint-Set (Union-Find)* untuk membangun MST.
  * `tsp.js`: Konstruksi graf Double-Tree, pencarian Eulerian Tour menggunakan algoritma Hierholzer, dan Shortcutting ke Hamiltonian Cycle.
* **Leaflet JS**: Pustaka peta interaktif berbasis web.

---

## 💻 Cara Menjalankan Aplikasi
Aplikasi ini berbasis web statis (HTML/JS/CSS) dan dapat dijalankan di server lokal manapun (misal Laragon, XAMPP, Live Server VS Code, dll).

Sebagai contoh, jika Anda memiliki PHP terpasang pada sistem:
1. Buka terminal pada folder proyek ini.
2. Jalankan perintah server built-in PHP:
   ```bash
   php -S 127.0.0.1:8000
   ```
3. Buka peramban (browser) dan akses alamat:
   ```http
   http://127.0.0.1:8000/
   ```

---

*Proyek ini dibuat untuk memenuhi tugas mata kuliah **Riset Operasi**, Program Studi Ilmu Komputer, Universitas Lampung.*
