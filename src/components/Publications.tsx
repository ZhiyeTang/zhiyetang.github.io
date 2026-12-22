import { ArrowUpRight } from '@phosphor-icons/react'
import { contact } from '../data'
import { papers, profileId } from '../data/scholar.json'
import type { Language } from '../i18n/LanguageContext'
import './publications.css'

const venues = [
  ['arXiv', 'arXiv'],
  ['IEEE Transactions on Multimedia', 'IEEE TMM'],
  ['ICMEW', 'ICMEW'],
  ['AAAI', 'AAAI'],
  ['ICME', 'ICME'],
  ['MLMC', 'MLMC'],
]

export default function Publications({ language }: { language: Language }) {
  const zh = language === 'zh'
  return <section className="publications" aria-labelledby="publications-title">
    <div className="section-head">
      <h2 id="publications-title">
        {zh ? '学术论文' : 'Publications'}
        <small>{zh && <span>PUBLICATIONS · </span>}{papers.length}</small>
      </h2>
      <a className="all" href={contact.scholar} target="_blank" rel="noreferrer">
        Google Scholar<ArrowUpRight aria-hidden="true" />
      </a>
    </div>
    <ul lang="en">
      {papers.map(({ id, title, authors, year, venue }) => {
        const label = venues.find(([name]) => venue.includes(name))?.[1] ?? venue
        const url = `https://scholar.google.com/citations?view_op=view_citation&user=${profileId}&citation_for_view=${profileId}:${id}`
        return <li key={id}>
          <a href={url} target="_blank" rel="noreferrer">
            <span className="publication-meta">
              <time>{year}</time>
              <span title={venue}>{label}</span>
            </span>
            <span>
              <strong>{title}</strong>
              <span className="authors">{authors.split(/(\bZ Tang\b)/g).map((part, i) =>
                part === 'Z Tang' ? <b key={i}>{part}</b> : part)}
              </span>
            </span>
            <ArrowUpRight size={19} aria-hidden="true" />
          </a>
        </li>
      })}
    </ul>
  </section>
}
