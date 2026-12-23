import { ArrowRight, EnvelopeSimple, GithubLogo, GraduationCap, LinkedinLogo } from '@phosphor-icons/react'
import { contact, education, experience, personalInfo } from '../data'
import type { Language } from '../i18n/LanguageContext'
import { books } from '../lib/books'
import type { PortfolioSection } from '../SoulPortfolio'
import { MarkdownBlockView } from './MarkdownBlockView'
import Life from './Life'
import PointArt from './PointArt'
import Publications from './Publications'
import { Projects, ResearchDetails } from './Research'

const schools = [...education].sort((a, b) => b.period.localeCompare(a.period))
type Localized = { language: Language }

function Contacts({ language }: Localized) {
  const email = language === 'zh' ? '邮件' : 'Email'
  return <div className="links">
    <a href={'mailto:' + contact.email} aria-label={email}><EnvelopeSimple /><span>{email}</span></a>
    <a href={contact.github} target="_blank" rel="noreferrer" aria-label="GitHub"><GithubLogo /><span>GitHub</span></a>
    <a href={contact.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><LinkedinLogo /><span>LinkedIn</span></a>
    <a href={contact.scholar} target="_blank" rel="noreferrer" aria-label="Google Scholar">
      <GraduationCap /><span>Google Scholar</span>
    </a>
  </div>
}

function Background({ language }: Localized) {
  return personalInfo.bio[language].map(content =>
    <MarkdownBlockView key={content} block={{ type: 'paragraph', content }} />)
}

function Profile({ language, layout }: Localized & { layout: 'intro' | 'research' | 'life' }) {
  const zh = language === 'zh'
  const [work, hobbies] = personalInfo.intro[language]
  const identity = <div className="who">
    <h1>{zh ? '唐致烨' : 'Zhiye Tang'}</h1>
    <div className="alias" lang={zh ? 'en' : 'zh-CN'}>{zh ? 'ZHIYE TANG' : '唐致烨'}</div>
  </div>
  const portrait = <figure className="photo">
    <img src="/hero.webp" alt={zh ? '唐致烨的肖像' : 'Portrait of Zhiye Tang'} />
    <i /><i />
  </figure>

  return <section className={{ intro: 'hero', research: 'profile', life: 'artist' }[layout]}>
    {layout === 'intro' && <PointArt shape="wave" />}
    {layout === 'life' ? <div className="badge">{portrait}{identity}</div> : <>{portrait}{identity}</>}
    <div className="intro">
      <h3>{personalInfo.title[language]}</h3>
      {layout === 'research'
        ? <Background language={language} />
        : <p>{work}<br />{hobbies}</p>}
      <Contacts language={language} />
    </div>
  </section>
}

function Experience({ language }: Localized) {
  const zh = language === 'zh'
  return <section className="document">
    <h1>{zh ? '经历' : 'Experience'}</h1>
    <div className="duo">
      <section>
        <h2>{zh ? '工作' : 'Work'}</h2>
        <dl>
          {experience.map((entry, index) => <div key={entry.period}>
            <dt>{zh ? entry.period.replace('Present', '至今') : entry.period}</dt>
            <dd>
              <h3>{entry.company[language]}</h3>
              <p>{entry.role[language]}</p>
              {index === 0 && books[language].work.map(page => page.blocks.map((block, i) =>
                block.type === 'paragraph' && !block.content.startsWith('*') &&
                  <MarkdownBlockView key={i} block={block} />))}
            </dd>
          </div>)}
        </dl>
      </section>
      <section>
        <h2>{zh ? '教育' : 'Education'}</h2>
        <dl>
          {schools.map(entry => <div key={entry.period}>
            <dt>{entry.period}</dt>
            <dd><h3>{entry.school[language]}</h3><p>{entry.degree[language]}</p></dd>
          </div>)}
        </dl>
      </section>
    </div>
  </section>
}

type Props = Localized & { section: PortfolioSection }

export default function PortfolioContent({ section, language }: Props) {
  const zh = language === 'zh'
  switch (section) {
    case 'about':
      return <>
        <Profile language={language} layout="intro" />
        <div className="duo">
          <Projects language={language} />
          <section className="bio">
            <h2>{zh ? <>研究背景<small>BACKGROUND</small></> : 'Background'}</h2>
            <Background language={language} />
          </section>
        </div>
        <Publications language={language} />
      </>
    case 'experience':
      return <Experience language={language} />
    case 'research':
      return <>
        <div className="split">
          <Profile language={language} layout={section} />
          <Projects language={language} detailed />
        </div>
        <Publications language={language} />
        <ResearchDetails language={language} />
      </>
    case 'life':
      return <Life language={language} profile={<Profile language={language} layout={section} />}
        projects={<Projects language={language} />} />
    case 'essay':
      return <section className="document">
        <h1>{zh ? '随笔' : 'Essay'}</h1>
        <div className="publications">
          <ul>
            <li>
              <a href={zh ? '/essay/frontier.html' : '/essay/frontier-en.html'} hrefLang={zh ? 'zh-CN' : 'en'}>
                <span className="publication-meta">
                  <span>01</span>
                  <span>{zh ? '中文' : 'English'}</span>
                </span>
                <span lang="en">
                  <strong>We Must Accelerate the Open-Source Frontier</strong>
                  <span className="authors">Zhiye Tang &amp; GPT-6.3 Astra</span>
                </span>
                <ArrowRight size={19} aria-hidden="true" />
              </a>
            </li>
          </ul>
        </div>
      </section>
    case 'contact':
      return <section className="document">
        <h1>{zh ? '联系' : 'Contact'}</h1>
        <h2>{zh ? '聊研究、产品，或一张唱片。' : 'Research, products, or one more record.'}</h2>
        <p>{zh ? '欢迎写信给我，也可以在下面找到我。' : 'Feel free to write, or find me at the links below.'}</p>
        <a href={'mailto:' + contact.email}>{contact.email}</a>
        <Contacts language={language} />
      </section>
  }
}
