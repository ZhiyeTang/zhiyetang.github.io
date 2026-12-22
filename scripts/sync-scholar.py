"""Refresh the checked-in publication list from Zhiye Tang's public Scholar page."""

import argparse
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import parse_qs, urlsplit
from urllib.request import urlopen

PROFILE = 'qEj-McQAAAAJ'
OUTPUT = Path(__file__).resolve().parents[1] / 'src/data/scholar.json'
DYGSBENCH_AUTHORS = (
    'C Wang, X Li, J Yang, J Wu, J Liang, R Wang, Z Wu, Z Zheng, X Wang, X Zhang, '
    'Q Hu, J Wang, H Chen, J Zhang, Z Wu, B Yang, Z Tang, Q Zhang, X Wang, S Li, '
    'K Wang, L Li, K Yu, L Xie, S Fan, B Chen, C Luo, W Gao'
)


class ScholarPage(HTMLParser):
    def __init__(self):
        super().__init__()
        self.papers = []
        self.complete = False
        self.total = ''
        self.row = None
        self.field = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = attrs.get('class', '').split()
        if attrs.get('id') == 'gsc_bpf_more':
            self.complete = 'disabled' in attrs
        if attrs.get('id') == 'gsc_a_nn':
            self.field = 'count'
        if 'gsc_a_tr' in classes:
            self.row = dict(id='', title='', authors='', venue='', year='')
        if self.row is None:
            return
        if 'gsc_a_at' in classes:
            query = parse_qs(urlsplit(attrs['href']).query)
            owner, _, key = query['citation_for_view'][0].partition(':')
            if owner != PROFILE or not re.fullmatch(r'[\w-]+', key):
                raise ValueError('Unexpected Scholar profile or citation ID')
            self.row['id'] = key
            self.field = 'title'
        elif 'gs_gray' in classes:
            self.field = 'venue' if self.row['authors'] else 'authors'
        elif 'gs_oph' in classes:
            self.field = None
        elif 'gsc_a_y' in classes:
            self.field = 'year'

    def handle_data(self, text):
        if self.field == 'count':
            self.total += text
        elif self.field:
            self.row[self.field] += text

    def handle_endtag(self, tag):
        if self.field == 'count' and tag == 'span':
            self.field = None
        if tag in ('div', 'a', 'td', 'tr'):
            self.field = None
        if tag == 'tr' and self.row is not None:
            paper = {key: ' '.join(value.split()) for key, value in self.row.items()}
            if not all(paper.values()):
                raise ValueError(f'Incomplete publication: {paper}')
            self.papers.append(paper)
            self.row = None


def read_page(raw):
    charset = re.search(rb'charset=([\w-]+)', raw[:2048], re.I)
    page = ScholarPage()
    page.feed(raw.decode(charset[1].decode() if charset else 'utf-8'))
    page.close()
    counts = re.findall(r'\d+', page.total)
    if not page.papers or not page.complete or not counts or int(counts[-1]) != len(page.papers):
        raise ValueError('Expected a complete Scholar profile. Save the fully expanded page and retry.')
    ids = {paper['id'] for paper in page.papers}
    if len(ids) != len(page.papers):
        raise ValueError('Duplicate Scholar citation ID')
    for paper in page.papers:
        if paper['id'] == '2osOgNQ5qMEC' and paper['authors'].endswith(('...', '…')):
            paper['authors'] = DYGSBENCH_AUTHORS
    return page.papers


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('html', nargs='?', type=Path, help='Use a saved Scholar profile instead of downloading it')
    args = cli.parse_args()
    if args.html:
        raw = args.html.read_bytes()
    else:
        with urlopen(f'https://scholar.google.com/citations?user={PROFILE}&hl=en&pagesize=100', timeout=20) as response:
            raw = response.read()

    papers = read_page(raw)
    data = json.dumps({'profileId': PROFILE, 'papers': papers}, ensure_ascii=False, indent=2) + '\n'
    if not OUTPUT.exists() or OUTPUT.read_text(encoding='utf-8') != data:
        temp = OUTPUT.with_suffix('.json.tmp')
        temp.write_text(data, encoding='utf-8')
        temp.replace(OUTPUT)
    print(f'{len(papers)} publications from Google Scholar ({PROFILE})')


if __name__ == '__main__':
    main()
