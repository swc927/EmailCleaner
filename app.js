/* Email Cleaner by SWC */
(function(){
  const inputEl = document.getElementById('input');
  const outputEl = document.getElementById('output');
  const countEl = document.getElementById('count');

  const lowercaseEl = document.getElementById('lowercase');
  const removeEmptyEl = document.getElementById('removeEmpty');
  const removeDuplicatesEl = document.getElementById('removeDuplicates');
  const stripGmailPlusEl = document.getElementById('stripGmailPlus');
  const collapseGmailDotsEl = document.getElementById('collapseGmailDots');
  const keepInvalidEl = document.getElementById('keepInvalid');

  const cleanBtn = document.getElementById('cleanBtn');
  const copyBtn = document.getElementById('copyBtn');
  const csvBtn = document.getElementById('downloadCsvBtn');
  const xlsBtn = document.getElementById('downloadXlsBtn');
  const resetBtn = document.getElementById('resetBtn');

  // Simple pragmatic email regex. We are not doing full RFC as it is impractical for cleaning.
  const emailRegex = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/;

  function extractEmail(line){
    const m = String(line).match(emailRegex);
    return m ? m[0] : '';
  }

  function normaliseEmail(email, opts){
    if(!email) return '';
    let e = String(email);
    if(opts.lowercase) e = e.toLowerCase();

    const at = e.indexOf('@');
    if(at === -1) return e;

    let local = e.slice(0, at);
    let domain = e.slice(at + 1);

    const domainLc = domain.toLowerCase();

    const isGmail = domainLc === 'gmail.com' || domainLc === 'googlemail.com';

    if(isGmail){
      if(opts.stripGmailPlus){
        const plus = local.indexOf('+');
        if(plus !== -1) local = local.slice(0, plus);
      }
      if(opts.collapseGmailDots){
        local = local.replace(/\./g, '');
      }
      domain = 'gmail.com'; // normalise googlemail
    }

    return local + '@' + domain;
  }

  function clean(){
    const lines = (inputEl.value || '').split(/\r?\n/);

    let out = [];
    for(const raw of lines){
      const t = raw.trim();
      if(removeEmptyEl.checked && t === '') continue;

      const found = extractEmail(t);
      if(!found){
        if(keepInvalidEl.checked){
          // keep original line if user wants to keep invalids
          out.push(t);
        }
        continue;
      }

      const normal = normaliseEmail(found, {
        lowercase: lowercaseEl.checked,
        stripGmailPlus: stripGmailPlusEl.checked,
        collapseGmailDots: collapseGmailDotsEl.checked
      });

      // if keepInvalid is on and we changed nothing, still push
      if(normal){
        out.push(normal);
      }
    }

    if(removeDuplicatesEl.checked){
      const seen = new Set();
      out = out.filter(x => {
        const key = x;
        if(seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    }

    outputEl.value = out.join('\n');
    countEl.textContent = String(out.length);
  }

  function downloadBlob(filename, mime, data){
    const blob = new Blob([data], {type: mime});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function toCsvLines(lines){
    const header = 'Email';
    const rows = lines.map(v => '"' + v.replace(/"/g,'""') + '"');
    return [header].concat(rows).join('\r\n');
  }

  function toExcelHtml(lines){
    const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const rows = lines.map(v => '<tr><td>' + esc(v) + '</td></tr>').join('');
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>
      <table border="1"><thead><tr><th>Email</th></tr></thead><tbody>${rows}</tbody></table>
    </body></html>`;
    return html;
  }

  cleanBtn.addEventListener('click', clean);

  copyBtn.addEventListener('click', () => {
    outputEl.select();
    document.execCommand('copy');
    copyBtn.textContent = 'Copied';
    setTimeout(() => copyBtn.textContent = 'Copy', 800);
  });

  csvBtn.addEventListener('click', () => {
    const lines = outputEl.value.split(/\r?\n/).filter(Boolean);
    const csv = toCsvLines(lines);
    downloadBlob('emails.csv', 'text/csv;charset=utf-8', csv);
  });

  xlsBtn.addEventListener('click', () => {
    const lines = outputEl.value.split(/\r?\n/).filter(Boolean);
    const html = toExcelHtml(lines);
    downloadBlob('emails.xls', 'application/vnd.ms-excel', html);
  });

  resetBtn.addEventListener('click', () => {
    inputEl.value = '';
    outputEl.value = '';
    countEl.textContent = '0';
  });

  [lowercaseEl, removeEmptyEl, removeDuplicatesEl, stripGmailPlusEl, collapseGmailDotsEl, keepInvalidEl]
    .forEach(el => el.addEventListener('change', clean));
})();
// Save as TXT
;(() => {
  const field = id => document.getElementById(id);
  const control = field('toolExtra');
  control.addEventListener('click', () => {
    const value = field('output').value;
    if (!value.trim()) return field('output').focus();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([value], {type: 'text/plain;charset=utf-8'}));
    a.download = 'emails.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  });
})();
