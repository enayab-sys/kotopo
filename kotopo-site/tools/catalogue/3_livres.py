import json, re, sys, collections
R=json.load(open(sys.argv[1])); names={int(k):v for k,v in R["names"].items()}
TYPE=re.compile(r'^(L\.[123]|M|K|C|G\.[12]|D\.[123]|CON)$')
COTE=re.compile(r'^(L\.[123]|M|K|C|G\.[12]|D\.[123]|CON)\s+([A-ZÄÖÜ]{2,4})(?:\s+(\S{2,4}))?$')
out=[]; seen=set(); skipped=collections.Counter()
for s,n,r in R["rows"]:
    nm=names.get(s,"")
    if "SUPPRIMEE" in nm or s==32: skipped["supprimée/total"]+=1; continue
    if s==33:
        author,title,cote=r.get("A",""),r.get("B",""),r.get("C","")
        if author=="AUTEUR": continue
        lang=""; typ=""
    else:
        author=r.get("B",""); title=r.get("C",""); lang=r.get("D",""); typ=r.get("A","")
        cote=next((r[k] for k in "FE" if k in r and COTE.match(r[k])),"")
        if not cote:
            joined=" ".join(r.get(k,"") for k in "EF").split()
            m=COTE.match(" ".join(joined[-3:])) if joined else None
            cote=m.group(0) if m else ""
    m=COTE.match(cote)
    if m:
        typ=typ if TYPE.match(typ) else m.group(1)
        lang=lang if re.fullmatch(r'[A-ZÄÖÜ]{2,4}',lang) else m.group(2)
    if not TYPE.match(typ): typ=""
    author=re.sub(r'^\d{3}\s+','',author).strip(" ,;")
    title=title.strip(" ,;")
    if not title or title in ("TITRE/SOUS-TITRE",):
        skipped["sans titre"]+=1; continue
    if not re.fullmatch(r'[A-ZÄÖÜ]{2,4}',lang): lang=""
    key=(typ,author.lower(),title.lower(),cote)
    if key in seen: skipped["doublon exact"]+=1; continue
    seen.add(key)
    out.append([typ,author,title,lang,cote])
out.sort(key=lambda x:(x[0],x[2].lower()))
json.dump(out,open(sys.argv[2],"w"),ensure_ascii=False,separators=(",",":"))
print(len(out),dict(skipped))
print(collections.Counter(x[0] for x in out).most_common())
print(collections.Counter(x[3] for x in out if x[0].startswith(("L","M","D","K"))).most_common(60))
import random; random.seed(3)
for x in random.sample(out,15): print(x)
