/* eslint-disable */
/**
 * Otonom Pipeline Doğrulama Scripti (pipeline-verify.js)
 * 
 * Bu script sırasıyla:
 * 1. TypeScript Statik Tip Kontrolü (tsc --noEmit)
 * 2. ESLint Kod Standartları Kontrolü (eslint)
 * 3. Jest Birim ve Bileşen Testleri (jest)
 * adımlarını koşturur.
 */

const { execSync } = require('child_process');

const steps = [
  {
    name: '1. TypeScript Statik Tip Kontrolü',
    cmd: 'npx tsc --noEmit',
  },
  {
    name: '2. ESLint Kod Standartları & Sözdizimi Kontrolü',
    cmd: 'npx eslint src __tests__ --ext .ts,.tsx',
  },
  {
    name: '3. Jest Unit & Component Testleri',
    cmd: 'npx jest --colors',
  },
];

console.log('\n======================================================');
console.log('🚀 [AUTONOMOUS PIPELINE] Doğrulama Süreci Başlatıldı...');
console.log('======================================================\n');

let hasFailure = false;
const results = [];

for (const step of steps) {
  console.log(`⏳ Çalıştırılıyor: ${step.name}...`);
  const startTime = Date.now();
  try {
    execSync(step.cmd, {
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`✅ [BAŞARILI] ${step.name} (${duration}s)`);
    results.push({ name: step.name, status: 'PASSED', duration: `${duration}s` });
  } catch (error) {
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.error(`\n❌ [BAŞARISIZ] ${step.name} (${duration}s)`);
    console.error('------------------------------------------------------');
    console.error('🔴 HATA DETAYLARI:');
    if (error.stdout) console.error(error.stdout.toString());
    if (error.stderr) console.error(error.stderr.toString());
    console.error('------------------------------------------------------\n');
    results.push({ name: step.name, status: 'FAILED', duration: `${duration}s` });
    hasFailure = true;
    break;
  }
}

console.log('\n======================================================');
console.log('📊 PIPELINE SONUÇ RAPORU:');
console.table(results);
console.log('======================================================');

if (hasFailure) {
  console.error('\n🚨 [DURUM: BAŞARISIZ] Kodda hatalar var! Lütfen yukarıdaki hata loglarına göre kodu düzeltip tekrar çalıştırın.\n');
  process.exit(1);
} else {
  console.log('\n🎉 [DURUM: BAŞARILI] Tüm kontroller ve testler geçti! Kod commit ve push için hazır.\n');
  process.exit(0);
}
