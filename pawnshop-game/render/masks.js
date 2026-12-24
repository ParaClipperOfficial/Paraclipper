// Haalt elke vorm van elk voorwerp los uit de tekening, als masker voor de 3D-render. Gebruik: node masks.js <uitmap> [ids]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), out = process.argv[2], only = (process.argv[3] || '').split(',').filter(Boolean), N = 384;
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto('file://' + path.resolve(__dirname, process.env.WEB || '../web', 'index.html')); await p.evaluate(() => { for (const k in bagArt) ITEMS['tas-' + k] = { svg: BAGSVG[k], cat: 'bagage' }; return document.fonts.ready; });
  const ids = only.length ? only : await p.evaluate(() => Object.keys(ITEMS)); fs.mkdirSync(out, { recursive: true });
  for (const id of ids) {
    const r = await p.evaluate(async ([id, N]) => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); document.body.append(svg);
      const F = FIT[id], fit = s => F ? `<g transform="translate(${F[0]} ${F[1]}) scale(${F[2]})">${s}</g>` : s; svg.innerHTML = fit(ITEMS[id].svg.replace(/ class="[^"]*"/g, ''));
      const shapes = [...svg.querySelectorAll('path,circle,rect,ellipse,text')], cols = [], c = document.createElement('canvas'); c.width = N; c.height = N * shapes.length; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
      for (const [i, s] of shapes.entries()) {
        const line = s.getAttribute('fill') === 'none', col = s.getAttribute(line ? 'stroke' : 'fill') || '#000000', kids = [...shapes]; cols.push({ c: col, line, w: +s.getAttribute('stroke-width') || 0 });
        const cp = svg.cloneNode(true), all = [...cp.querySelectorAll('path,circle,rect,ellipse,text')]; all.forEach((e, k) => { if (k !== i) e.remove(); else { e.setAttribute(line ? 'stroke' : 'fill', '#fff'); if (!line) e.removeAttribute('stroke'); } });
        const im = new Image(); im.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${N}" height="${N}" viewBox="-6 -6 112 112">${cp.innerHTML}</svg>`); await im.decode(); g.drawImage(im, 0, i * N);
      }
      svg.remove(); return { cat: ITEMS[id].cat, cols, png: c.toDataURL('image/png').slice(22) };
    }, [id, N]);
    fs.writeFileSync(`${out}/${id}.png`, Buffer.from(r.png, 'base64')); fs.writeFileSync(`${out}/${id}.json`, JSON.stringify({ cat: r.cat, cols: r.cols }));
  }
  await b.close(); console.log(ids.length + ' maskers');
})();
