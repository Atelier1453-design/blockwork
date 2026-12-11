#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""tools/nutri_db.txt（食品成分表の中身）を app.html の NUTRI_DB_TXT に埋め込む。
使い方:  python3 tools/embed_nutri.py   （そのあと python3 tools/embed_blockwork.py で文法チェックもできる）
"""
import io, json, os, re, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
app_p = os.path.join(root, "app.html")
app = io.open(app_p, encoding="utf-8").read()
txt = io.open(os.path.join(root, "tools", "nutri_db.txt"), encoding="utf-8").read()
s = "/*NUTRI_DB_BEGIN*/var NUTRI_DB_TXT = " + json.dumps(txt, ensure_ascii=False).replace("</", "<\\/") + ";/*NUTRI_DB_END*/"
m = re.search(r"/\*NUTRI_DB_BEGIN\*/[\s\S]*?/\*NUTRI_DB_END\*/", app)
if not m:
    sys.exit("NUTRI_DB_BEGIN が app.html に見つかりません")
app = app[:m.start()] + s + app[m.end():]
io.open(app_p, "w", encoding="utf-8").write(app)
print("embedded nutri: %d lines" % txt.count("\n"))
