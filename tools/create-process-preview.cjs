const fs=require('node:fs');
const path=require('node:path');
// Preview the actual portfolio so the shared animated terrain stays visible.
fs.writeFileSync(path.join(__dirname,'../public/portfolio/process-preview.html'),`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0;url=index.html#scene-3"><title>Creative process — Portfolio</title></head><body><a href="index.html#scene-3">View the creative process in the portfolio</a></body></html>`);
console.log('Process preview now opens the portfolio with its live terrain.');
