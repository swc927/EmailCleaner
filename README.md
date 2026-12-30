# Email Cleaner by SWC

Paste a messy list and get a clean email list. Options include lowercasing, removing empty rows, removing duplicates, and Gmail friendly normalisation that strips plus tags and collapses dots. Export to CSV or Excel. Everything runs in your browser.

## Quick start
1. Open `index.html` in a browser.
2. Paste lines. The tool extracts the first email address on each line.
3. Toggle cleaning options.
4. Press Clean emails, then Copy or Download.

## Notes
- Email validation uses a pragmatic regex, not full RFC. Good enough for operations.
- Gmail normalisation applies only to gmail.com and googlemail.com to avoid altering other domains.
- Excel download is an HTML table that opens in Excel, so you avoid heavy libraries.
- No data leaves your browser.

## Tool update

Export cleaned emails as a plain text list for reuse.
