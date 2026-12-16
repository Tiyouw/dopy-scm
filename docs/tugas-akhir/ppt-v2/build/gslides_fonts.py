"""Google Slides maps 'Plus Jakarta Sans' to Arial when it imports a .pptx. This sets every text run of a
converted presentation (shapes and table cells) back to Plus Jakarta Sans, keeping bold/size/colour.

Usage (from D:\\Claude\\Everything):
  "$ENOWX_BIN" creds use google-tiyo -- python dopy-scm/docs/tugas-akhir/ppt-v2/build/gslides_fonts.py PRESENTATION_ID
"""
import json
import subprocess
import sys

GAPI = ['python', 'tools/google/gapi']
pid = sys.argv[1]


def gapi(*args, data=None):
    cmd = GAPI + list(args)
    if data is not None:
        cmd += ['-d', '-']
    r = subprocess.run(cmd, input=json.dumps(data) if data is not None else None, capture_output=True, text=True, encoding='utf-8')
    if r.returncode:
        raise SystemExit(r.stderr or r.stdout)
    return json.loads(r.stdout)


pres = gapi('get', f'slides:v1/presentations/{pid}')
reqs = []


def runs(oid, text, cell=None):
    for t in text.get('textElements', []):
        tr = t.get('textRun')
        if not tr or not tr.get('content', '').strip(chr(10)):
            continue
        bold = tr.get('style', {}).get('bold', False)
        r = {'objectId': oid, 'textRange': {'type': 'FIXED_RANGE', 'startIndex': t.get('startIndex', 0), 'endIndex': t['endIndex']},
             'style': {'weightedFontFamily': {'fontFamily': 'Plus Jakarta Sans', 'weight': 700 if bold else 400}, 'bold': bold},
             'fields': 'weightedFontFamily,bold'}
        if cell:
            r['cellLocation'] = cell
        reqs.append({'updateTextStyle': r})


for sl in pres['slides']:
    for el in sl.get('pageElements', []):
        oid = el['objectId']
        if el.get('shape', {}).get('text'):
            runs(oid, el['shape']['text'])
        if 'table' in el:
            for ri, row in enumerate(el['table'].get('tableRows', [])):
                for ci, cell in enumerate(row.get('tableCells', [])):
                    if cell.get('text'):
                        runs(oid, cell['text'], {'rowIndex': ri, 'columnIndex': ci})
for i in range(0, len(reqs), 400):
    gapi('post', f'slides:v1/presentations/{pid}:batchUpdate', data={'requests': reqs[i:i + 400]})
print(f'{len(reqs)} text ranges set to Plus Jakarta Sans')
