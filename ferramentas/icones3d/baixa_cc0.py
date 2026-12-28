import json,sys,os,urllib.request,concurrent.futures as cf
R,DEST=sys.argv[1],sys.argv[2]
def pega(u):
    r=urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}); return urllib.request.urlopen(r,timeout=60).read()
def um(id):
    try:
        f=json.loads(pega('https://api.polyhaven.com/files/'+id)); b=f['blend'][R]['blend'] if R in f['blend'] else f['blend']['1k']['blend']; L=[(id+'.blend',b['url'])]+[(k,v['url']) for k,v in b['include'].items()]
        for n,u in L:
            n=os.path.normpath(n); assert not n.startswith(('..','/')); p=os.path.join(DEST,id,n); os.makedirs(os.path.dirname(p),exist_ok=True)
            if not os.path.exists(p): open(p,'wb').write(pega(u))
        return id,'ok',len(L)
    except Exception as e: return id,'ERRO',repr(e)[:120]
with cf.ThreadPoolExecutor(8) as ex:
    for r in ex.map(um,sys.argv[3:]): print(*r)
