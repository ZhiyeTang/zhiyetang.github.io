import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight, X } from '@phosphor-icons/react'
import type { Language } from '../i18n/LanguageContext'
import { books, type MarkdownBlock } from '../lib/books'
import { MarkdownBlockView } from './MarkdownBlockView'
import PointArt from './PointArt'

const shapes = ['sphere', 'surface', 'ring'] as const

function description(blocks: MarkdownBlock[]) {
  const content = blocks[0]?.type === 'heading' && blocks[0].level === 2 ? blocks.slice(1) : blocks
  const first = content[0]
  const meta = first?.type === 'paragraph' ? first.content.match(/^\*([^*]+)\*$/)?.[1] : undefined
  const body = meta ? content.slice(1) : content
  const text = body.find(block => block.type === 'paragraph')?.content ?? ''
  return { meta, body, summary: text.replace(/\*\*|`/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') }
}

function Entry({ blocks }: { blocks: MarkdownBlock[] }) {
  return <article>{blocks.map((block, i) => <MarkdownBlockView key={i} block={block} />)}</article>
}

export function ResearchDetails({ language }: { language: Language }) {
  const zh = language === 'zh'
  const { research, patents } = books[language]
  const groups = [
    { title: zh ? '专利' : 'Patents', entries: patents },
    { title: zh ? '其他研究项目' : 'Other projects', entries: research.slice(shapes.length) },
  ]
  return groups.map(({ title, entries }) => entries.length > 0 && (
    <section className="research-list" key={title}>
      <h2>{title}<small>{entries.length}</small></h2>
      {entries.map(({ title, blocks }) => {
        const { meta, body } = description(blocks)
        return <article key={title}>
          <div>
            <h3>{title}</h3>
            {meta && <em>{meta}</em>}
          </div>
          <div>
            {body.map((block, i) => <MarkdownBlockView key={i} block={block} />)}
          </div>
        </article>
      })}
    </section>
  ))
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

  return <section className="research">
    <div className="section-head">
      <h2>{zh ? <>研究项目<small>RESEARCH</small></> : 'Selected research'}</h2>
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
      </div>
    </dialog>
  </section>
}
