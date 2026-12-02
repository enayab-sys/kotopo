import json, re, sys, collections
P=json.load(open(sys.argv[1]))
INT=re.compile(r'\d+$')
def chunks(ws):
    out=[]
    for w in ws:
        if out and w[0]-out[-1][1] < 7: out[-1]=[out[-1][0],w[1],out[-1][2]+" "+w[2],out[-1][3]+[w]]
        else: out.append([w[0],w[1],w[2],[w]])
    return out
rows=collections.OrderedDict(); sid=0; seen=set(); names={}; orph=collections.Counter()
for p in P[1:]:
    L=p["lines"]
    if not L: continue
    head=L[0]
    if not all(re.fullmatch(r'[A-H]',w[2]) for w in head): continue
    foot=None
    for l in L[::-1]:
        if any(re.fullmatch(r'\d+/179',w[2]) for w in l): foot=l;break
    body=[l for l in L[1:] if l is not foot]
    # row-number column: right edge mode of leading integers left of the first header letter
    ends=collections.Counter(l[0][1] for l in body if INT.fullmatch(l[0][2]) and l[0][1]<head[0][0])
    rend=ends.most_common(1)[0][0] if ends else -99
    def isrn(l): return INT.fullmatch(l[0][2]) and abs(l[0][1]-rend)<=3 and l[0][0]<head[0][0]
    letters=set(w[2] for w in head)
    firstrow=next((int(l[0][2]) for l in body if isrn(l)),999)
    if firstrow<=6 and (letters & seen): sid+=1; seen=set()
    seen|=letters
    if foot: names[sid]=" ".join(w[2] for w in foot if not re.fullmatch(r'\d+/179',w[2]))
    # chunk starts histogram to find column left edges
    parsed=[]
    for l in body:
        rn=None; ws=l
        if isrn(l): rn=int(l[0][2]); ws=l[1:]
        parsed.append((rn,chunks(ws)))
    hist=collections.Counter(c[0] for _,cs in parsed for c in cs)
    centers=[(w[2],(w[0]+w[1])/2) for w in head]
    starts=[]; prevc=rend
    for i,(n,c) in enumerate(centers):
        cand=[(k,v) for k,v in hist.items() if prevc< k <=c+2]
        if cand:
            best=max(cand,key=lambda kv:(sum(v for k2,v in hist.items() if abs(k2-kv[0])<=2), -kv[0]))
            # earliest x within that cluster
            s=min(k for k in hist if abs(k-best[0])<=2)
        else: s=(prevc+c)/2
        starts.append((n,s)); prevc=c
    def col(x):
        n=starts[0][0]
        for nm,s in starts:
            if x>=s-3: n=nm
        return n
    cur=None
    for rn,cs in parsed:
        if rn is not None: cur=(sid,rn)
        elif cur is None: orph[p["page"]]+=1; continue
        r=rows.setdefault(cur,{})
        for c in cs:
            for w in c[3]:
                k=col(w[0]); r[k]=(r.get(k,"")+" "+w[2]).strip()
json.dump({"names":names,"rows":[[s,n,r] for (s,n),r in rows.items() if n>5]},open(sys.argv[2],"w"),ensure_ascii=False)
print("rows",sum(1 for k in rows if k[1]>5),"orph",sum(orph.values()),orph.most_common(5))
