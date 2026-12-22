"""Turns the text of the current smeexperts.in pages into structured data for the new pages."""
import json,re
D=json.load(open(__import__('os').path.join(__import__('os').path.dirname(__file__),'d.json')))
EMO=re.compile('[\U0001F000-\U0001FAFF\u2600-\u27BF\uFE0F\u200D\u202A-\u202E]+')
def tidy(s):
    s=EMO.sub('',s).strip()
    s=re.sub(r'(?<=[\dK%₹])\s*[–—-]\s*(?=[\d₹])',' to ',s)
    s=re.sub(r'\s+[–—]\s+(?=\d+%?$)',' to ',s)
    s=re.sub(r'\s*—\s*',', ',s); s=re.sub(r'\s+–\s+',': ',s).replace('–',' to ')
    s=s.replace('PAN India','Pan-India').replace('SMEExperts','SME Experts').replace('80IAC','80-IAC').replace('Lakhs','lakh').replace('lakhs','lakh').replace('Crore','crore')
    return s.strip()
CLAIM=re.compile(r'\d[\d,]*\+|High Approval Success')     # unverified volume claims stay out
SMALL='and or of for to in with the a an on by if from under through via your per no as at is are'.split()
KEEP=set('Google Facebook Instagram LinkedIn YouTube Amazon Flipkart India Indian Aadhaar Mudra Shishu Kishore Tarun Plus Startup Udyam Section January Partnership Zomato Swiggy Bronze Silver Gold Ministry Corporate Affairs Inter-Ministerial Board Ahmedabad Pan-India SME Experts Seed Fund Scheme Yojana'.split())
def sent(s):
    """Title Case label to sentence case, leaving names and acronyms alone."""
    out=[]
    for i,w in enumerate(s.split(' ')):
        core=re.sub(r'[^A-Za-z\-]','',w)
        parts=re.split(r'([/\-(])',w)
        def f(p): 
            c=re.sub(r'[^A-Za-z]','',p)
            return p.lower() if len(c)>1 and c[0].isupper() and c[1:].islower() and c not in KEEP else p
        out.append(w if i==0 or core in KEEP else ''.join(f(p) for p in parts))
    s=' '.join(out)
    for a,b in {'Pvt ltd':'Pvt Ltd','startup India':'Startup India','certificate of incorporation':'certificate of incorporation','Startup India certificate':'Startup India certificate','ministry of corporate affairs':'Ministry of Corporate Affairs','Pan-India support':'Pan-India support','inter-ministerial board':'Inter-Ministerial Board','digital signature':'digital signature'}.items(): s=s.replace(a,b)
    return s
def parse(slug):
    t,L=D[slug]; secs=[]
    for x in L:
        if x.startswith('#'): secs.append((tidy(x[3:]),[]))
        elif secs: secs[-1][1].append(tidy(x))
    o=dict(slug=slug,promise=secs[0][0],lead=' '.join(secs[0][1]),extra=[],why=[],faq=[])
    i=2
    while i<len(secs):
        h,b=secs[i]; H=h.upper(); n=secs[i+1] if i+1<len(secs) else None
        if H=='TIMELINE': o['time']=n[1][0]; i+=2; continue
        if re.match(r'FAQ',H):
            o['faq']=[(b[j],b[j+1]) for j in range(0,len(b)-1,2)]
        elif H.startswith('READY'): o['close']=(h,b[0])
        elif 'DOCUMENTS REQUIRED' in H: o['docs']=b
        elif re.search(r'OUR .*PROCESS|^OUR PROCESS',H): o['proc']=b
        elif re.match(r'WHO |WHO$|ELIGIB|IS (YOUR|GST)',H):
            if not b and n: i+=1; h,b=n
            o['who']=(h,b)
        elif 'SME EXPERTS' in H or H.startswith(('WHY OUR','WHY CHOOSE US')): o['why']=[x for x in b if not CLAIM.search(x)]
        elif 'what' not in o: o['what']=(h,b)
        elif 'ben' not in o: o['ben']=(h,b)
        else: o['extra'].append((h,b))
        i+=1
    return o
