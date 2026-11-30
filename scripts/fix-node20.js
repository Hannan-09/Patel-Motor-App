const fs = require('fs');
const path = require('path');

try {
  // 1. Patch node_modules/expo/bin/cli
  const expoCliPath = path.join(__dirname, '..', 'node_modules', 'expo', 'bin', 'cli');
  if (fs.existsSync(expoCliPath)) {
    let content = fs.readFileSync(expoCliPath, 'utf8');
    if (!content.includes('fs.promises.glob')) {
      content = content.replace(
        "require('@expo/cli');",
        "const fs = require('fs');\nif (!fs.promises.glob) { fs.promises.glob = async function* () {}; }\nrequire('@expo/cli');"
      );
      fs.writeFileSync(expoCliPath, content, 'utf8');
    }
  }

  // 2. Patch TypeScriptProjectPrerequisite.js
  const tsPrereqPath = path.join(
    __dirname,
    '..',
    'node_modules',
    'expo',
    'node_modules',
    '@expo',
    'cli',
    'build',
    'src',
    'start',
    'doctor',
    'typescript',
    'TypeScriptProjectPrerequisite.js'
  );
  if (fs.existsSync(tsPrereqPath)) {
    let tsContent = fs.readFileSync(tsPrereqPath, 'utf8');
    if (!tsContent.includes("typeof _promises().default.glob !== 'function'")) {
      tsContent = tsContent.replace(
        "const signal = AbortSignal.timeout(5000);",
        "if (typeof _promises().default.glob !== 'function') return null;\n            const signal = AbortSignal.timeout(5000);"
      );
      fs.writeFileSync(tsPrereqPath, tsContent, 'utf8');
    }
  }
} catch (e) {
  // Silent ignore if paths not found
}
