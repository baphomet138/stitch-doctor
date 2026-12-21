// Loads the pattern-checking core out of index.html so it can be tested with plain Node.
const fs = require('fs');
const path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = html.indexOf('// ==CORE-START==');
const end = html.indexOf('// ==CORE-END==');
if (start < 0 || end < 0) throw new Error('core markers not found in index.html');
const src = html.slice(start, end) + '\nmodule.exports = SD;';
const m = { exports: {} };
new Function('module', 'exports', src)(m, m.exports);
module.exports = m.exports;
