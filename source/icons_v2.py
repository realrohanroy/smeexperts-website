import re
exec(open('/tmp/gen/gen.py').read().split('panels=')[0])
exec('C='+re.search(r'\nC=(.*?\)\])\n',open('/tmp/gen/gen.py').read(),re.S)[1])
exec('R='+re.search(r'\nR=(.*?\)\])\n',open('/tmp/gen/gen.py').read(),re.S)[1])
exec('T='+re.search(r'\nT=(.*?\)\])\n',open('/tmp/gen/gen.py').read(),re.S)[1])
I=dict(home='M4 11 12 4l8 7v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19zM9.5 16.5h5',folder='M3.5 7A2 2 0 0 1 5.5 5h4l2 2.5h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2zM13 15h4',plus='M12 5v14M5 12h14',star='m12 4 2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8L7 19l1.100-5.500L4 9.700 9.600 9z',user='M12 12a3.700 3.700 0 1 0 0-7.400 3.700 3.700 0 0 0 0 7.400ZM5 20c.5-3.600 3.300-5.300 7-5.300s6.500 1.700 7 5.300',phone='M6.500 4h2.700l1.500 4-2 1.500a11 11 0 0 0 5.800 5.800l1.500-2 4 1.500v2.700A1.800 1.800 0 0 1 18 19.300 14 14 0 0 1 4.700 6 1.800 1.800 0 0 1 6.500 4Z',search='M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13ZM15.500 15.500 20 20',check='m5 12.500 4.500 4.500L19 7.500',doc='M7 3.500h7l4 4V19a1.500 1.500 0 0 1-1.500 1.500h-9.500A1.500 1.500 0 0 1 5.500 19V5A1.500 1.500 0 0 1 7 3.500ZM9 12h6M9 16h4',cal='M5 6.500h14V19H5zM8.500 4v4M15.500 4v4M9 13.500l2.200 2.200 4-4',arr='M5 12h14M13 6l6 6-6 6',start='M5 20V6.500L13 4v16M13 9.500h6V20M3.500 20h17M8 9h2M8 13h2M8 17h2M16 13.500h.500M16 17h.500',protect='M12 3.500 19 6v5.500c0 4.500-2.800 7.500-7 9-4.200-1.500-7-4.500-7-9V6zM9 12l2.200 2.200L15.200 10',certify='M12 14.500a5.500 5.500 0 1 0 0-11 5.500 5.500 0 0 0 0 11ZM8.500 13.500 7 20.500l5-2.500 5 2.500-1.500-7',fund='M12 20.500a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17ZM9 8h6M9 10.800h6M9 8h1.800a2.700 2.700 0 0 1 0 5.500H9l4.500 4',expand='M4 19V5M4 19h16M7.500 15l4-4.500 3 2.500 5-6M15.500 7h4v4')
icons=''.join(f'<symbol id="{k}" viewBox="0 0 24 24"><path d="{d}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>' for k,d in I.items())
icons+='<symbol id="long" viewBox="0 0 34 12"><path d="M1 6h31M27 1.500 32 6l-5 4.500" fill="none" stroke="currentColor" stroke-width="1.300"/></symbol><symbol id="send" viewBox="0 0 24 24"><path d="M21 3 3 10.500l7 3 3 7z" fill="currentColor"/></symbol>'
icons=re.sub(r'(\.\d)00',r'\1',icons)
S=[(k,t.split()[0],t,d,L) for k,t,d,L in G]
tiles=''.join(f'<li><a href="#services" data-filter="{k}"><svg><use href="#{k}"/></svg>{w}</a></li>' for k,w,*_ in S)
lines=''.join(f'<path pathLength="1" d="M{a} 0C{b} 150 500 190 500 400"/>' for a,b in((80,280),(290,390),(499,501),(710,610),(920,720)))
boards=''.join(f'<div class="board"><div class="bc big"><svg><use href="#{k}"/></svg><b>{w}</b><i></i></div>'+''.join(f'<div class="bc"><svg><use href="#{["doc","check","cal"][j]}"/></svg><span>{e(n)}</span></div>' for j,(n,s) in enumerate(L[:3]))+'</div>' for k,w,t,d,L in S)
says=''.join(f'<article><h2>{e(t)}</h2><p>{e(d)}</p><ul>{"".join(f"""<li><a href="{href(s)}">{e(n)}</a></li>""" for n,s in L[:5])}</ul><a class="line" href="#services" data-filter="{k}">See all {len(L)}<svg><use href="#long"/></svg></a></article>' for k,w,t,d,L in S)
hseg=''.join(f'<button type="button" data-go="{i}" aria-pressed="{"true" if i==0 else "false"}">{s[1]}</button>' for i,s in enumerate(S))
stages=f'<button type="button" data-f="all" aria-pressed="true"><i></i>Everything<span>{N}</span></button>'+''.join(f'<button type="button" data-f="{k}" aria-pressed="false"><i></i>{e(t)}<span>{len(L)}</span></button>' for k,w,t,d,L in S)
hits=''.join(f'<li data-g="{k}"><a href="{href(s)}">{e(n)}<svg><use href="#arr"/></svg></a></li>' for k,w,t,d,L in S for n,s in L)
nodes=''.join(f'<button type="button" data-s="{i}"><i><svg><use href="#check"/></svg></i><span>{w}</span></button>' for i,w in enumerate(['Eligibility','Documents','Filing','Approval']))
folders=''.join(f'<button type="button" class="folder {c}" data-d="{i}" aria-pressed="false"><i class="pp"><b></b><b></b><b></b></i><svg class="front" viewBox="0 0 200 150" preserveAspectRatio="none" aria-hidden="true"><path d="M0 14A14 14 0 0 1 14 0H52C66 0 68 24 84 24H186A14 14 0 0 1 200 38V150H0Z"/></svg><span><b>{n}</b>{d}</span></button>' for i,(n,d,c) in enumerate([('Private limited','7 to 10 working days','or'),('GST','3 to 7 working days','bl'),('Startup India','5 to 10 working days','gr'),('PMEGP loan','15 to 30 days or more','br')]))
def rev(r,dark,g):
    q,n,ro,s=r
    return f'<figure class="{"dk" if dark else "lt"}" data-r="{g}"{"" if g==0 else " hidden"}><blockquote>{e(q)}</blockquote><figcaption><span><b>{e(n)}</b>{e(ro)}</span><i>{"<svg><use href=#check></use></svg>" if dark else ""}{e(s)}</i></figcaption></figure>'
reviews=''.join(rev(R[a],0,g)+rev(R[b],1,g) for g,(a,b) in enumerate([(0,1),(3,4),(2,5)]))
cast=''.join(f'<li class="{"on" if i==0 else ""}"><button type="button" aria-label="{n}, {e(r)}"><img src="img/p-{k}.webp" alt="" loading="lazy"><span class="v">{n.split()[0]}</span><span class="h"><b>{n}</b>{e(r)}</span></button></li>' for i,(k,n,r) in enumerate(T))
gd=[('top-government-schemes-for-startups-and-msmes-in-india-2026-guide','Top government schemes for startups and MSMEs in India','2026 guide'),('how-to-register-a-company-in-india','How to register a company in India','Registration'),('national-agriculture-innovation-fund-naif','National Agriculture Innovation Fund (NAIF)','Funding')]
guides=''.join(f'<li class="rise"><a href="{B}{s}/"><span>{c}</span><b>{t}</b><i class="round"><svg><use href="#arr"/></svg></i></a></li>' for s,t,c in gd)
opts=''.join(f'<label><input type="radio" name="service" value="{v}"><span>{l}</span></label>' for v,l in [('Business Registration','Registration'),('IPR & Legal Protection','IPR and legal'),('Certifications & Licenses','Certificates'),('Government Funding & Loans','Funding and loans'),('Subsidy & Scheme Support','Subsidies'),('Digital & Branding Services','Branding'),('Other','Other')]).replace(' & ',' &amp; ')
def strip(L):
    a=''.join(f'<li><img src="img/c-{k}.webp" alt="{n}"></li>' for k,n in L)
    return f'<ul>{a}</ul><ul aria-hidden="true">'+re.sub('alt="[^"]*"','alt=""',a)+'</ul>'
mp=open('/tmp/gen/map.svg').read().replace('</svg>','<g class="pin small" transform="translate(668 361)"><ellipse cx="10" cy="2" rx="16" ry="4" fill="#0003"/><path d="M0 0C-8-18-26-30-26-52a26 26 0 0 1 52 0C26-30 8-18 0 0Z" fill="#ed4c1a" transform="scale(.7)"/><circle cy="-36" r="7" fill="#fff"/></g></svg>')
s=open('/tmp/gen/tpl2.html').read()
for k,v in dict(ICONS=icons,TILES=tiles,LINES=lines,BOARDS=boards,SAYS=says,HSEG=hseg,STAGES=stages,HITS=hits,NODES=nodes,FOLDERS=folders,REVIEWS=reviews,CAST=cast,GUIDES=guides,OPTS=opts,STRIP=strip(C),MAP=mp,N=str(N)).items(): s=s.replace('{{'+k+'}}',v)
assert '{{' not in s
open('/home/user/site2/index.html','w').write(s)
