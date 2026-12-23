import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from '@phosphor-icons/react'
import type { Language } from '../i18n/LanguageContext'
import { books, type MarkdownBlock } from '../lib/books'
import { MarkdownBlockView } from './MarkdownBlockView'
import PointArt from './PointArt'
import Publications from './Publications'

const shapes = ['sphere', 'surface', 'ring'] as const

function description(blocks: MarkdownBlock[]) {
  const paragraphs = blocks.filter(block => block.type === 'paragraph')
  const first = paragraphs[0]?.content ?? ''
  const meta = first.match(/^\*([^*]+)\*$/)?.[1]
  const text = paragraphs[meta ? 1 : 0]?.content ?? ''
  return { meta, summary: text.replace(/\*\*|`/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') }
}

function Entry({ blocks }: { blocks: MarkdownBlock[] }) {
  return <article>{blocks.map((block, i) => <MarkdownBlockView key={i} block={block} />)}</article>
}

export function ResearchArchive({ language }: { language: Language }) {
  const zh = language === 'zh'
  const { research, patents } = books[language]
  return <section className="document archive">
    <a className="back" data-page href="/research/"><ArrowLeft aria-hidden="true" />{zh ? '研究精选' : 'Selected research'}</a>
    <h1>{zh ? '全部研究' : 'All research'}</h1>
    <Publications language={language} />
    <h2>{zh ? '研究项目' : 'Projects'}</h2>
    {research.map(entry => <Entry key={entry.title} blocks={entry.blocks} />)}
    <h2>{zh ? '专利' : 'Patents'}</h2>
    {patents.map(entry => <Entry key={entry.title} blocks={entry.blocks} />)}
  </section>
}

export function Projects({ language, detailed = false }: { language: Language; detailed?: boolean }) {
  const zh = language === 'zh'
  const research = books[language].research.slice(0, shapes.length)
  const dialog = useRef<HTMLDialogElement>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const entry = selected === null ? undefined : research[selected]
  useLayoutEffect(() => {
    if (entry) dialog.current?.showModal()
  }, [entry])

  const all = <a className="all" data-page href="/research/archive/" onClick={() => dialog.current?.close()}>
    {zh ? '全部研究' : 'All research'}<ArrowRight aria-hidden="true" />
  </a>

  return <section className="research">
    <div className="section-head">
      <h2>{zh ? <>研究项目<small>RESEARCH</small></> : 'Selected research'}</h2>
      {detailed && all}
    </div>
    {research.map((entry, i) => {
      const parts = entry.title.match(/^(.+?)(?:：|: )(.+)$/)
      const name = parts?.[1]
      const title = parts?.[2] ?? entry.title
      const { meta, summary } = description(entry.blocks)
      return <button className="project" key={entry.title} aria-haspopup="dialog"
        onClick={() => setSelected(i)}>
        {detailed ? <>
          <PointArt shape={shapes[i]} />
          <span className="paper">
            {name && <strong>{name}</strong>}<small>{meta}</small>
            <b>{title}</b><span>{summary}</span>
          </span>
        </> : <>{name && <strong>{name}</strong>}<span>{title}</span></>}
        <ArrowUpRight aria-hidden="true" />
      </button>
    })}
    <dialog ref={dialog} aria-label={entry?.title} onClose={() => setSelected(null)} onClick={event => {
      if (event.target === event.currentTarget) dialog.current?.close()
    }}>
      <div className="detail">
        <button className="close" aria-label={zh ? '关闭' : 'Close'} onClick={() => dialog.current?.close()}>
          <X aria-hidden="true" />
        </button>
        {entry && <Entry blocks={entry.blocks} />}
        {all}
      </div>
    </dialog>
  </section>
}
