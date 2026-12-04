"""Checks jurnal-draft.md: abstract length, keywords, and that in-text citations and the reference list match
and every reference comes from referensi.md."""
import re
from pathlib import Path
H = Path(__file__).parent
s = (H / 'jurnal-draft.md').read_text(encoding='utf-8')
front, body = s.split('---BODY---')
for k in ['ABSTRACT_EN', 'ABSTRAK_ID']:
    print(k, len(re.search(k + r': (.*)', front).group(1).split()), 'kata')
for k in ['KEYWORDS_EN', 'KATAKUNCI_ID']:
    print(k, len(re.search(k + r': (.*)', front).group(1).split(';')), 'kata kunci')
main, refs = body.split('# DAFTAR RUJUKAN')
refkeys = {}
for r in [l[2:] for l in refs.strip().splitlines() if l.startswith('- ')]:
    m = re.match(r'(.+?)\((\d{4})\)', r)
    refkeys[(m.group(1).split(',')[0].strip(), m.group(2))] = r
cites = set()
for grp in re.findall(r'\(([^()]*?\d{4}[a-z]?)\)', main):
    for part in grp.split(';'):
        m = re.search(r'([A-ZÀ-Ž][\wÀ-ž\-]+)[^;]*?(\d{4})', part.strip())
        if m:
            cites.add((m.group(1), m.group(2)))
for m in re.finditer(r'([A-ZÀ-Ž][\wÀ-ž\-]+)(?: et al\.| & [A-ZÀ-Ž][\wÀ-ž\-]+)? \((\d{4})\)', main):
    cites.add((m.group(1), m.group(2)))
cites = {c for c in cites if c[0] not in ('Tabel', 'Gambar', 'MAPE', 'Desember', 'Des')}
print('rujukan', len(refkeys), '| dikutip', len(cites))
print('dikutip tapi tidak di daftar:', sorted(c for c in cites if c not in refkeys))
print('di daftar tapi tidak dikutip:', sorted(k for k in refkeys if k not in cites))
ok = set(re.findall(r'https://doi.org/\S+', (H / 'referensi.md').read_text(encoding='utf-8')))
print('DOI di luar referensi.md:', [x for x in re.findall(r'https://doi.org/\S+', refs) if x not in ok])
