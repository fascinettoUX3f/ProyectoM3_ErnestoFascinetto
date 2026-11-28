const { spawnSync } = require('node:child_process');

const result = spawnSync('npx', ['vercel', 'dev'], { stdio: 'inherit' });
if (result.error) {
  console.error(result.error.message);
}
process.exitCode = result.status ?? 1;
