import fs from 'fs';
if (!fs.existsSync('dist')) fs.mkdirSync('dist');
fs.writeFileSync('dist/package.json', JSON.stringify({ type: 'module' }));
console.log('Created dist/package.json for ES module support');
