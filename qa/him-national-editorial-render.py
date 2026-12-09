"""Full static editorial rehearsal. No publication, orders, or live requests."""
from pathlib import Path
from collections import Counter
from urllib.parse import urlsplit,urljoin,unquote
from lxml import html
import gzip,json,sys,re,itertools
base=Path('evidence/national-editorial')
mode=sys.argv[1]
def readlines(p):
    with gzip.open(p,'rt',encoding='utf8') as f:
        for line in f:yield json.loads(line)
def norm(s):return re.sub(r'\s+','',str(s or '')).lower()
def clean(p):return unquote(p).rstrip('/') or '/'
def route(f):
    p=f.relative_to('dist').as_posix()
    return '/'+p.removesuffix('index.html').rstrip('/') if p!='index.html' else '/'
def target(href,p):
    if not href or href.startswith('#'):return None
    try:u=urlsplit(urljoin('https://homeinternetmatch.com'+p.rstrip('/')+'/',href))
    except ValueError:return None
    if u.scheme not in ('https','http') or u.netloc.lower() not in ('homeinternetmatch.com','www.homeinternetmatch.com'):return None
    return [clean(u.path),u.query]
def strings(d,expr):return d.xpath(expr)
def txt(e):return e.text_content()
def cells(row):return [txt(c) for c in row.xpath('./th|./td')]
def normalized_number(v):return f'{v:,}' if isinstance(v,int) else str(v)
def capture():
    root=Path('dist')
    files=sorted(root.rglob('*.html'))
    source=json.loads((base/'source-inventory.json').read_text())
    assert len(files)==source['renderable'],len(files)
    assert 'Disallow: /' in (root/'robots.txt').read_text()
    assert 'X-Robots-Tag: noindex, nofollow' in (root/'_headers').read_text()
    assert not list(root.glob('sitemap*.xml')) and not (root/'_redirects').exists()
    expected={}
    with (base/'expected.jsonl').open() as f:
        for line in f:
            e=json.loads(line);expected[e['path']]=e
    counts=Counter(); errors=Counter(); examples={}
    def err(kind,value):
        errors[kind]+=1
        if len(examples.setdefault(kind,[]))<35:examples[kind].append(value)
    with gzip.open(base/'pages.jsonl.gz','wt',encoding='utf8') as out:
        for f in files:
            path=route(f);e=expected.pop(path,None);b=f.read_bytes();d=html.fromstring(b)
            original=d.xpath('//*[@data-editorial-reference]');supplemental=d.xpath('//*[@data-supplemental-editorial]')
            marker='original' if original else 'supplemental' if supplemental else None
            if mode=='candidate':
                if marker!=(e and e['kind']):err('editorialScopeMismatch',{'path':path,'expected':e and e['kind'],'actual':marker})
            elif marker:err('unexpectedBaselineEditorial',path)
            if original and supplemental:err('duplicateEditorialTemplate',path)
            if marker:counts[marker]+=1
            if e and mode=='candidate' and e['kind']=='original':
                plans={(row.getparent().getparent().get('data-editorial-plans'),row.get('data-editorial-plan')):row for row in d.xpath('//table[@data-editorial-plans]//tr[@data-editorial-plan]')}
                coverage={r.get('data-editorial-coverage'):r for r in d.xpath('//tr[@data-editorial-coverage]')}
                ziprows={r.get('data-editorial-zip'):r for r in d.xpath('//tr[@data-editorial-zip]')}
                for p in e['plans']:
                    counts['planFacts']+=1
                    row=plans.get((p['provider'],p['plan']))
                    missing=p['facts'] if row is None else [v for v in p['facts'] if norm(v) not in norm(txt(row))]
                    action=[] if row is None else row.xpath('.//a[@data-signup-provider=$p and @data-signup-plan=$o]',p=p['provider'],o=p['plan'])
                    if missing or not action:err('planFact',{'path':path,'provider':p['provider'],'plan':p['plan'],'missing':missing,'action':bool(action)})
                for p in e['coverage']:
                    counts['coverageFacts']+=1
                    row=coverage.get(p['provider'])
                    actual=[] if row is None else [norm(v) for v in cells(row)]
                    if actual!=[norm(normalized_number(v)) for v in p['cells']]:err('coverageFact',{'path':path,'provider':p['provider'],'actual':actual,'expected':p['cells']})
                for z in e['zipRows']:
                    counts['zipFacts']+=1
                    row=ziprows.get(z['zip']);actual=[] if row is None else cells(row)
                    if len(actual)!=3 or not all(norm(v) in norm(actual[1]) for v in z['providers']) or norm(str(len(z['providers']))+' wired') not in norm(actual[1]) or actual[2].strip()!=str(z['fiber']):err('zipFact',{'path':path,'zip':z['zip'],'actual':actual})
            if e and e.get('viasat') and mode=='candidate':
                v=e['viasat']; counts['viasatPages']+=1
                metrics=[norm(txt(x)) for x in d.xpath('//*[@data-supplemental-editorial]//dl[@class="se-metrics"]/div')]
                if norm('ZIP areas with Viasat FCC reports'+normalized_number(v['count'])) not in metrics:err('viasatCoverageFact',{'path':path,'expected':v['count'],'metrics':metrics})
                for plan in v['plans']:
                    actions=d.xpath('//a[@data-signup-provider="viasat" and @data-signup-plan=$p]',p=plan['name'])
                    if not actions:err('viasatPlanAction',{'path':path,'plan':plan['name']})
                    else:counts['viasatPlanActions']+=1
            if marker:
                nav=(original or supplemental)[0].xpath('./nav//a[starts-with(@href,"#")]')
                ids=set(d.xpath('//@id'))
                for a in nav:
                    if a.get('href')[1:] not in ids:err('missingEditorialAnchor',{'path':path,'href':a.get('href')})
            links={tuple(t) for href in d.xpath('//a/@href') if (t:=target(href,path)) is not None}
            orders=set()
            for a in d.xpath('//*[@data-signup-provider or @data-provider-handoff]'):
                slug=a.get('data-signup-provider') or a.get('data-provider-handoff')
                if slug:orders.add((slug,a.get('data-signup-plan',''),a.get('href','') if a.get('data-provider-handoff') else ''))
            meta={k:d.xpath('//meta[@name=$k]/@content',k=k) for k in ('robots','description')}
            meta.update(title=d.xpath('//title/text()'),canonical=d.xpath('//link[@rel="canonical"]/@href'),h1=[' '.join(txt(h).split()) for h in d.xpath('//h1')])
            if not any('noindex' in r and 'nofollow' in r for r in meta['robots']):err('missingPreviewRobots',path)
            counts['pages']+=1;counts['bytes']+=len(b);counts['links']+=len(links);counts['orderActions']+=len(orders)
            out.write(json.dumps({'file':f.relative_to(root).as_posix(),'path':path,'meta':meta,'links':sorted(links),'orders':sorted(orders),'rows':len(d.xpath('//tr')),'marker':marker},ensure_ascii=False)+'\n')
    if expected:err('missingExpectedRoutes',list(expected)[:50])
    report={'mode':mode,'counts':dict(counts),'errors':dict(errors),'examples':examples}
    (base/'capture-report.json').write_text(json.dumps(report,indent=2))
    print('NATIONAL_EDITORIAL_CAPTURE',json.dumps(report))
    assert not errors,'Nationwide static acceptance failed; inspect capture-report.json'
def compare():
    bdir=Path('baseline-national');cdir=Path('candidate-national')
    known={r['path'] for r in readlines(bdir/'pages.jsonl.gz')}
    counts=Counter();errors=Counter();examples={}
    def err(kind,value):
        errors[kind]+=1
        if len(examples.setdefault(kind,[]))<40:examples[kind].append(value)
    with gzip.open(base/'differences.jsonl.gz','wt',encoding='utf8') as out:
        for a,b in itertools.zip_longest(readlines(bdir/'pages.jsonl.gz'),readlines(cdir/'pages.jsonl.gz')):
            if not a or not b or a['file']!=b['file']:
                err('routeMismatch',{'baseline':a and a['path'],'candidate':b and b['path']});continue
            path=a['path'];counts['pages']+=1
            for k in a['meta']:
                if a['meta'][k]!=b['meta'][k]:err(k+'Changed',path)
            prior={tuple(x) for x in a['links']};now={tuple(x) for x in b['links']}
            removed=sorted(prior-now);added=sorted(now-prior)
            lost=[x for x in removed if x[0] in known and (x[0].startswith(('/internet-providers/','/provider/','/compare/')) or 'zip=' in x[1])]
            unresolved=[x for x in added if x[0] not in known and not Path(x[0]).suffix]
            lost_orders=sorted({tuple(x) for x in a['orders']}-{tuple(x) for x in b['orders']})
            if lost:err('lostGeographicOrZipLinks',{'path':path,'count':len(lost),'examples':lost[:10]})
            if unresolved:err('newUnresolvedLinks',{'path':path,'examples':unresolved[:10]})
            if lost_orders:err('lostOrderActions',{'path':path,'actions':lost_orders[:20]})
            for k,v in [('removedLinks',removed),('addedLinks',added),('lostGeographicOrZipLinks',lost),('newUnresolvedLinks',unresolved),('lostOrderActions',lost_orders)]:counts[k]+=len(v)
            if a['rows']!=b['rows']:counts['pagesWithRestructuredTables']+=1
            if removed or added or lost_orders or a['rows']!=b['rows']:out.write(json.dumps({'path':path,'removed':removed,'added':added,'lostOrders':lost_orders,'beforeRows':a['rows'],'afterRows':b['rows']},ensure_ascii=False)+'\n')
    report={'counts':dict(counts),'errors':dict(errors),'examples':examples,'baseline':json.loads((bdir/'capture-report.json').read_text()),'candidate':json.loads((cdir/'capture-report.json').read_text())}
    (base/'comparison-report.json').write_text(json.dumps(report,indent=2))
    print('NATIONAL_EDITORIAL_PARITY',json.dumps(report))
    assert counts['pages']==len(known)
    assert report['baseline']['counts']['pages']==report['candidate']['counts']['pages']==len(known)
    assert not errors,'Full rendered editorial parity failed'
if mode in ('baseline','candidate'):capture()
elif mode=='compare':compare()
else:raise ValueError(mode)
