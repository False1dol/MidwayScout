import re,json
def kv1(path):
    s=open(path,encoding='utf-8-sig',errors='replace').read()
    tok=re.compile(r'//[^\n]*|"((?:\\.|[^"\\])*)"|([{}])|(\[[^\]\n]*\])|([^\s{}"]+)')
    toks=[]
    for m in tok.finditer(s):
        if m.group(0).startswith('//'): continue
        if m.group(2): toks.append((m.group(2),1))
        elif m.group(3): continue
        elif m.group(1) is not None: toks.append((m.group(1),0))
        else: toks.append((m.group(4),0))
    i=0
    def obj():
        nonlocal i
        d={}
        while i<len(toks):
            t,b=toks[i];i+=1
            if b and t=='}': return d
            if b: continue
            if i>=len(toks): break
            v,b2=toks[i];i+=1
            if b2 and v=='{':
                o=obj()
                if isinstance(d.get(t),dict): 
                    d[t].update(o)
                else: d[t]=o
            elif b2: return d
            else: d[t]=v
        return d
    return obj()
def kv3(path):
    s=open(path,encoding='utf-8-sig').read(); s=re.sub(r'<!--.*?-->','',s,flags=re.S)
    tok=re.compile(r'//[^\n]*|/\*.*?\*/|"((?:\\.|[^"\\])*)"|([{}\[\]=,])|([^\s{}\[\]=,"]+)',re.S)
    T=[]
    for m in tok.finditer(s):
        if m.group(0).startswith(('//','/*')): continue
        if m.group(2): T.append(('p',m.group(2)))
        elif m.group(1) is not None: T.append(('s',m.group(1)))
        else: T.append(('w',m.group(3)))
    i=0
    def val():
        nonlocal i
        k,v=T[i];i+=1
        if k=='p' and v=='{':
            d={}
            while T[i]!=('p','}'):
                if T[i]==('p',','): i+=1;continue
                key=T[i][1];i+=1
                assert T[i]==('p','='),(key,T[i-3:i+3]);i+=1
                d[key]=val()
            i+=1;return d
        if k=='p' and v=='[':
            a=[]
            while T[i]!=('p',']'):
                if T[i]==('p',','): i+=1;continue
                a.append(val())
            i+=1;return a
        if k=='w':
            if v.endswith(':') : return val()
            if v in('true','false'): return v=='true'
            try: return float(v) if '.' in v else int(v)
            except: return v
        return v
    return val()
def loc(path):
    d=kv1(path); d=d.get('lang',d); t=d.get('Tokens',d)
    return {k.lower():v for k,v in t.items()}
