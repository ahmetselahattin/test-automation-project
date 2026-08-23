# Otonom Ajan Geliştirme ve CI/CD Kuralları (Autonomous Agent CI Rules)

Bu proje, kod geliştirme sürecinde **Autonomous Self-Correction (Kendi Kendini Düzeltme)** döngüsü kullanır.

## 🤖 Ajan (Antigravity / Gemini) Davranış Kuralları:

1. **Kod Yazma & Değişiklik:**
   - Herhangi bir bileşen, servis veya test eklendiğinde/güncellendiğinde durup kullanıcıya doğrudan "iş bitti" denilmez.

2. **Otomatik Doğrulama Döngüsü (Feedback Loop):**
   - Kod yazıldıktan sonra hemen `rn-automation-app` dizininde şu komut çalıştırılır:
     ```bash
     npm run pipeline:verify
     ```
   - Bu komut sırasıyla **TypeScript Kontrolü (`tsc`)**, **ESLint Kontrolü (`eslint`)** ve **Jest Testlerini (`jest`)** koşturur.

3. **Hata Analizi ve Otomatik Düzeltme (Self-Healing):**
   - Eğer `pipeline:verify` komutu **hata verirse (exit code 1)**:
     - Konsoldaki hata mesajı ve dosya/satır numaraları okunur.
     - Hatanın nedeni analiz edilir (Tip uyumsuzluğu, eksik import, linter ihlali, patlayan test).
     - Kod üzerinde gerekli düzeltmeler yapılır.
     - `pipeline:verify` komutu **tekrar çalıştırılır**.
     - Bu döngü **tüm kontroller yeşil (PASSED) olana kadar** devam eder.

4. **Git Commit & Push (Doğrulama Sonrası):**
   - Yalnızca `pipeline:verify` başarıyla (exit code 0) tamamlandığında:
     - Değişiklikler stage edilir: `git add .`
     - Anlamlı bir commit mesajı ile commitlenir: `git commit -m "feat/fix: <açıklama>"`
     - İlgili uzak repoya pushlanır: `git push origin <branch>`

5. **GitHub Actions CI:**
   - Push sonrası GitHub Actions otomatik olarak aynı `npm run pipeline:verify` komutunu bulutta çalıştırır ve kalite güvencesi sağlar.
