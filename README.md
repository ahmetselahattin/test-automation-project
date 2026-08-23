# Autonomous React Native CI/CD & AI Agent Pipeline

Bu depo, yapay zeka ajanı (Antigravity/Gemini) ile tam otomatik, kendi kendini düzelten (self-healing) ve CI/CD pipeline'ına bağlı modern bir React Native geliştirme altyapısı içerir.

## 🏗️ Mimari ve Bileşenler

- **React Native (TypeScript):** Modern tip güvenli mobil geliştirme.
- **ESLint & Prettier:** Kod kalitesi ve stil standartları.
- **Jest & React Native Testing Library:** Birim ve bileşen testleri.
- **Birleşik Doğrulama Scripti (`pipeline-verify.js`):** Tek komutla tüm kalite adımlarını denetler.
- **GitHub Actions CI (`.github/workflows/rn-ci.yml`):** Bulut tabanlı sürekli entegrasyon.
- **Agent Kuralları (`.gemini/rules/agent-ci-rules.md`):** Ajanın kodu yazıp doğrulamadan pushlamasını engelleyen otonom kontrol kuralları.

---

## ⚡ Kullanım Komutları

`rn-automation-app` dizininde:

```bash
# Tüm pipeline doğrulamasını tek komutla koşturun:
npm run pipeline:verify

# Bağımsız adımlar:
npm run typecheck       # TypeScript tip kontrolü
npm run lint            # ESLint analizi
npm run test            # Jest unit & component testleri
```
