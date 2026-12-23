#!/usr/bin/env python3
"""لیست فایل‌های sw.js (PRECACHE) را از روی پوشه‌ی پروژه دوباره می‌سازد تا برنامه بعد از اولین اجرا آفلاین هم بالا بیاید.
اجرا از ریشه‌ی پروژه:   python3 tools/update-sw.py
هر بار نسخه‌ی کش (dani-vN) هم یکی بالا می‌رود تا فایل‌های قدیمی پاک شوند."""
import os,re,json,hashlib
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
files=['./']
for d,dirs,fs in os.walk(root):
    dirs[:]=[x for x in dirs if x not in ('tools','.git','docs','.github','android-shell','dist','tests','windows-shell','node_modules')]
    for f in fs:
        rel=os.path.relpath(os.path.join(d,f),root).replace(os.sep,'/')
        if rel in ('sw.js','.nojekyll','update.html') or rel.endswith(('.txt','.md','.bat','.command','.sh','.yml','.py')): continue
        files.append(rel)
files=sorted(set(files),key=lambda x:(x!='./',x!='index.html',x))

# v267: اثرانگشت فایل‌های برنامه (برای «هشدار آپلود ناقص»): برنامه بعد از هر نسخه یک بار فایل‌های سایت را با این اثرانگشت‌ها می‌سنجد
def _fh(rel):
    return hashlib.sha1(open(os.path.join(root,rel),'rb').read()).hexdigest()[:8]
_h=open(os.path.join(root,'index.html'),encoding='utf-8').read()
_ks=['index.html']+sorted(set(m.split('?')[0] for m in re.findall(r'(?:src|href)="([^"]*\?v=[^"]*)"',_h) if os.path.exists(os.path.join(root,m.split('?')[0]))))
FH={k:_fh(k) for k in _ks}
p=os.path.join(root,'sw.js'); s=open(p,encoding='utf-8').read()
s=re.sub(r"const PRECACHE=\[.*?\];","const PRECACHE="+json.dumps(files,ensure_ascii=False)+";",s,count=1,flags=re.S)
s=re.sub(r"const FILEHASH=\{.*?\};",lambda m:"const FILEHASH="+json.dumps(FH,ensure_ascii=False,separators=(',',':'))+";",s,count=1,flags=re.S)
s=re.sub(r"const VERSION='dani-v(\d+)'",lambda m:"const VERSION='dani-v%d'"%(int(m.group(1))+1),s,count=1)
open(p,'w',encoding='utf-8').write(s); print(len(files),'فایل در PRECACHE؛ نسخه‌ی کش بالا رفت')
