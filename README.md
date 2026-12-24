# Aplikasi Klien AI Multi-Model (BYOK)

Aplikasi mobile klien AI multi-model (**Google Gemini**, **OpenAI ChatGPT**, dan **Anthropic Claude**) berbasis **React Native (Expo + TypeScript)** dengan konsep **BYOK (Bring Your Own Key)**, enkripsi API Key tingkat sistem operasi, dan penyimpanan riwayat percakapan lokal menggunakan **SQLite**.

---

## Identitas Mahasiswa

| Keterangan | Detail |
| :--- | :--- |
| **Nama** | Daniel Setiawan |
| **NIM** | 41155050240018 |
| **Mata Kuliah** | Pemrograman Mobile |
| **Tugas** | Sesi 12 — Aplikasi Klien AI Multi-Model |

---

## Tampilan Aplikasi

<table>
  <tr>
    <td align="center" width="25%">
      <img src="docs/screenshots/01-beranda.jpg" alt="Beranda & Pemilih Model" width="200" />
      <br />
      <sub><b>1. Beranda & Pemilih Model</b></sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/screenshots/02-chat-ai.jpg" alt="Percakapan AI dengan Markdown" width="200" />
      <br />
      <sub><b>2. Chat AI & Render Markdown</b></sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/screenshots/03-api-keys.jpg" alt="Pengaturan API Keys BYOK" width="200" />
      <br />
      <sub><b>3. Pengaturan API Keys (BYOK)</b></sub>
    </td>
    <td align="center" width="25%">
      <img src="docs/screenshots/04-riwayat-sqlite.png" alt="Riwayat Percakapan SQLite" width="200" />
      <br />
      <sub><b>4. Riwayat Percakapan (SQLite)</b></sub>
    </td>
  </tr>
</table>

---

## Download Aplikasi (Android APK)

Ingin langsung mencoba aplikasi di perangkat Android tanpa build dari source code? Unduh dan install APK hasil build EAS Cloud terbaru (**v1.0.1**) melalui tautan berikut:

- **Download APK (Android v1.0.1):** https://expo.dev/accounts/dnl123/projects/aplikasi-klien-ai/builds/f5c0b491-7192-42de-8090-732bbbbf8447
- **Halaman Proyek Expo:** https://expo.dev/accounts/dnl123/projects/aplikasi-klien-ai

> **Catatan:** Setelah terpasang, buka menu **API Keys** di kanan atas dan masukkan minimal satu API Key (disarankan **Google Gemini** dari [Google AI Studio](https://aistudio.google.com/apikey) karena tersedia kuota gratis).

---

## Tentang Aplikasi

Aplikasi ini menerapkan arsitektur modular yang memisahkan tiga lapisan utama:

1. **Lapisan Penyimpanan Aman (BYOK):** API Key milik pengguna disimpan terenkripsi menggunakan **Expo SecureStore** (Android Keystore / iOS Keychain), bukan di database SQLite biasa dan tidak pernah dikirim ke server perantara.
2. **Lapisan Database Lokal (SQLite):** Daftar sesi obrolan (`threads`) dan isi pesan (`messages`) disimpan secara lokal di perangkat menggunakan **Expo SQLite** dengan relasi `FOREIGN KEY ... ON DELETE CASCADE` dan penamaan judul thread otomatis dari pesan pertama.
3. **Lapisan Router Multi-Model AI:** Memanfaatkan **Vercel AI SDK** (`ai` beserta adaptor `@ai-sdk/google`, `@ai-sdk/openai`, dan `@ai-sdk/anthropic`) dalam satu antarmuka seragam, dilengkapi fungsi `sanitizeErrorMessage` untuk menyensor pola API Key (`sk-...`, `AIza...`, `AQ....`, `Bearer ...`) agar tidak pernah bocor ke log atau dialog error.

### Fitur Utama
- **Multi-Model Selector:** Ganti model AI secara instan melalui pill selector horizontal (`Gemini 3.5 Flash Lite`, `Gemini 3.5 Flash`, `GPT-4o`, `GPT-5.4 Mini`, `Claude Sonnet 4.6`).
- **BYOK Secure Storage:** Input, lihat/sembunyikan, perbarui, dan hapus API Key untuk Google, OpenAI, dan Anthropic secara terenkripsi.
- **Manajemen Riwayat Lokal (SQLite):** Membuat percakapan baru (`+ Baru`), berpindah antar thread (`Riwayat`), serta menghapus thread beserta seluruh pesannya.
- **Render Markdown & Salin Kode:** Balasan AI dirender dengan dukungan heading, bold, list, tabel, blockquote, serta blok kode dengan scroll horizontal dan tombol **Salin** satu ketukan (`expo-clipboard`).
- **Optimistic UI & Handling Keyboard:** Pesan pengguna langsung tampil dan tersimpan saat dikirim, lengkap dengan auto-scroll dan dukungan keyboard Android/iOS.

---

## Tech Stack

| Kategori | Teknologi / Library |
| :--- | :--- |
| **Framework Mobile** | React Native `0.88`, Expo SDK `58` |
| **Bahasa Pemrograman** | TypeScript |
| **AI SDK & Provider** | Vercel AI SDK (`ai`), `@ai-sdk/google`, `@ai-sdk/openai`, `@ai-sdk/anthropic`, `expo/fetch` |
| **Database Lokal** | `expo-sqlite` |
| **Penyimpanan Kunci Aman** | `expo-secure-store` (OS Keystore / Keychain) |
| **Render Markdown & Utilitas** | `react-native-markdown-display`, `expo-clipboard`, `react-native-safe-area-context`, `punycode` |
| **Cloud Build & Distribusi** | Expo Application Services (**EAS Build**) |

---

## Struktur Proyek

```text
Aplikasi-Klien-AI/
├── App.tsx                             # Entry point & manajemen state thread/layar
├── app.json                            # Konfigurasi Expo & native config plugins
├── eas.json                            # Konfigurasi profil EAS Cloud Build (APK)
├── docs/
│   └── screenshots/                    # Screenshot tampilan aplikasi
└── src/
    ├── components/
    │   ├── MarkdownMessage.tsx         # Renderer Markdown + blok kode & tombol Salin
    │   └── ThreadDrawerModal.tsx       # Modal daftar & hapus riwayat percakapan
    ├── constants/
    │   └── models.ts                   # Daftar konfigurasi model & provider AI
    ├── db/
    │   └── database.ts                 # Inisialisasi & query SQLite (threads & messages)
    ├── screens/
    │   ├── ChatScreen.tsx              # Layar utama obrolan & pemilih model
    │   └── SettingsScreen.tsx          # Layar pengelolaan API Keys (BYOK)
    ├── services/
    │   ├── aiClient.ts                 # Router multi-model AI + sanitasi error
    │   └── keyStorage.ts               # Wrapper enkripsi Expo SecureStore
    └── types/
        └── chat.ts                     # Definisi tipe TypeScript (AIProvider, Message, Thread)
```

---

## Cara Menjalankan Proyek

### Prasyarat
- **Node.js** (disarankan versi LTS terbaru) & **npm**
- Aplikasi **Expo Go** di HP Android/iOS (atau gunakan **EAS Build** untuk membuat APK)

### 1. Clone Repository
```bash
git clone https://github.com/danielsetiawan2403/Aplikasi-Klien-AI.git
cd Aplikasi-Klien-AI
```

### 2. Install Dependensi
```bash
npm install
```

### 3. Jalankan Server Pengembangan Expo
```bash
npx expo start
```
Scan QR code yang muncul di terminal menggunakan aplikasi **Expo Go** (Android) atau kamera (iOS).

### 4. Atur API Key (BYOK) di Aplikasi
1. Buka aplikasi lalu tekan tombol **API Keys** di sudut kanan atas.
2. Dapatkan API Key dari salah satu provider berikut:
   - **Google Gemini (Gratis):** https://aistudio.google.com/apikey
   - **OpenAI (ChatGPT):** https://platform.openai.com/api-keys
   - **Anthropic (Claude):** https://console.anthropic.com/settings/keys
3. Tempel API Key pada provider yang sesuai, tekan **Simpan Key**, lalu pilih model yang sesuai di layar utama untuk mulai mengobrol.

### 5. Build APK Android via EAS Cloud (Opsional)
```bash
npx eas-cli login
npx eas-cli build --platform android --profile preview
```

---

*Developed by Daniel Setiawan — NIM 41155050240018*
