# Panduan Upload ke GitHub

Berikut adalah langkah-langkah untuk mengupload project ini ke GitHub:

## 1. Buat Repository di GitHub
1. Buka [github.com](https://github.com) dan login.
2. Klik tombol **New** (atau tanda `+` di pojok kanan atas -> **New repository**).
3. Beri nama repository (misalnya `ukk-2026-peminjaman`).
4. **PENTING**: Jangan centang "Initialize this repository with a README/gitignore/license". Biarkan kosong agar kita bisa push code yang sudah ada.
5. Klik **Create repository**.

## 2. Hubungkan Project ke GitHub
Salin URL repository yang baru dibuat (formatnya biasanya `https://github.com/username/nama-repo.git`).

Lalu jalankan perintah ini di terminal (Command Prompt/PowerShell) di VS Code:

```bash
git remote add origin URL_REPOSITORY_KAMU
git branch -M main
git push -u origin main
```

*Ganti `URL_REPOSITORY_KAMU` dengan link yang kamu copy dari GitHub.*

## 3. Selesai!
Project kamu sekarang sudah tersimpan di GitHub.

---

### Catatan Tambahan (Jika update di masa depan)
Jika kamu membuat perubahan baru di kodingan, lakukan langkah ini untuk update:

1. **Simpan perubahan**:
   ```bash
   git add .
   git commit -m "Tulis pesan perubahanmu disini"
   ```
2. **Upload ke GitHub**:
   ```bash
   git push
   ```
