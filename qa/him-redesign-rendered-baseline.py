from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,urljoin
from collections import Counter
import gzip,json,hashlib
class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.canonical=[]; self.robots=[]; self.description=[]; self.links=set(); self.ids=set(); self.headings=[]; self.title=[]; self.h=None; self.skip=0; self.body=hashlib.sha256(); self.rows=0
    def handle_starttag(self,t,a):
        a=dict(a)
        if t in ('script','style'): self.skip+=1
        if t=='link' and 'canonical' in a.get('rel','').split(): self.canonical.append(a.get('href',''))
        if t=='meta' and a.get('name','').lower() in ('robots','description'): getattr(self,a['name'].lower()).append(a.get('content',''))
        if t=='a' and 'href' in a: self.links.add(a['href'])
        if 'id' in a: self.ids.add(a['id'])
        if t=='title' or t in ('h1','h2','h3'): self.h=(t,[])
        if t=='tr': self.rows+=1
    def handle_endtag(self,t):
        if t in ('script','style'): self.skip=max(0,self.skip-1)
        if self.h and self.h[0]==t:
            s=' '.join(' '.join(self.h[1]).split())
            if t=='title': self.title.append(s)
            else: self.headings.append([t,s])
            self.h=None
    def handle_data(self,s):
        if self.skip:return
        s=' '.join(s.split())
        if s:self.body.update((s+'\n').encode())
        if self.h:self.h[1].append(s)
root=Path('dist')
files=sorted(root.rglob('*.html'))
assert len(files)==56812,len(files)
assert 'Disallow: /' in (root/'robots.txt').read_text()
assert 'X-Robots-Tag: noindex, nofollow' in (root/'_headers').read_text()
assert not list(root.glob('sitemap*.xml')) and not (root/'_redirects').exists()
summary=Counter()
with gzip.open('evidence/rendered-pages.jsonl.gz','wt',encoding='utf8') as out:
    for f in files:
        b=f.read_bytes(); p=Page(); p.feed(b.decode('utf8'))
        path=f.relative_to(root).as_posix()
        summary['pages']+=1;summary['htmlBytes']+=len(b);summary['links']+=len(p.links);summary['tableRows']+=p.rows
        summary['missingCanonical']+=not bool(p.canonical);summary['missingH1']+=not any(h[0]=='h1' for h in p.headings)
        summary['missingPreviewRobots']+=not any('noindex' in r and 'nofollow' in r for r in p.robots)
        out.write(json.dumps(dict(path=path,sha256=hashlib.sha256(b).hexdigest(),textHash=p.body.hexdigest(),bytes=len(b),canonical=p.canonical,robots=p.robots,description=p.description,title=p.title,headings=p.headings,links=sorted(p.links),ids=sorted(p.ids),tableRows=p.rows),ensure_ascii=False)+'\n')
Path('evidence/rendered-summary.json').write_text(json.dumps(summary,indent=2))
print(summary)
