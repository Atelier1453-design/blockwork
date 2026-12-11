# 日本食品標準成分表（八訂）増補2023年（文部科学省）の Excel から、
# 工房ノートの「食品成分表から選ぶ」に使う中身（tools/nutri_db.txt）を作る。
#   python3 tools/make_nutri.py ダウンロードした.xlsx
# 1行＝「食品番号|食品名|熱量kcal|たんぱく質|脂質|炭水化物|食塩相当量」（100g あたり）。
# Tr・(Tr) は 0、- は空（わからない）。（ ）つきの推定値は数として入れる。
import sys, re, openpyxl
wb = openpyxl.load_workbook(sys.argv[1], read_only=True, data_only=True)
ws = wb['表全体']
rows = list(ws.iter_rows(values_only=True))
ids = rows[11]
col = {k: ids.index(k) for k in ['ENERC_KCAL', 'PROT-', 'FAT-', 'CHOCDF-', 'NACL_EQ']}
def num(v):
    if v is None: return ''
    s = str(v).strip().replace('(', '').replace(')', '')
    if s in ('', '-', '*', '…'): return ''
    if s == 'Tr': return '0'
    try:
        f = float(s)
    except ValueError:
        return ''
    return ('%g' % f)
out = []
for r in rows[12:]:
    if not r or not r[1] or not r[3]: continue
    name = re.sub(r'\s+', ' ', str(r[3]).replace('　', ' ')).strip()
    out.append('|'.join([str(r[1]).strip(), name] + [num(r[col[k]]) for k in ['ENERC_KCAL', 'PROT-', 'FAT-', 'CHOCDF-', 'NACL_EQ']]))
open('tools/nutri_db.txt', 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print(len(out), 'items')
