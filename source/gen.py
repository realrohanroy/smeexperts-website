"""Builds every page of the SME Experts site into the folder above. Run: python3 gen.py"""
import re,json,html,os,sys
sys.path.insert(0,os.path.dirname(__file__))
from content import D,parse,sent,tidy
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'../')
v1=open(HERE+'/data_v1.py').read()
exec(v1.split('panels=')[0])                                   # G: the five stages and their services
for n in 'CRT': exec(n+'='+re.search(r'\n'+n+r'=(.*?\)\])\n',v1,re.S)[1])
g2=open(HERE+'/icons_v2.py').read(); exec('I='+re.search(r'\nI=(dict\(.*?\))\n',g2,re.S)[1])
icons=''.join(f'<symbol id="{k}" viewBox="0 0 24 24"><path d="{d}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>' for k,d in I.items())
icons+='<symbol id="long" viewBox="0 0 34 12"><path d="M1 6h31M27 1.500 32 6l-5 4.500" fill="none" stroke="currentColor" stroke-width="1.300"/></symbol><symbol id="send" viewBox="0 0 24 24"><path d="M21 3 3 10.500l7 3 3 7z" fill="currentColor"/></symbol>'
icons=re.sub(r'(\.\d)00',r'\1',icons)
tp=open(HERE+'/home_v2.html').read(); defs=re.search(r'<symbol id="mark".*?</defs>',tp,re.S)[0]
def grad(k,a,b,c): return f'<radialGradient id="g-{k}" cx=".5" cy=".08" r=".95"><stop offset="0" stop-color="{a}" stop-opacity=".94"/><stop offset=".45" stop-color="{b}" stop-opacity=".97"/><stop offset="1" stop-color="{c}"/></radialGradient>'
defs=defs.replace('</defs>',grad('sa','#efe2d3','#cfae8e','#a5764f')+'</defs>')
ic=lambda k:f'<svg aria-hidden="true"><use href="#{k}"/></svg>'
S=[(k,t.split()[0],t,d,L) for k,t,d,L in G]; N=sum(len(s[4]) for s in S)
COL=dict(start='or',protect='bl',certify='gr',fund='br',expand='sa')
ASK=dict(start='Business Registration',protect='IPR & Legal Protection',certify='Certifications & Licenses',fund='Government Funding & Loans',expand='Digital & Branding Services')
href=lambda s: s+'.html' if s else 'contact.html'
MAIL='sampark@smeexperts.in'
def ld(s): return s[0].lower()+s[1:]
def head(title,desc,extra=''):
    return f'''<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<title>{e(title)}</title>
{extra}<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="description" content="{e(desc)}">
<meta name="theme-color" content="#e8e6e3">
<link rel="icon" href="img/favicon.png"><link rel="apple-touch-icon" href="img/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300..600&family=Newsreader:ital,opsz,wght@0,6..72,300..500;1,6..72,300..500&display=swap">
<style>@import url("css/scrollcraft.css") layer(sc);</style><link rel="stylesheet" href="css/site.css">
<script>document.documentElement.classList.add('js',...(matchMedia('(prefers-reduced-motion:reduce)').matches?['calm']:[]))</script>
</head>
'''
NAV=[('services.html','Services'),('index.html#process','How it works'),('about.html','About'),('blog.html','Guides'),('career.html','Careers')]
# Call-back pop-up. Paste the Google Apps Script web app address (ends in /exec) here; setup steps are in source/leads.gs.
LEADS_URL=''
NOLEAD={'contact.html','career.html','privacy-policy.html','terms-conditions.html','cancellation-refund-policy.html','contact-us-policy.html'}
NEED=['Company registration','Trademark, copyright or patent','Certificates and licences','Funding, loans or subsidies','Logo, website or marketing','Something else']
def lead():
    o=''.join(f'<option>{x}</option>' for x in NEED)
    return f'''
<dialog class="lead" id="lead" data-url="{LEADS_URL}" data-lenis-prevent aria-labelledby="l-t"><div class="lbox">
  <button type="button" class="round lx" aria-label="Close">{ic('plus')}</button>
  <form novalidate><h2 id="l-t">Get a call from our team</h2><p>We call Monday to Saturday, 10 AM to 6 PM.</p>
    <label for="l-n">Your name</label><input id="l-n" name="name" autocomplete="name" maxlength="80" required>
    <label for="l-p">Mobile number</label><input id="l-p" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" required>
    <label for="l-s">What do you need?</label><select id="l-s" name="need"><option>Not sure yet</option>{o}</select>
    <input class="lhp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <p class="lerr" id="l-err" role="alert"></p>
    <button type="submit" class="pill hot">Request a call</button>
    <small>By sending this you agree to a call from SME Experts. <a href="privacy-policy.html">Privacy policy</a></small></form>
  <div id="l-done" hidden><h2 tabindex="-1">We have your request</h2><p>Our team will call you Monday to Saturday, between 10 AM and 6 PM.</p><button type="button" class="pill dark" id="l-ok">Back to the site</button></div>
</div></dialog>'''
def shell(body,here='',cls=''):
    home=here=='index.html'; c='#contact' if home else 'contact.html'
    L=lambda h:h.replace('index.html','') if home else h
    nav=''.join(f'<a href="{L(h)}"{" aria-current=page" if h==here else ""}>{t}</a>' for h,t in NAV)
    def tab(h,i,t):
        on=h==here; k=' '.join(x for x in ['add' if not t else '','on' if on and t else ''] if x)
        return f'<a href="{h}"{f' class="{k}"' if k else ""}{" aria-current=page" if on else ""}{"" if t else ' aria-label="Start an enquiry"'}>{ic(i)}{t}</a>'
    tabs=''.join(tab(*x) for x in [('index.html','home','Home'),('services.html','folder','Services'),(c,'plus',''),('about.html','user','About'),('blog.html','doc','Guides')])
    return f'''<body class="{cls}">
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>{icons}{defs}</svg>
<div class="sun" id="sun" aria-hidden="true"></div>
<a class="skip" href="#main">Skip to content</a>
<header class="head" id="head">
  <a class="logo" href="{'#main' if home else 'index.html'}" aria-label="SME Experts, home"><img src="img/logo.webp" alt="smeexperts" width="640" height="109"></a>
  <nav aria-label="Main">{nav}</nav>
  <a class="pill dark cta" href="{c}">Book a consultation</a>
  <a class="round callm" href="tel:18004103090" aria-label="Call 1800 410 3090">{ic('phone')}</a>
</header>
<main id="main">
{body}
</main>
<footer><div class="wrap">
  <div class="ft"><img src="img/logo.webp" alt="smeexperts" width="640" height="109"><nav aria-label="Company"><a href="about.html">About us</a><a href="services.html">Services</a><a href="career.html">Careers</a><a href="blog.html">Guides</a><a href="contact.html">Contact</a><a href="https://smeexperts.in/Instagram">Instagram</a><a href="https://smeexperts.in/Facebook">Facebook</a><a href="https://smeexperts.in/Linkedin">LinkedIn</a><a href="https://www.youtube.com/@SMEEXPERTS">YouTube</a></nav></div>
  <div class="legal">{re.search(r'<div class="legal">(.*?)</div>',tp,re.S)[1]}</div>
  <nav class="pol" aria-label="Policies"><span>© 2026 SME Experts</span><a href="privacy-policy.html">Privacy policy</a><a href="terms-conditions.html">Terms and conditions</a><a href="cancellation-refund-policy.html">Cancellation and refunds</a><a href="contact-us-policy.html">Contact policy</a></nav>
</div></footer>
<nav class="tabs" aria-label="Quick links">{tabs}</nav>{"" if here in NOLEAD else lead()}
<script src="js/lenis.min.js"></script>
<script src="js/scrollcraft.js"></script>
<script src="js/site.js"></script>{"" if here in NOLEAD else LEADJS}{HERO3D if here=="index.html" else ""}
</body>
</html>
'''
LEADJS='\n<script src="js/lead.js"></script>'
HERO3D='\n<script src="js/hero.js"></script>'
pages=[]
def write(name,title,desc,body,cls='',extra=''):
    s=head(title,desc,extra)+shell(body,name,cls); assert '{{' not in s,name
    open(OUT+name,'w').write(s); pages.append(name)
BR=' | SME Experts'
MARK='<svg aria-hidden="true"><use href="#mark"/></svg>'
FRONT='<svg class="front" viewBox="0 0 200 150" preserveAspectRatio="none" aria-hidden="true"><path d="M0 14A14 14 0 0 1 14 0H52C66 0 68 24 84 24H186A14 14 0 0 1 200 38V150H0Z"/></svg>'

# shared blocks
opts=''.join(f'<label><input type="radio" name="service" value="{e(v)}"><span>{l}</span></label>' for v,l in [('Business Registration','Registration'),('IPR & Legal Protection','IPR and legal'),('Certifications & Licenses','Certificates'),('Government Funding & Loans','Funding and loans'),('Subsidy & Scheme Support','Subsidies'),('Digital & Branding Services','Branding'),('Other','Other')])
contact=re.search(r'<section class="contact".*?</section>',tp,re.S)[0].replace('{{OPTS}}',opts).replace('contact@smeexperts.in',MAIL)
def contact_sec(h1=False):
    s=contact.replace('<dt>Office</dt>','<dt>Hours</dt><dd>Monday to Saturday, 10 AM to 6 PM</dd></div><div><dt>Office</dt>').replace('Gujarat 380015</dd>','Gujarat 380015<a href="https://www.google.com/maps/search/?api=1&amp;query=Palladium+Building+Corporate+Road+Prahlad+Nagar+Ahmedabad">Open in Google Maps</a></dd>')
    return s.replace('<h2>Tell us','<h1>Tell us').replace('</em></h2>','</em></h1>') if h1 else s
stages=f'<button type="button" data-f="all" aria-pressed="true"><i></i>Everything<span>{N}</span></button>'+''.join(f'<button type="button" data-f="{k}" aria-pressed="false"><i></i>{e(t)}<span>{len(L)}</span></button>' for k,w,t,d,L in S)
def finder(h='h2',full=False):
    hits=''.join(f'<li data-g="{k}"><a href="{href(s)}">{ic(k)}{e(n)}</a></li>' for k,w,t,d,L in S for n,s in L)
    s=re.search(r'<section class="finder".*?</section>',tp,re.S)[0].replace('{{STAGES}}',stages).replace('{{HITS}}',hits).replace('{{N}}',str(N)).replace('<h2>Find your service</h2>',f'<{h}>Find your service</{h}>')
    if full: s=s.replace('class="finder"','class="finder full"').replace('#contact','contact.html')
    return s
def close(h,p,ask,svc=''):
    return f'''<section class="end" data-sc-act="flow"><div class="wrap"><div class="endc"><div class="endb" aria-hidden="true"></div><h2>{e(h)}</h2><p>{e(p)}</p><div class="acts"><a class="pill hot" href="contact.html"{f' data-ask="{e(svc)}" data-type="{e(ask)}"' if svc else ''}>Book a consultation</a><a class="pill soft" href="tel:18004103090">1800 410 3090</a></div></div></div></section>'''
cast=''.join(f'<li class="{"on" if i==0 else ""}"><button type="button" aria-label="{n}, {e(r)}"><img src="img/p-{k}.webp" alt="" loading="lazy"><span class="v">{n.split()[0]}</span><span class="h"><b>{n}</b>{e(r)}</span></button></li>' for i,(k,n,r) in enumerate(T))
nums=re.search(r'<ul class="nums">.*?</ul>',tp,re.S)[0].replace('class="rise"','data-sc-in')
# Companies by state: State-wise Distribution report, 28 rows, 1,115 records. Change the numbers here; colours, bars and shares follow.
SD=[('Maharashtra',254),('Gujarat',183),('Uttar Pradesh',111),('Karnataka',60),('Rajasthan',60),('Delhi',59),('West Bengal',52),('Bihar',49),('Madhya Pradesh',49),('Haryana',43),('Telangana',33),('Tamil Nadu',27),('Chhattisgarh',21),('Jharkhand',19),('Assam',16),('Punjab',15),('Andhra Pradesh',13),('Odisha',10),('Uttarakhand',10),('Himachal Pradesh',9),('Jammu & Kashmir',9),('Kerala',6),('Manipur',2),('Arunachal Pradesh',1),('Goa',1),('Meghalaya',1),('Puducherry',1),('Tripura',1)]
STOTAL=sum(n for _,n in SD); band=lambda n: 4 if n>=100 else 3 if n>=50 else 2 if n>=10 else 1
srows=''.join(f'<li class="b{band(n)}"><button type="button" data-s="{i}" aria-pressed="false"><span>{s.replace("&","&amp;")}</span><i style="--w:{n/SD[0][1]*100:.1f}%"></i><b>{n}</b><span class="vh">{"company" if n==1 else "companies"}, {n/STOTAL*100:.1f}%</span></button></li>' for i,(s,n) in enumerate(SD))
skey=''.join(f'<li class="b{b}"><i></i>{t}</li>' for b,t in ((1,'1 to 9'),(2,'10 to 49'),(3,'50 to 99'),(4,'100 or more')))
def state_map():
    # map_states.json holds the dots of map.svg grouped by the state they fall in
    import json
    left=json.load(open(HERE+'/map_states.json')); s=open(HERE+'/map.svg').read()
    a=''.join(f'<g class="s b{band(n)}" data-s="{i}"><path id="m{i}" d="{left.pop(k)}"/><use href="#m{i}" class="hit"/></g>' for i,(k,n) in enumerate(SD))
    dots='<g class="dots" stroke-linecap="round" fill="none"><path class="b0" d="'+''.join(left.values())+'"/>'+a+'</g>'
    return s[:s.index('<g stroke-linecap')].replace('Dotted map of India with a pin at Ahmedabad','Dotted map of India. Bigger, darker dots mark the states with more companies. The list gives every number.')+dots+s[s.index('<g class="pin"'):]
GD=[('top-government-schemes-for-startups-and-msmes-in-india-2026-guide','Top government schemes for startups and MSMEs in India','2026 guide'),('how-to-register-a-company-in-india','How to register a company in India','Registration'),('national-agriculture-innovation-fund-naif','National Agriculture Innovation Fund (NAIF)','Funding, in Hinglish')]
guides=''.join(f'<li><a href="{s}.html"><span>{c}</span><b>{t}</b><i class="round">{ic("arr")}</i></a></li>' for s,t,c in GD)
# Reviews. Videos: the "Success Story" playlist on the SME Experts YouTube channel; names and businesses as shown on each video.
# (video id, name, business, what we did, stage colour, service page, words for its button, cover crop: card = framed cover, full = plain video, then a closer zoom where a caption would be cut)
PLAYLIST='https://www.youtube.com/playlist?list=PLgHnrO0U1H5DQ_sHf7JXcNI-hiuSg_yqC'; VCOUNT=28
V=[('Z7LR8ni86Uk','Sarit P Sahu','Eco-Consize','₹30 lakh seed fund','fund','startup-india-seed-fund-scheme-sisfs','See the Seed Fund service','card 1.5'),
('OEZ4F2nX-Sg','Monika Patel','Chloris Green','Company and trademark','start','private-limited-company-registration','See company registration','card'),
('sSNgDKEt0_w','Hironmoni Borgohain Gogoi','Sonar Asom Responsible Tourism Ventures','Startup India and GST','certify','startup-india-certification','See Startup India certification','card 1.32'),
('-sxdJRYdPWw','Sunil Pruthi','Comfort Aura (OPC)','Import export code','start','import-export-code-iec-registration','See import export code','card'),
('4Nv5yGUAp9g','Dr. Babita Singh','Home Castle World','Startup India','certify','startup-india-certification','See Startup India certification','card'),
('OoDUYvmREus','Harshad Dhoka','Maj Silver Arts','Company setup','start','private-limited-company-registration','See company registration','card 1.5'),
('JmnHBkRIeYs','MKB Group','Private limited company','Agriculture funding','fund','naiff','See agriculture funding','card 1.5'),
('usVl02vDJYY','Dr. Sharaf Alam','Shazia Memorial Foundation','Funding applications','fund','services','See funding services','card'),
('FR4QaWAYBq4','LM Beverages','ISO-certified business','ISO certificate','certify','iso-certification','See ISO certification','full')]
# Google Business profile, read 29 December 2026. Update these numbers together.
GSCORE,GSTARS='4.9',{5:258,4:9,3:0,2:0,1:4}
GLINK='https://www.google.com/maps/place/SME+EXPERTS+PRIVATE+LIMITED/@22.9992597,72.5017685,17z/data=!4m8!3m7!1s0x395e9bee08f62c0b:0xb562f0e4dd332008!8m2!3d22.9992597!4d72.5017685!9m1!1b1!16s%2Fg%2F11x1ffzfgh'
# Word for word from five-star Google reviews
GR=[('I was pleasantly surprised to receive the Startup Certificate within just two hours through your team.','Venu Gopal Reddy'),
('Their team turned what could have been a lengthy process into a seamless experience, helping us secure our startup certificate and DSC in just a few hours.','Monika Chauhan'),
('I would like to express my sincere appreciation for the smooth and efficient processing of my PMEGP application.','Dr. Gagan Mahalwanshi'),
('Their end-to-end guidance and consultancy cover every aspect of the business, making complex processes simple and actionable.','Abhay Dubey'),
('The team was professional, responsive, and made every step clear and hassle-free.','Sagar Adulkar'),
('The team members are very polite and cooperative with the customers.','Bhaskar Surale')]
def video(i,copy=''):
    y,n,b,w,f,s,t,c=V[i]; c=c.split()
    return f'<li data-g="{f}"{copy and " class=copy aria-hidden=true"}><a href="https://www.youtube.com/shorts/{y}" target="_blank" rel="noopener"{copy and " tabindex=-1"} data-i="{i}" data-v="{y}" data-b="{e(b)}" data-s="{s}.html" data-t="{e(t)}"><span class="ph {c[0]}"{" style=--z:"+c[1] if len(c)>1 else ""}><img src="https://i.ytimg.com/vi_webp/{y}/oardefault.webp" alt="" width="1080" height="1920" loading="lazy" decoding="async"></span><span class="nm"><span class="vh">Play video: </span><b>{e(n)}</b><span>{e(w)}</span></span><i class="pl"><svg><use href="#play"/></svg></i></a></li>'
def col(k): r=range(k,len(V),2); return ''.join(video(i) for i in r)+''.join(video(i,'x') for i in r)
import math
STARS=''.join('M'+'L'.join(f'{12+24*k+(10.5 if a%2==0 else 4.6)*math.sin(a*math.pi/5):.1f} {12.6-(10.5 if a%2==0 else 4.6)*math.cos(a*math.pi/5):.1f}' for a in range(10))+'z' for k in range(5))
GC=sum(GSTARS.values())
RV={'COL1':col(0),'COL2':col(1),'PLAYLIST':PLAYLIST,'VCOUNT':str(VCOUNT),'GSCORE':GSCORE,'GCOUNT':str(GC),'GLINK':GLINK,'STARS':STARS,
'GKEY':'<span data-marks="'+','.join(f'{k}:{n}' for k,n in GSTARS.items())+f'" id="gkey"><b>{GSTARS[5]}</b> gave five stars, <b>{GSTARS[4]}</b> gave four and <b>{GSTARS[1]}</b> gave one.</span>',
'GQUOTES':''.join(f'<li{" class=copy aria-hidden=true" if k else ""}><figure><svg class="st" viewBox="0 0 120 24" role="img" aria-label="Five stars"><use href="#stars"/></svg><blockquote>{e(q)}</blockquote><figcaption><svg aria-hidden="true"><use href="#google"/></svg>{e(n)}</figcaption></figure></li>' for k in range(3) for q,n in GR)}

# ---------- home
def home():
    B=tp[tp.index('<section class="clients"'):tp.index('<section class="finder"')]
    tiles=''.join(f'<li><a href="#services" data-filter="{k}">{ic(k)}{w}</a></li>' for k,w,*_ in S)
    lines=''.join(f'<path pathLength="1" d="M{a} 0C{b} 150 500 190 500 400"/>' for a,b in((80,280),(290,390),(499,501),(710,610),(920,720)))
    boards=''.join(f'<div class="board"><div class="bc big">{ic(k)}<b>{w}</b><i></i></div>'+''.join(f'<div class="bc">{ic(["doc","check","cal"][j])}<span>{e(n)}</span></div>' for j,(n,s) in enumerate(L[:3]))+'</div>' for k,w,t,d,L in S)
    says=''.join(f'<article><h2>{e(t)}</h2><p>{e(d)}</p><ul>{"".join(f"""<li><a href="{href(s)}">{e(n)}</a></li>""" for n,s in L[:5])}</ul><a class="line" href="#services" data-filter="{k}">See all {len(L)}{ic("long")}</a></article>' for k,w,t,d,L in S)
    hseg=''.join(f'<button type="button" data-go="{i}" aria-pressed="{"true" if i==0 else "false"}">{s[1]}</button>' for i,s in enumerate(S))
    a=''.join(f'<li><img src="img/c-{k}.webp" alt="{n}"></li>' for k,n in C); strip=f'<ul>{a}</ul><ul aria-hidden="true">'+re.sub('alt="[^"]*"','alt=""',a)+'</ul>'
    for k,v in dict(STRIP=strip,TILES=tiles,LINES=lines,BOARDS=boards,SAYS=says,HSEG=hseg).items(): B=B.replace('{{'+k+'}}',v)
    B=B.replace('id="meet"','id="meet" data-sc-act="flow"').replace('class="serif rise"','class="serif" data-sc-cue="0.24" data-sc-kinetic="lines"').replace('<p class="rise">','<p data-sc-in>')
    bt=[('Protect the name.','Trademark, copyright and patent filings, so what you build stays yours.','0.15 0.35 0.12 0.12'),('Get it certified.','GST, FSSAI, ISO, Udyam and more, each filed with the right office.','0.35 0.56 0.12 0.12'),('Fund the next floor.','Government schemes, seed funds and loans that fit where you are now.','0.56 0.785 0.12 0.1'),('Open the next branch.','A logo, a website and marketing that bring people to the door.','0.79 1 0.14 0')]
    beats=''.join(f'<div class="hwrap"><article class="hbeat" data-sc-cue="{c}"><h2>{h}</h2><p>{p}</p></article></div>' for h,p,c in bt)
    hero=f'''<section class="hero" id="top" data-sc-act="pin" data-sc-span="4.8"><div class="hstage" data-sc-stage>
  <canvas class="h3d" id="h3d" aria-hidden="true"></canvas>
  <div class="hwrap"><div class="hcopy" data-sc-cue="0 0.15 0 0.4"><h1><span>From foundation</span> <span>to <em>growth</em></span></h1><p>We register your company, protect your brand, get you certified and help you secure funding. One team in Ahmedabad, working across India.</p>
    <div class="hrow"><form class="go" id="go" role="search"><label class="vh" for="goq">What do you need?</label><input id="goq" type="search" placeholder="What do you need?" autocomplete="off" enterkeyhint="search"><button type="submit">Go</button></form><a class="pill dark" href="#contact">Book a consultation</a></div></div></div>
  {beats}
</div></section>
'''
    sheets=['PAN card','Aadhaar card','Project report','Address proof','Bank details','Photograph','Incorporation certificate','Rent agreement']
    papers=''.join(f'<i class="sheet{" photo" if s=="Photograph" else ""}"><b>{s}</b></i>' for s in sheets)
    steps=[('Eligibility and roadmap','We work out what you qualify for, how much funding is in scope and which scheme is the right route for your business.'),('Documents and compliance','We prepare the documents, financials, registrations and supporting paperwork your application needs.'),('Filing and submission','We file the application accurately, coordinate with everyone involved and track it, so you know where it stands.'),('Approval and growth','We follow up to the end, handle queries as they come and guide you on what to do once you are approved.')]
    cues=['0 0.25 0 0.25','0.26 0.5 0.25 0.25','0.51 0.72 0.25 0.25','0.7']
    arts=''.join(f'<article data-sc-cue="{c}"><h2>{h}</h2><p>{p}</p>{"<a class=pill href=#contact>Book a consultation</a>".replace("class=pill","""class="pill hot" """) if i==3 else ""}</article>' for i,((h,p),c) in enumerate(zip(steps,cues)))
    fbtn=''.join(f'<button type="button">{w}</button>' for w in ['Eligibility','Documents','Filing','Approval'])
    file=f'''<section class="quiet"><div class="wrap"><p class="ink">Every approval starts as a pile of paper. We turn it into one complete file.</p></div></section>
<section class="dossier or" id="process" data-sc-act="pin" data-sc-span="5.6" aria-label="How your application moves"><div class="fstage" data-sc-stage>
  <div class="fbeam" aria-hidden="true"></div>
  <div class="fscene" id="fscene" aria-hidden="true"><i class="fback"></i>{papers}<div class="cert">{MARK}<em>Approved</em><span>Your business, on record.</span><i></i><u>{ic("check")}</u></div>{FRONT}</div>
  <div class="ftext">{arts}</div>
  <div class="fbar" id="fbar"><i></i>{fbtn}</div>
</div></section>
'''
    mp=state_map().replace('</svg>','<g class="pin small" transform="translate(668 361)"><ellipse cx="10" cy="2" rx="16" ry="4" fill="#0003"/><path d="M0 0C-8-18-26-30-26-52a26 26 0 0 1 52 0C26-30 8-18 0 0Z" fill="#ed4c1a" transform="scale(.7)"/><circle cy="-36" r="7" fill="#fff"/></g></svg>')
    reach=re.search(r'<section class="reach".*?</section>',tp,re.S)[0].replace('{{MAP}}',mp).replace('{{STATES}}',srows).replace('{{SKEY}}',skey).replace('{{STOTAL}}',f'{STOTAL:,}').replace('{{SN}}',str(len(SD))).replace('class="rise"','data-sc-in')
    revs=re.search(r'<section class="reviews".*?</section>',tp,re.S)[0]
    for k,x in RV.items(): revs=revs.replace('{{'+k+'}}',x)
    gsec=f'<section class="guides"><div class="wrap"><h2 data-sc-in>Read before you apply</h2><ul data-sc-in data-sc-stagger="70">{guides}</ul></div></section>'
    meta='<meta name="claude:search" content="Website for SME Experts, a business consultancy in Ahmedabad. The homepage opens on a pixel world of Indian businesses (farm, factory, building site, market, lab, launch pad) that the camera travels through as you scroll, then scrolls through a corridor of services and a service search, to a scene where loose papers become one file and then a certificate, then results, reviews and an enquiry form. Further pages cover 35 services, the team, careers, guides and policies. Soft grey and white cards in window light, light sans type, orange accents, app-style tab bar on phones.">\n'
    write('index.html','SME Experts','Company registration, trademarks, certifications, government schemes and funding support for startups and SMEs across India. SME Experts, Ahmedabad.',hero+B+finder()+file+reach+revs+gsec+contact_sec(),'home',meta)

# ---------- services
FIX={'startup-india-seed-fund-scheme-sisfs':[('up to ₹20 grant or','up to ₹20 lakh grant or')]}
def nice(s):
    s=sent(s)
    for a,b in [(' & ',' and '),('Subsidy up to 15%','Subsidy of 15%'),('covers Fund','covers fund'),('Fund & non-Fund based','fund and non-fund based'),('Fund and non-Fund','fund and non-fund'),('Seed-stage','seed-stage'),('pre-Seed','pre-seed'),('Boost Startup','Boost startup'),('pvt ltd','Pvt Ltd'),('Government-Backed Scheme','Government-backed scheme'),('-Backed','-backed'),('-Term','-term'),('-Stage','-stage'),('-Led','-led'),('-Friendly','-friendly'),('-Optimized','-optimized'),('-Resolution','-resolution'),('-to-Manage','-to-manage'),('-Certification','-certification'),('-Based','-based'),('End-to-End','End-to-end'),('Google ads','Google Ads'),('backed Startup','backed startup'),('income tax department','Income Tax Department'),('DPIIT Startup recognition','DPIIT startup recognition'),('Drafting Partnership','Drafting partnership'),('E-commerce &','e-commerce &'),('for E-commerce','for e-commerce'),('DPIIT certificate','DPIIT certificate'),('ID and mobile','ID and mobile')]: s=s.replace(a,b)
    return s
def uniq(L): return list(dict.fromkeys(L))
def dur(t):
    m=re.findall(r'\d+ to \d+ (?:working )?(?:days|weeks|months)(?: or more)?',t); return (m[-1] if t.startswith('Trademark') else m[0]) if m else ''
desc={}
def describe():
    L=[tidy(x) for x in D['services'][1]]
    names=[(n,s) for g in S for n,s in g[4]]
    hits={x for x in L if x.endswith('.') and len(x)<100}
    key={'private-limited':'Private Limited Company Registration is','one-person':'OPC Registration','limited-liability':'LLP Registration','rof':'ROF Registration','section-8':'Section 8','12a':'12A','trademark':'Trademark','copyright':'Copyright','patent':'Patent','startup-india-cert':'Startup India Cert','gst':'GST','udyam':'Udyam','iso':'ISO','gem':'GeM','3-year':'Tax Ex','import':'IEC','nsic':'NSIC','zed':'ZED','apeda':'APEDA','startup-india-seed':'SISFS','pmegp':'PMEGP','mudra':'MUDRA','msme-design':'MSME Design','seed-support':'Seed Support','nidhi':'NIDHI','tide':'TIDE','naiff':'NAIFF','pmfme':'PMFME','cmegp':'CMEGP','logo':'Logo','website':'Website','digital':'Digital'}
    for n,s in names:
        for k,v in key.items():
            if s.startswith(k):
                desc[s]=next((x for x in hits if x.startswith(v)),'')
    desc['rkvy-raftaar']='RKVY-RAFTAAR funds startups in agriculture and allied sectors.'   # the old page repeated the SISFS line here
    desc['cgtmse']='CGTMSE backs collateral-free business loans.'
    desc['fssai']='FSSAI is the food licence for any business that makes, stores or sells food.'
    desc['limited-liability-partnership']='LLP Registration forms a partnership with limited liability.'
    desc['']='Ask us about your annual ROC filings.'
describe()
def service(gi,name,slug):
    k,w,gt,gd,L=S[gi]; o=parse(slug)
    for a,b in FIX.get(slug,[]): o['ben']=(o['ben'][0],[x.replace(a,b) for x in o['ben'][1]])
    ben=[nice(x) for x in o['ben'][1]]
    digital='docs' not in o
    if digital:
        dl=o['extra'].pop(0)[1] if slug=='digital-marketing' else o['ben'][1]; docs=[nice(x) for x in dl]; dh,dn='What you will receive',''
    else:
        docs=[nice(x) for x in o['docs'] if not x.endswith(':') and 'Documents You' not in x]; dh,dn='Papers to keep ready','Send what you have. We will tell you what is missing.'
    proc=uniq([nice(x) for x in o['proc'][1:]]); tail=''
    if proc[-1].startswith('We '): tail=proc.pop(); 
    wh,wl=o['who']; wl=list(wl); intro=wl.pop(0)
    if slug=='startup-india-certification':   # DPIIT raised the limits in February 2026
        wl=['Business is less than 10 years old','Annual turnover is below ₹200 crore','Deep tech startups: less than 20 years old, with turnover below ₹300 crore']+wl[2:]
    wh={'WHO':'Who it is for'}.get(wh.split()[0].upper(),'Who can apply' if 'ligib' in wh.lower() else 'Is it required for you?' if 'Required' in wh else 'Who can apply')
    if wh=='Who it is for' and 'ELIGIBLE' in o['who'][0].upper(): wh='Who can apply'
    pr=o['promise']; same=len(set(pr.lower().split())&set(name.lower().split()))>=len(pr.split())-1 or pr.lower() in (f'get {name.lower()}',)
    papers=''.join(f'<li class="slip"><b>{e(d)}</b></li>' for d in docs)
    hero=f'''<section class="shero {COL[k]}" data-sc-act="pin" data-sc-span="2.3"><div class="sstage" data-sc-stage>
  <div class="hlight" id="hlight" aria-hidden="true"></div>
  <div class="scopy" data-sc-cue="0 0.4 0 0.45"><a class="back" href="services.html#stage-{k}">{e(gt)}</a><h1>{e(name)}</h1>{"" if same else f'<p class="prom">{e(nice(pr))}</p>'}<p>{e(o["lead"])}</p><div class="acts"><a class="pill dark" href="contact.html" data-ask="{e(name)}" data-type="{e(ASK[k])}">Book a consultation</a><a class="line" href="#steps">See the steps{ic("long")}</a></div></div>
  <div class="sdoc" data-sc-cue="0.42 1 0.35 0"><h2>{dh}</h2>{f"<p>{dn}</p>" if dn else ""}</div>
  <div class="sscene"><i class="fback" aria-hidden="true"></i><ul class="slips">{papers}</ul>{FRONT}<span class="tag" aria-hidden="true"><b>{dur(o["time"]) or "Ask us"}</b>usual time</span></div>
</div></section>
'''
    q=o['what'][0]; 
    if q.isupper(): q=q.capitalize()
    q={'nsic-registration':'What is NSIC registration?','gst-certification':'What is GST registration?'}.get(slug,q)
    q=nice(q)
    if not q.endswith('?') and q.lower().startswith(('what','why')): q=q if slug in('website-development','digital-marketing') else q+'?'
    if slug=='logo-design': q='Why a professional logo matters'
    what=f'<section class="what"><div class="wrap"><h2>{e(q)}</h2><p class="ink">{e(" ".join(o["what"][1]))}</p></div></section>\n'
    bt={'fund':'What the scheme gives you','expand':'What is included'}.get(k,'What you gain')
    if slug=='digital-marketing': bt='What we run for you'
    if slug in('logo-design','website-development'): bt=''
    if not bt: benefits=''
    elif k in('certify','fund'):
        benefits=f'<section class="rail {COL[k]}" data-sc-act="pan" data-sc-span="2.6"><div class="rstage" data-sc-stage><h2>{bt}</h2><ul data-sc-pan>'+''.join(f'<li>{e(b.replace("e-commerce","e\u2011commerce"))}</li>' for b in ben)+'</ul></div></section>\n'
    else: benefits=f'<section class="slide"><div class="wrap"><h2 class="vh">{bt}</h2><ul>'+''.join(f'<li><span>{e(b)}</span></li>' for b in ben)+'</ul></div></section>\n'
    ex=''
    for h,b in o['extra']:
        rows=[]; note=''
        if slug=='fssai': rows=list(zip(b[1::2],b[2::2])); h='Types of FSSAI licence'
        elif any(': ' in x for x in b):
            rows=[tuple(x.split(': ',1)) for x in b if ': ' in x]; note=b[-1]; h={'mudra-loan-pmmy':'Mudra loan categories'}.get(slug,'ZED certification levels')
        else: rows=[(nice(x),'') for x in b]; h={'logo-design':'Types of logos we design','website-development':'Types of websites we build'}.get(slug,sent(h))
        ex+=f'<section class="types"><div class="wrap"><h2 data-sc-in>{e(h)}</h2><dl class="{"names" if not rows[0][1] else ""}" data-sc-in data-sc-stagger="60">'+''.join(f'<div><dt>{e(a)}</dt>{f"<dd>{e(c[0].upper()+c[1:])}</dd>" if c else ""}</div>' for a,c in rows)+f'</dl>{f"<p>{e(note)}</p>" if note else ""}</div></section>\n'
    who=f'<section class="who"><div class="beam" aria-hidden="true"></div><div class="wrap"><div><h2 data-sc-in>{wh}</h2><p>{e(intro)}</p></div><ul data-sc-in data-sc-stagger="60">'+''.join(f'<li>{ic("check")}<span>{e(nice(x))}</span></li>' for x in wl)+'</ul></div></section>\n'
    steps=f'<section class="steps" id="steps"><div class="wrap"><div class="stl"><h2>How we get it done</h2><p class="big">{dur(o["time"])}</p><p>{e(o["time"])}</p></div><ol class="sline">'+''.join(f'<li><span>{e(x)}</span></li>' for x in proc)+f'</ol></div>{f"<p class=wrap><em>{e(tail)}</em></p>" if tail else ""}</section>\n'
    faq=f'<section class="faq"><div class="wrap"><div><h2 data-sc-in>Questions people ask</h2><h3>Why SME Experts</h3><ul>'+''.join(f'<li>{e(nice(x))}</li>' for x in o['why'])+'</ul></div><div>'+''.join(f'<details{" open" if i==0 else ""}><summary>{e(a)}<i></i></summary><p>{e(b)}</p></details>' for i,(a,b) in enumerate(o['faq']))+'</div></div></section>\n'
    rel=''.join(f'<li><a href="{href(s)}">{e(n)}</a></li>' for n,s in L if s!=slug)
    end=close(nice(o['close'][0]),o['close'][1],ASK[k],name).replace('</section>',f'<nav class="wrap rel" aria-label="Related services"><h3>Also in {e(gt.lower())}</h3><ul>{rel}</ul></nav></section>')
    write(slug+'.html',name+BR,o['lead'],hero+what+benefits+ex+who+steps+faq+end,'svc')
def services():
    deck=''.join(f'<article class="{COL[k]}" id="stage-{k}"><div class="fold"><i class="fback"></i>{FRONT}<svg class="fi"><use href="#{k}"/></svg></div><div class="dh"><h2>{e(t)}</h2><p>{e(d)}</p></div><ul>'+''.join(f'<li><a href="{href(s)}"><b>{e(n)}</b><span>{e(desc.get(s,""))}</span>{ic("arr")}</a></li>' for n,s in L)+'</ul></article>' for k,w,t,d,L in S)
    body=finder('h1',True)+f'<section class="deck"><div class="wrap">{deck}</div></section>'+close('Not sure which one you need?','Tell us what you are building. We will point you to the right registration or scheme.','')
    write('services.html','All services'+BR,'Registration, IP protection, certifications, government funding and digital services for startups and SMEs across India.',body,'svcs')

# ---------- about, contact, career, guides, policies
def about():
    x=''.join(f'<div><h3>{h}</h3><p>{e(p)}</p></div>' for h,p in [('Mission','To simplify business registration, compliance, and legal processes for startups and SMEs by delivering transparent and efficient solutions that support growth.'),('Vision','To become a trusted business consultancy in India, helping startups and SMEs grow sustainably with expert guidance and reliable support.'),('Values','We believe in transparency, expertise, and efficiency, delivering reliable solutions while building long-term partnerships that support our clients’ growth.')])
    help_=''.join(f'<li><b>{a}</b><span>{b}</span></li>' for a,b in [('Business setup','Pvt Ltd, LLP and OPC registration, Startup India recognition, MSME and Udyam registration'),('Government schemes','PMEGP loan assistance, Mudra loan support, subsidy and scheme guidance'),('Compliance','GST registration and filing, income tax filing, trademark and legal compliance'),('Business growth','Fundraising support, business consulting, growth and scaling strategy')])
    body=f'''<section class="plain" data-sc-act="flow"><div class="wrap"><h1>We make starting a business <em>simpler</em></h1><p>SME Experts is a business consultancy in Ahmedabad. We help startups and SMEs across India with company registration, tax compliance, legal documentation and financial management.</p></div></section>
<section class="team" id="team"><div class="wrap"><h2 data-sc-in>The people on your file</h2></div><ul class="cast" id="cast">{cast}</ul></section>
<section class="quiet"><div class="wrap"><p class="ink">SME Experts was built with a vision to simplify business setup and empower startups, entrepreneurs, and SMEs across India. We help businesses navigate registrations, compliance, legal processes, and financial management with ease.</p></div></section>
<section class="mvv"><div class="wrap">{x}</div></section>
<section class="reach flat"><div class="wrap"><h2 data-sc-in>What the work has added up to</h2>{nums}</div></section>
<section class="slide help"><div class="wrap"><h2>How we help you grow</h2><ul>{help_}</ul></div></section>
'''+close('Ready to start your business journey?','Get expert guidance for registrations, government schemes and business growth.','')
    write('about.html','About us'+BR,'SME Experts is a business consultancy in Ahmedabad helping startups and SMEs with registration, compliance, legal documentation and funding.',body)
def career():
    J=[('Business Development Executive','0 to 2 years','We are looking for a motivated individual to identify new business opportunities, build strong client relationships and contribute to the growth of our services.',['Identify and pursue new business opportunities','Build and maintain client relationships','Achieve sales and business development targets']),('Business Development Manager','2 to 3 years','We are looking for a dynamic professional to lead business development initiatives, drive client acquisition and achieve growth targets.',['Develop and execute business strategies','Lead client meetings and negotiations','Drive revenue growth and team performance']),('Team Leader, Sales','3 to 5 years','We are looking for an experienced leader to manage the sales team, ensure target achievement and drive overall performance.',['Lead, motivate and manage the sales team','Monitor performance and provide feedback','Ensure targets are met and exceeded'])]
    from urllib.parse import quote
    jobs=''.join(f'<article><div><h2>{t}</h2><p class="meta">Full time, Ahmedabad, {y}</p></div><div><p>{d}</p><ul>'+''.join(f'<li>{ic("check")}<span>{r}</span></li>' for r in L)+f'</ul><a class="pill dark" href="mailto:{MAIL}?subject={quote("Application: "+t)}&amp;body={quote("Name:\nPhone:\nExperience:\n\nPlease attach your CV.")}">Apply by email</a></div></article>' for t,y,d,L in J)
    why=''.join(f'<li><b>{a}</b><span>{b}</span></li>' for a,b in [('People first','A culture built on trust, respect and collaboration.'),('Continuous learning','We encourage learning and provide opportunities to upgrade your skills.'),('Performance rewards','We recognise your efforts and reward performance and achievements.'),('Work-life balance','We value flexibility and a healthy balance of work and life.')])
    body=f'''<section class="plain" data-sc-act="flow"><div class="wrap"><h1>Build your career. Grow with <em>us</em></h1><p>Work with supportive people, keep learning, and help businesses across India get off the ground.</p></div></section>
<section class="jobs"><div class="wrap">{jobs}<p class="note2">Send your CV to {MAIL}</p></div></section>
<section class="slide help"><div class="wrap"><h2>Why people stay</h2><ul>{why}</ul></div></section>
'''+close('Do not see your role?','Write to us with what you do well. We keep good applications on file.','').replace('Book a consultation','Contact us')
    body=body.replace('Write to us with what you do well. We keep good applications on file.','Write to us and tell us what you do well.')
    write('career.html','Careers'+BR,'Open roles at SME Experts, Ahmedabad: business development and sales leadership.',body)
def art(lines):
    o='';ul=False
    for x in lines:
        li=x.startswith('* ');
        if ul and not li: o+='</ul>'; ul=False
        if x.startswith('#'):
            n=int(x[1]); o+=f'<h{n}>{e(re.sub(r"^[0-9]+[.] ","",tidy(x[3:])))}</h{n}>'
        elif li:
            if not ul: o+='<ul>'; ul=True
            o+=f'<li>{e(tidy(x[2:]))}</li>'
        else: o+=f'<p>{e(tidy(x))}</p>'
    return o+('</ul>' if ul else '')
def posts():
    HD={'top-government-schemes-for-startups-and-msmes-in-india-2026-guide':{1:'Startup India',2:'MSME (Udyam) registration',3:'PMEGP',4:'Mudra loan',5:'Where applications go wrong'},'how-to-register-a-company-in-india':{1:'Choose a structure',2:'Get the name approved',3:'DSC and DIN',4:'File the documents',5:'Certificate of Incorporation',6:'After registration',7:'Getting help'}}
    REL={GD[0][0]:['startup-india-certification','udyam-msme-registration','pmegp-loan','mudra-loan-pmmy'],GD[1][0]:['private-limited-company-registration','limited-liability-partnership','one-person-company-opc-registration'],GD[2][0]:['naiff','rkvy-raftaar','pmfme']}
    NM={s:n for g in S for n,s in g[4]}
    for s,t,c in GD:
        L=[]
        for i,x in enumerate(D[s][1]):
            if i in HD.get(s,{}): L.append('#2 '+HD[s][i])
            L.append(x)
        rel=''.join(f'<li><a href="{r}.html">{e(NM[r])}</a></li>' for r in REL[s])
        write(s+'.html',t+BR,tidy(D[s][1][1] if D[s][1][0][0]=='#' else D[s][1][0])[:155],f'<div class="prog" data-sc-progress></div><article class="prose"{" lang=hi-Latn" if "naif" in s else ""}><a class="back" href="blog.html">Guides</a><h1>{e(t)}</h1>{art(L)}</article><nav class="wrap rel" aria-label="Related services"><h3>Services in this guide</h3><ul>{rel}</ul></nav>'+close('Want help with this?','Tell us where you are and we will tell you the next step.',''))
    write('blog.html','Guides'+BR,'Short guides to company registration, government schemes and startup funding in India.',f'<section class="plain" data-sc-act="flow"><div class="wrap"><h1>Read before you <em>apply</em></h1><p>Short guides to registration, schemes and funding.</p></div></section><section class="guides gl"><div class="wrap"><ul data-sc-in data-sc-stagger="70">{guides}</ul></div></section>'+close('Still have a question?','Ask us directly. We answer Monday to Saturday, 10 AM to 6 PM.',''))
def policies():
    for s,t in [('privacy-policy','Privacy policy'),('terms-conditions','Terms and conditions'),('cancellation-refund-policy','Cancellation and refund policy'),('contact-us-policy','Contact policy')]:
        L=[]
        for x in D[s][1]:                       # wording untouched; only headings are marked up
            x=re.sub('[\u202a-\u202e]','',x)
            m=re.match(r'(\d+\.(?:\d+\.)? ?[^:]{3,75}?)(?::-?|$)\s*(.*)$',x) or re.match(r'([A-Z][A-Za-z ]{2,40}?)\s?[–-](?=[A-Z ])\s*(.*)$',x)
            if m and not x.startswith(('Monday','Palladium')): L.append(f'<h2>{e(m[1])}</h2>'+(f'<p>{e(m[2])}</p>' if m[2] else ''))
            else: L.append(f'<p>{e(x)}</p>')
        write(s+'.html',t+BR,t+' of SME Experts.',f'<div class="prog" data-sc-progress></div><article class="prose"><h1>{t}</h1>{"".join(L)}</article>')
home()
for gi,g in enumerate(S):
    for n,s in g[4]:
        if s: service(gi,n,s)
services(); about(); career(); posts(); policies()
write('contact.html','Contact'+BR,'Call 1800 410 3090 or write to SME Experts, Palladium Building, Prahlad Nagar, Ahmedabad.',contact_sec(True),'ct')
print(len(pages),'pages'); print([s for s,d in desc.items() if not d])
