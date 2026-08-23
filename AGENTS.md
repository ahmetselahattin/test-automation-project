# Autonomous Agent Guidelines (Evrensel Ajan Kuralları)

Bu depo ve içerisindeki tüm alt projeler **Otonom Doğrulama ve Self-Healing Döngüsü** ile yönetilir.

## 🤖 Ajan Kuralları ve Geliştirme Protokolü

1. **Kod Geliştirme:**
   - Herhangi bir kod yazımı, refactor veya özellik eklendikten sonra doğrudan işlem tamamlandı denilmez.

2. **Evrensel Doğrulama (Universal Verify):**
   - Kod yazıldıktan sonra kök dizinde veya ilgili proje dizininde şu komut çalıştırılır:
     ```bash
     node universal-verify/cli.js
     ```
     *(Veya `npm run pipeline:verify` / `mvn test` / `flutter test`)*

3. **Kendi Kendini Düzeltme (Self-Healing Loop):**
   - Komut hata verirse (`exit code 1`), konsoldaki hata ve stack trace logları okunur.
   - Hatanın sebebi analiz edilir, ilgili kod dosyası düzeltilir.
   - Doğrulama komutu yeniden çalıştırılır.
   - Tüm kontroller `PASSED` olana kadar bu döngü devam eder.

4. **Otomatik Git Commit & Push:**
   - Doğrulama tamamen yeşil olduğunda:
     ```bash
     git add .
     git commit -m "feat/fix: <anlamlı mesaj>"
     git push origin main
     ```
