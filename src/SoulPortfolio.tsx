import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { ArrowRight, Globe } from '@phosphor-icons/react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { useLanguageContext } from './i18n/LanguageContext'
import LedWear from './components/LedWear'
import PortfolioContent from './components/PortfolioContent'

gsap.registerPlugin(useGSAP)

const pages = [
  { id: 'about', en: 'About', zh: '简介' },
  { id: 'experience', en: 'Experience', zh: '经历' },
  { id: 'research', en: 'Research', zh: '研究' },
  { id: 'life', en: 'Life', zh: '生活' },
  { id: 'essay', en: 'Essay', zh: '随笔' },
  { id: 'contact', en: 'Contact', zh: '联系' },
] as const

export type PortfolioSection = typeof pages[number]['id']

function pageFromUrl() {
  const [, name, subpage] = location.pathname.split('/')
  const page = pages.find(item => item.id === name) ?? pages[0]
  return { page, archive: page.id === 'research' && subpage === 'archive' }
}

export default function SoulPortfolio() {
  const { language, setLanguage } = useLanguageContext()
  const zh = language === 'zh'
  const [{ page, archive }, setAddress] = useState(pageFromUrl)
  const index = pages.indexOf(page)
  const next = pages[(index + 1) % pages.length]
  const frame = useRef<HTMLDivElement>(null)
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    const readAddress = () => setAddress(pageFromUrl())
    window.addEventListener('popstate', readAddress)
    return () => window.removeEventListener('popstate', readAddress)
  }, [])

  useLayoutEffect(() => {
    document.documentElement.lang = zh ? 'zh-CN' : 'en'
    document.title = (zh ? '唐致烨' : 'Zhiye Tang') + ' · ' + page[language]
  }, [page, language, zh])

  useLayoutEffect(() => {
    window.scrollTo(0, 0)
    if (!frame.current?.querySelector('nav')?.contains(document.activeElement) && location.pathname !== '/') {
      main.current?.focus({ preventScroll: true })
    }
  }, [page, archive])

  useGSAP(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.from(main.current, { opacity: .8, duration: .18, clearProps: 'opacity' })
  }, { scope: frame, dependencies: [page, archive], revertOnUpdate: true })

  function onPageClick(event: MouseEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[data-page]')
    if (!link) return
    event.preventDefault()
    if (link.pathname === location.pathname) return
    history.pushState(null, '', link.href)
    setAddress(pageFromUrl())
  }

  function onNavKey(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.metaKey || event.ctrlKey) return
    const tabs = event.currentTarget.querySelectorAll('a')
    const current = Array.from(tabs).findIndex(tab => tab === event.target)
    const target = {
      ArrowLeft: (current + pages.length - 1) % pages.length,
      ArrowRight: (current + 1) % pages.length,
      Home: 0,
      End: pages.length - 1,
      ' ': current,
    }[event.key]
    if (target === undefined) return
    event.preventDefault()
    tabs[target].focus()
    tabs[target].click()
  }

  return <div className="wrap" ref={frame} data-section={page.id} onClick={onPageClick}>
    <header>
      <a className="brand" data-page href="/" aria-label={zh ? '唐致烨 · 首页' : 'Zhiye Tang · Home'}>
        <svg className="mark" viewBox="0 0 56 30" fill="#55ffff" aria-hidden="true">
          <path d="M0 0H25V6H20V11H15V16H10V21H6V24H25V30H0V19H5V14H10V9H15V6H0Z"/>
          <path d="M28 0H53V6H44V30H37V6H28Z"/>
          <rect fill="#ff56ff" x="50" y="24" width="6" height="6"/>
        </svg>
      </a>
      <nav aria-label={zh ? '主页栏目' : 'Portfolio sections'} onKeyDown={onNavKey}>
        {pages.map(item => <a key={item.id} data-page href={`/${item.id}/`} aria-current={item === page ? 'page' : undefined}>
          {item[language]}
        </a>)}
      </nav>
      <button className="lang" aria-label={zh ? '切换到英文' : 'Switch to Chinese'} onClick={() => setLanguage(zh ? 'en' : 'zh')}>
        <Globe aria-hidden="true" />{zh ? 'EN' : '中文'}
      </button>
    </header>
    <main ref={main} tabIndex={-1} aria-label={page[language]}>
      <PortfolioContent section={page.id} language={language} archive={archive} />
    </main>
    <footer>
      <div className="pages">
        <strong>{String(index + 1).padStart(2, '0')}</strong>
        <div>
          {pages.map(item => <a key={item.id} data-page href={`/${item.id}/`} aria-label={item[language]}
            title={item[language]} aria-current={item === page ? 'page' : undefined} />)}
        </div>
        {String(pages.length).padStart(2, '0')}
      </div>
      <a data-page href={`/${next.id}/`}>
        <span>{next.id === 'about' ? zh ? '返回' : 'Back to' : zh ? '下一页' : 'Next'}</span>
        {next[language]}<ArrowRight aria-hidden="true" />
      </a>
    </footer>
    <LedWear emission={frame} />
  </div>
}
