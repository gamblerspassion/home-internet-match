from pathlib import Path
from collections import Counter
from urllib.parse import urlsplit, urljoin, unquote
import gzip,json,hashlib,itertools
baseline=Path('baseline-evidence')
candidate=Path('evidence')
def load_json(p):return json.loads(p.read_text())
def gzjson(p):
    with gzip.open(p,'rt',encoding='utf8') as f:return json.load(f)
before_source=load_json(baseline/'source-baseline.json')
after_source=load_json(candidate/'source-baseline.json')
before_routes=gzjson(baseline/'route-ledger.json.gz')
after_routes=gzjson(candidate/'route-ledger.json.gz')
source_checks={k:before_source[k]==after_source[k] for k in ['routeCount','counts','zipCount','catalogHash','handoffs']}
source_checks['routeLedgerExact']=before_routes==after_routes
source_checks['protectedFileCount']=after_source['verifiedFiles']==before_source['verifiedFiles']-26 # 21 design paths plus 2 checkout fixes and 3 brand/comparison template pins
def iter_rows(p):
    with gzip.open(p,'rt',encoding='utf8') as f:
        for line in f:yield json.loads(line)
known=set(r['path'].rstrip('/') or '/' for r in before_routes)
known.update('/'+r['path'].removesuffix('index.html').rstrip('/') if r['path']!='index.html' else '/' for r in iter_rows(baseline/'rendered-pages.jsonl.gz'))
def local_target(href,path):
    u=urlsplit(urljoin('https://homeinternetmatch.com/'+path.removesuffix('index.html'),href))
    if u.scheme not in ('http','https') or u.netloc not in ('homeinternetmatch.com','www.homeinternetmatch.com'):return None
    return unquote(u.path).rstrip('/') or '/'
def is_asset(p):return bool(Path(p).suffix) and not p.endswith('.html')
counts=Counter();examples={}
def record(kind,datum):
    counts[kind]+=1
    if len(examples.setdefault(kind,[]))<25:examples[kind].append(datum)
with gzip.open(candidate/'rendered-differences.jsonl.gz','wt',encoding='utf8') as out:
    for a,b in itertools.zip_longest(iter_rows(baseline/'rendered-pages.jsonl.gz'),iter_rows(candidate/'rendered-pages.jsonl.gz')):
        if not a or not b or a['path']!=b['path']:
            record('pathMismatch',{'before':a and a['path'],'after':b and b['path']})
            continue
        counts['comparedPages']+=1
        path=a['path'];changes={}
        for k in ['canonical','robots','description','title']:
            if a[k]!=b[k]:record(k+'Changed',path);changes[k]=[a[k],b[k]]
        if a['tableRows']!=b['tableRows']:
            record('tableRowCountChanged',path);changes['tableRows']=[a['tableRows'],b['tableRows']]
            if b['tableRows']<a['tableRows']:record('tableRowLoss',path)
        ah=[x for x in a['headings'] if x[0]=='h1'];bh=[x for x in b['headings'] if x[0]=='h1']
        if ah!=bh:record('h1Changed',path);changes['h1']=[ah,bh]
        if a['headings']!=b['headings']:counts['headingStructureChanged']+=1
        if a['textHash']!=b['textHash']:counts['textChanged']+=1
        old,new=set(a['links']),set(b['links'])
        removed=sorted(old-new);added=sorted(new-old)
        if removed:
            counts['pagesWithRemovedLinks']+=1;counts['removedLinkReferences']+=len(removed);changes['removedLinks']=removed
        if added:
            counts['pagesWithAddedLinks']+=1;counts['addedLinkReferences']+=len(added);changes['addedLinks']=added
        for href in added:
            target=local_target(href,path)
            if target and target not in known and not is_asset(target):
                record('newUnresolvedInternalTarget',{'page':path,'href':href,'target':target})
        oldids=set(a['ids']);newids=set(b['ids'])
        removed_ids=sorted(oldids-newids)
        if removed_ids:counts['pagesWithRemovedIds']+=1;changes['removedIds']=removed_ids
        if changes:out.write(json.dumps({'path':path,**changes},ensure_ascii=False)+'\n')
report={'sourceChecks':source_checks,'counts':dict(counts),'examples':examples,'baseline':load_json(baseline/'rendered-summary.json'),'candidate':load_json(candidate/'rendered-summary.json'),'limitations':['Customer-facing technology discovery uses any positive reported coverage; the historical benchmark remains in supporting study details. Consumer-first presentation moves original plan highlights ahead of research; table counts and link deltas are evaluated across all routes. Rendered table-row counts do not prove exact cell content parity. Text fingerprints intentionally change for design copy; review all reported link, ID and heading changes. Baseline itself has legacy test failures. This is a preview comparison, not production indexing or order acceptance.']}
(candidate/'national-parity-report.json').write_text(json.dumps(report,indent=2))
print(json.dumps(report,indent=2))
critical=['pathMismatch','canonicalChanged','robotsChanged','descriptionChanged','titleChanged','h1Changed','tableRowLoss','newUnresolvedInternalTarget']
assert all(source_checks.values()),'Protected source/route/catalog drift'
assert counts['comparedPages']==56812,'Incomplete page comparison'
assert not any(counts[k] for k in critical),'National parity gate failed; inspect report'

# Reference composition verification: city ZIP data rows are partitioned into visible and supporting tables; original data rows and links remain in HTML.

# Recheck the approved adaptive cards and compact phone-only presentation against the original production inventory.
