import re, sys, json, html, collections
src=open(sys.argv[1],encoding='utf-8').read()
pages=re.findall(r'<page[^>]*>(.*?)</page>',src,re.S)
W=re.compile(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>')
out=[]
for pi,pg in enumerate(pages,1):
    ws=[(float(a),float(b),float(c),float(d),html.unescape(t)) for a,b,c,d,t in W.findall(pg)]
    lines=collections.OrderedDict()
    for w in sorted(ws,key=lambda w:(round(w[1]),w[0])):
        k=None
        for y in lines:
            if abs(y-w[1])<2.5: k=y;break
        lines.setdefault(k if k is not None else w[1],[]).append(w)
    out.append({"page":pi,"lines":[[ (round(w[0]),round(w[2]),w[4]) for w in sorted(l)] for y,l in lines.items()]})
json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False)
