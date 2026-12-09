"""Compare research table cells independently of table layout and row order."""
import argparse, gzip, json, re
from pathlib import Path
from html.parser import HTMLParser
from collections import Counter
import hashlib

def norm(s):
    return ' '.join(s.split())

class Rows(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.row=None
        self.cell=None
        self.rows=Counter()
        self.skip=0
    def handle_starttag(self,tag,attrs):
        if tag in ('script','style'): self.skip+=1
        if tag=='tr': self.row=[]
        if tag in ('td','th') and self.row is not None: self.cell=[]
        if tag=='br' and self.cell is not None: self.cell.append(' ')
    def handle_data(self,data):
        if self.cell is not None and not self.skip: self.cell.append(data)
    def handle_endtag(self,tag):
        if tag in ('script','style'): self.skip=max(0,self.skip-1)
        if tag in ('td','th') and self.cell is not None and self.row is not None:
            self.row.append(norm(''.join(self.cell)));self.cell=None
        if tag=='tr' and self.row is not None:
            if self.row: self.rows[tuple(self.row)]+=1
            self.row=None;self.cell=None

def capture(root,out):
    files=sorted(Path(root).rglob('*.html'))
    assert len(files)==56812,len(files)
    count=0
    with gzip.open(out,'wt',encoding='utf-8') as f:
        for path in files:
            p=Rows();p.feed(path.read_text(encoding='utf-8'))
            count+=sum(p.rows.values())
            f.write(json.dumps({'path':path.relative_to(root).as_posix(),'rows':[[list(row),n] for row,n in sorted(p.rows.items())]},ensure_ascii=False)+'\n')
    print(json.dumps({'pages':len(files),'rows':count,'output':str(out)}))

def compare(before,after,out):
    from itertools import zip_longest
    counts=Counter()
    samples=[]
    with gzip.open(before,'rt',encoding='utf-8') as a,gzip.open(after,'rt',encoding='utf-8') as b,gzip.open(str(out)+'.details.jsonl.gz','wt',encoding='utf-8') as detail:
        for x,y in zip_longest(a,b):
            assert x and y,'Incomplete capture'
            x,y=json.loads(x),json.loads(y)
            assert x['path']==y['path'],'Different page inventories'
            counts['pages']+=1
            old=Counter({tuple(r):n for r,n in x['rows']})
            new=Counter({tuple(r):n for r,n in y['rows']})
            missing,added=old-new,new-old
            counts['baselineRows']+=sum(old.values())
            counts['candidateRows']+=sum(new.values())
            counts['unmatchedBaselineRows']+=sum(missing.values())
            counts['addedOrChangedRows']+=sum(added.values())
            if missing:
                counts['pagesWithUnmatchedRows']+=1
                row={'path':x['path'],'missing':[[list(r),n] for r,n in sorted(missing.items())],'added':[[list(r),n] for r,n in sorted(added.items())]}
                detail.write(json.dumps(row,ensure_ascii=False)+'\n')
                if len(samples)<15:samples.append(row)
    assert counts['pages']==56812
    report={'counts':dict(counts),'examples':samples,'interpretation':'Unmatched rows may be intentional label or formatting changes, but require value-level review. Exact cell text multiset ignores row ordering and movement between tables, not data changes.'}
    Path(out).write_text(json.dumps(report,indent=2,ensure_ascii=False))
    print(json.dumps(report['counts']))
    assert counts['unmatchedBaselineRows']==0,'Unmatched research rows require reconciliation; inspect details'

if __name__=='__main__':
    a=argparse.ArgumentParser()
    sub=a.add_subparsers(dest='mode',required=True)
    c=sub.add_parser('capture');c.add_argument('root');c.add_argument('out')
    c=sub.add_parser('compare');c.add_argument('before');c.add_argument('after');c.add_argument('out')
    args=a.parse_args()
    if args.mode=='capture':capture(args.root,args.out)
    else:compare(args.before,args.after,args.out)
