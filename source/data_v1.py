import html
B='https://smeexperts.in/'
G=[('start','Start your business','Choose the right structure and get it incorporated, from a private limited company to a Section 8.',[
('Private Limited Company','private-limited-company-registration'),('One Person Company (OPC)','one-person-company-opc-registration'),('Limited Liability Partnership (LLP)','limited-liability-partnership'),('ROF Registration','rof-registration'),('Section 8 Company','section-8-company-registration'),('12A & 80G Registration','12a-80g-registration')]),
('protect','Protect your business','Put your name, your work and your inventions on record as yours.',[
('Trademark Registration','trademark-registration'),('Copyright Registration','copyright-registration'),('Patent Registration','patent-registration'),('ROC Compliance','')]),
('certify','Certify your business','Hold the registrations that buyers, banks and tenders ask to see.',[
('Startup India Certification','startup-india-certification'),('GST Certification','gst-certification'),('Udyam (MSME) Registration','udyam-msme-registration'),('ISO Certification','iso-certification'),('GeM Registration','gem-registration'),('3-year Tax Exemption (80-IAC)','3-year-tax-exemption-80iac'),('Import Export Code (IEC)','import-export-code-iec-registration'),('NSIC Registration','nsic-registration'),('ZED Certification','zed-certification'),('APEDA RCMC','apeda-rcmc-registration'),('FSSAI','fssai')]),
('fund','Fund your business','Find the grant, seed fund or loan scheme that fits, and apply with a complete file.',[
('Startup India Seed Fund (SISFS)','startup-india-seed-fund-scheme-sisfs'),('PMEGP Loan','pmegp-loan'),('MUDRA Loan (PMMY)','mudra-loan-pmmy'),('CGTMSE','cgtmse'),('MSME Design Scheme','msme-design-scheme'),('RKVY-RAFTAAR','rkvy-raftaar'),('Seed Support Scheme (SSS)','seed-support-scheme-sss'),('NIDHI PRAYAS Yojana','nidhi-prayas-yojana'),('TIDE 2.0','tide-2-0'),('NAIFF','naiff'),('PMFME','pmfme'),('CMEGP','cmegp')]),
('expand','Expand your business','Look established online, with a logo, a website and marketing behind them.',[
('Logo Design','logo-design'),('Website Development','website-development'),('Digital Marketing','digital-marketing')])]
e=html.escape
def href(s): return B+s+'/' if s else '#contact'
N=sum(len(g[3]) for g in G)
panels=''.join(f'''<article class="panel" data-i="{i+1}"><h2>{e(t)}</h2><p>{e(d)}</p><ul>{''.join(f'<li><a href="{href(s)}">{e(n)}</a></li>' for n,s in L[:4])}</ul>{f'<a class="more" href="#services" data-filter="{k}">All {len(L)} services<svg><use href="#arr"/></svg></a>' if len(L)>4 else ''}</article>''' for i,(k,t,d,L) in enumerate(G))
rail=''.join(f'<button type="button" data-go="{i+1}"><i></i><span>{t.split()[0]}</span></button>' for i,(k,t,_,_) in enumerate(G))
chips=f'<button type="button" class="on" data-f="all" aria-pressed="true">All {N}</button>'+''.join(f'<button type="button" data-f="{k}" aria-pressed="false">{t.split()[0]}</button>' for k,t,_,_ in G)
rows=''.join(f'<li data-g="{k}"><a href="{href(s)}"><b>{e(n)}</b><span>{t.split()[0]}</span><svg><use href="#arr"/></svg></a></li>' for k,t,_,L in G for n,s in L)
C=[('astrobrainx','AstroBrainX'),('bookfood','Bookfood'),('credaris','Credaris'),('bhuvika','Bhuvika Bamboo Industries'),('botpey','Botpey'),('finark','FinArk'),('innoglide','Innoglide Pharmaceuticals'),('ishitva','Ishitva Group'),('farming','Farming Solutions India'),('aze','AZE Automotive'),('renttogo','Rent To Go'),('krishna','Krishna Biopellets'),('avdesign','AV Design Works'),('doodledry','Doodledry'),('courseai','Digital CourseAI'),('doongri','Tejal Rasayan Doongri'),('ramaya','The Ramaya Hair'),('vindya','Vindya Mediclinic')]
def strip(L):
    a=''.join(f'<li><img src="img/c-{k}.webp" alt="{n}"></li>' for k,n in L)
    return f'<ul>{a}</ul><ul aria-hidden="true">'+a.replace('alt="','alt="" data-n="')+'</ul>'
R=[('While I had enquired with other agencies and was informed that the process would take at least two days, I was pleasantly surprised to receive the Startup Certificate within just two hours through your team.','Venu Gopal Reddy','Founder','Startup India certificate'),
('Their team turned what could have been a lengthy process into a seamless experience, helping us secure our startup certificate and DSC in just a few hours.','Monika Chauhan','Director','Startup certificate and DSC'),
('From documentation to NIC code selection and final certificate delivery, everything was handled clearly and efficiently.','Aashu Prajapati','','Udyam registration'),
('I would like to express my sincere appreciation for the smooth and efficient processing of my PMEGP application. The entire workflow was handled with great professionalism and clarity.','Dr. Gagan Mahalwanshi','Founder & CEO','PMEGP application'),
('Their end-to-end guidance and consultancy cover every aspect of the business, making complex processes simple and actionable.','Abhay Dubey','','Business consultancy'),
('The team was professional, responsive, and made every step clear and hassle-free. Their guidance, documentation handling, and overall efficiency were impressive.','Sagar Adulkar','','Business registration')]
quotes=''.join(f'<li><figure><span>{e(s)}</span><blockquote>{e(q)}</blockquote><figcaption><b>{e(n)}</b>{", "+e(r) if r else ""}</figcaption></figure></li>' for q,n,r,s in R)
T=[('gargee','Gargee Tiwari','Director'),('mayur','Mayur Mori','Director'),('shubham','Shubham Limbale','Manager, Finance & Funding'),('naina','Naina Vaghela','Client Relationship Manager'),('ayush','Ayush Johari','Communications Manager'),('ankit','Ankit Ravat','Compliance Manager'),('arshad','Arshad Khan','Startup Support Executive')]
team=''.join(f'<li><div><img src="img/t-{k}.webp" alt="{n}" loading="lazy"></div><b>{n}</b><span>{e(r)}</span></li>' for k,n,r in T)
s=open('/tmp/gen/tpl.html').read()
for k,v in dict(PANELS=panels,RAIL=rail,CHIPS=chips,ROWS=rows,STRIP1=strip(C[:9]),STRIP2=strip(C[9:]),QUOTES=quotes,TEAM=team,N=str(N)).items(): s=s.replace('{{'+k+'}}',v)
assert '{{' not in s
open('/home/user/site/index.html','w').write(s)
