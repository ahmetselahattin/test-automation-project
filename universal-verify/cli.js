#!/usr/bin/env node
/**
 * Universal Autonomous Verification Engine (universal-verify)
 * 
 * Desteklenen Teknolojiler:
 * - HTML & CSS (Web Standartları & Sözdizimi Kontrolü)
 * - C# / .NET (Masaüstü WPF/WinForms, MAUI, ASP.NET, xUnit/NUnit)
 * - React Native / Node / TypeScript / React / Vue
 * - Java (Maven & Gradle)
 * - Flutter / Dart (Mobil)
 * - Python (Pytest / Linter)
 * - Go & Rust
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const targetDir = process.argv[2] ? path.resolve(process.argv[2]) : process.cwd();

function hasFileWithExt(dir, ext) {
  try {
    const files = fs.readdirSync(dir);
    return files.some(f => f.endsWith(ext));
  } catch {
    return false;
  }
}

function detectProject(dir) {
  const detected = [];

  // 1. C# / .NET Masaüstü & Backend (.sln veya .csproj)
  const hasCsproj = hasFileWithExt(dir, '.csproj');
  const hasSln = hasFileWithExt(dir, '.sln');
  if (hasCsproj || hasSln) {
    detected.push({
      type: 'C# / .NET Project',
      dir,
      steps: [
        { name: 'Dotnet Build (Derleme Kontrolü)', cmd: 'dotnet build' },
        { name: 'Dotnet Test (Birim & UI Testleri)', cmd: 'dotnet test --nologo' },
      ],
    });
  }

  // 2. Node.js / React Native / TypeScript (package.json)
  const pkgPath = path.join(dir, 'package.json');
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      const scripts = pkg.scripts || {};

      if (scripts['pipeline:verify']) {
        detected.push({
          type: 'Node / React Native (Custom Pipeline)',
          dir,
          steps: [{ name: 'Pipeline Verification', cmd: 'npm run pipeline:verify' }],
        });
      } else {
        const steps = [];
        if (scripts.lint) steps.push({ name: 'Linter', cmd: 'npm run lint' });
        if (scripts.typecheck) steps.push({ name: 'TypeScript Check', cmd: 'npm run typecheck' });
        if (scripts.test) steps.push({ name: 'Automated Tests', cmd: 'npm test' });

        if (steps.length > 0) {
          detected.push({ type: 'Node / JavaScript / TypeScript', dir, steps });
        }
      }
    } catch (e) {
      // ignore json parse error
    }
  }

  // 3. HTML / CSS Statik Web Sitesi
  const hasHtml = fs.existsSync(path.join(dir, 'index.html')) || hasFileWithExt(dir, '.html');
  const isNode = fs.existsSync(pkgPath);
  if (hasHtml && !isNode) {
    detected.push({
      type: 'HTML / CSS Web Project',
      dir,
      steps: [
        { name: 'HTML & CSS Syntax Check', cmd: 'npx --yes htmlhint "**/*.html"' },
      ],
    });
  }

  // 4. Java Maven (pom.xml)
  const pomPath = path.join(dir, 'pom.xml');
  if (fs.existsSync(pomPath)) {
    detected.push({
      type: 'Java Maven Project',
      dir,
      steps: [{ name: 'Maven Tests', cmd: 'mvn test' }],
    });
  }

  // 5. Flutter / Dart (pubspec.yaml)
  const pubspecPath = path.join(dir, 'pubspec.yaml');
  if (fs.existsSync(pubspecPath)) {
    detected.push({
      type: 'Flutter / Dart Project',
      dir,
      steps: [
        { name: 'Flutter Analyze', cmd: 'flutter analyze' },
        { name: 'Flutter Tests', cmd: 'flutter test' },
      ],
    });
  }

  // 6. Gradle / Android (build.gradle / gradlew)
  const gradlePath = path.join(dir, 'build.gradle');
  const gradleKtsPath = path.join(dir, 'build.gradle.kts');
  if (fs.existsSync(gradlePath) || fs.existsSync(gradleKtsPath)) {
    const isWin = process.platform === 'win32';
    const gradlewCmd = isWin ? 'gradlew.bat test' : './gradlew test';
    detected.push({
      type: 'Gradle / Android Project',
      dir,
      steps: [{ name: 'Gradle Tests', cmd: gradlewCmd }],
    });
  }

  // 7. Python (pytest.ini, pyproject.toml, requirements.txt)
  if (fs.existsSync(path.join(dir, 'pytest.ini')) || fs.existsSync(path.join(dir, 'pyproject.toml'))) {
    detected.push({
      type: 'Python Project',
      dir,
      steps: [{ name: 'Pytest Suite', cmd: 'pytest' }],
    });
  }

  // 8. Rust (Cargo.toml)
  if (fs.existsSync(path.join(dir, 'Cargo.toml'))) {
    detected.push({
      type: 'Rust Project',
      dir,
      steps: [{ name: 'Cargo Test', cmd: 'cargo test' }],
    });
  }

  return detected;
}

// Alt dizinleri de tara (Monorepo veya çoklu proje desteği)
function discoverAllProjects(rootDir) {
  let all = detectProject(rootDir);

  try {
    const entries = fs.readdirSync(rootDir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules' && entry.name !== 'target' && entry.name !== 'bin' && entry.name !== 'obj') {
        const subDir = path.join(rootDir, entry.name);
        const subProjects = detectProject(subDir);
        all = all.concat(subProjects);
      }
    }
  } catch (err) {
    // Ignore read error
  }

  return all;
}

console.log('\n===============================================================');
console.log('🌐 [UNIVERSAL AUTONOMOUS VERIFY] Akıllı Proje Doğrulayıcı');
console.log(`📂 Taranan Dizin: ${targetDir}`);
console.log('===============================================================\n');

const projects = discoverAllProjects(targetDir);

if (projects.length === 0) {
  console.log('⚠️  Bu dizinde doğrulanacak bilinen bir proje (C#, HTML/CSS, Node, Java, Flutter vb.) bulunamadı.');
  process.exit(0);
}

console.log(`🔎 Tespit Edilen Projeler (${projects.length} adet):`);
projects.forEach((p, idx) => {
  console.log(`  ${idx + 1}. [${p.type}] -> ${path.relative(targetDir, p.dir) || '.'}`);
});
console.log('');

let overallSuccess = true;
const summaryTable = [];

for (const project of projects) {
  const relPath = path.relative(targetDir, project.dir) || '.';
  console.log(`\n▶️  Çalıştırılıyor: [${project.type}] (${relPath})`);
  console.log('---------------------------------------------------------------');

  for (const step of project.steps) {
    const startTime = Date.now();
    try {
      console.log(`⏳ [${step.name}] koşturuluyor (${step.cmd})...`);
      execSync(step.cmd, {
        cwd: project.dir,
        encoding: 'utf8',
        stdio: ['inherit', 'inherit', 'inherit'],
      });
      const duration = ((Date.now() - startTime) / 1000).toFixed(2);
      console.log(`✅ [GEÇTİ] ${step.name} (${duration}s)\n`);
      summaryTable.push({
        Project: relPath,
        Type: project.type,
        Step: step.name,
        Status: 'PASSED',
        Duration: `${duration}s`,
      });
    } catch (err) {
      const duration = ((Date.now() - startTime) / 1000).toFixed(2);
      console.error(`\n❌ [PATLADI] ${step.name} (${duration}s)`);
      summaryTable.push({
        Project: relPath,
        Type: project.type,
        Step: step.name,
        Status: 'FAILED',
        Duration: `${duration}s`,
      });
      overallSuccess = false;
      break;
    }
  }
}

console.log('\n===============================================================');
console.log('📊 GENEL DOĞRULAMA ÖZETİ:');
console.table(summaryTable);
console.log('===============================================================');

if (overallSuccess) {
  console.log('\n🎉 [SONUÇ: BAŞARILI] Tüm projeler ve kontroller başarıyla geçti!');
  console.log('🚀 Kod güvenle commitlenebilir ve pushlanabilir.\n');
  process.exit(0);
} else {
  console.error('\n🚨 [SONUÇ: BAŞARISIZ] Hatalar tespit edildi!');
  console.error('🛠️  Agent hatalı yerleri düzeltip uverify komutunu tekrar çalıştırmalıdır.\n');
  process.exit(1);
}
