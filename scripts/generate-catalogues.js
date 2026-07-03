const fs = require('fs').promises;
const path = require('path');

async function generate() {
  const dir = path.join(__dirname, '..', 'catalogue');
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    const files = entries
      .filter(e => e.isFile())
      .map(e => e.name)
      .filter(name => /\.(pdf|zip|docx?|xlsx?|xls)$/i.test(name))
      .sort((a,b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));

    const outPath = path.join(dir, 'catalogues.json');
    await fs.writeFile(outPath, JSON.stringify(files, null, 2), 'utf8');
    console.log('Wrote', outPath, 'with', files.length, 'entries');
  } catch (err) {
    console.error('Error generating catalogues.json:', err);
    process.exitCode = 1;
  }
}

if (require.main === module) generate();
module.exports = generate;
