import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { ArrowRight, CaretDown, Pause, Play, SkipBack, SkipForward, SpeakerHigh, SpeakerSlash, VinylRecord, Waveform } from '@phosphor-icons/react'
import recordSelections from '../data/records.json'
import type { Language } from '../i18n/LanguageContext'
import { paintVgaImage } from '../lib/ledDisplay'
import './life.css'

const featuredOrder: Record<string, number> = { 'brown-sugar': 0, 'songs-in-the-key-of-life': 1 }
const records = [...recordSelections].sort((a, b) =>
  (featuredOrder[a.id] ?? 2) - (featuredOrder[b.id] ?? 2),
)

const tracks = [
  { title: 'Isn’t She Lovely', artist: 'Stevie Wonder', source: '/audio/isnt-she-lovely.mp3', album: 'songs-in-the-key-of-life' },
  { title: 'Touching God', artist: 'Daniel Caesar', source: '/audio/touching-god.mp3', album: 'son-of-spergy' },
  { title: 'Really Love', artist: 'D’Angelo', source: '/audio/really-love.mp3', album: 'black-messiah' },
]

const copy = {
  zh: {
    rotation: '最近循环', play: '播放', pause: '暂停', prev: '上一首', next: '下一首',
    seek: '播放进度', volume: '音量', mute: '静音', unmute: '取消静音', error: '音频加载失败，请重试。',
    collection: '我的唱片', record: '选择唱片', nextRecord: '换一张唱片',
  },
  en: {
    rotation: 'In rotation', play: 'Play', pause: 'Pause', prev: 'Previous track', next: 'Next track',
    seek: 'Playback position', volume: 'Volume', mute: 'Mute', unmute: 'Unmute', error: 'The track could not load. Try playing it again.',
    collection: 'Record collection', record: 'Choose a record', nextRecord: 'Next record',
  },
}

function RecordCollection({ language }: { language: Language }) {
  const t = copy[language]
  const [index, setIndex] = useState(0)
  const record = records[index]
  const cover = useRef<HTMLCanvasElement>(null)
  const [painted, setPainted] = useState('')
  return <details className="record-library">
    <summary>
      <VinylRecord size={20} aria-hidden="true" />{t.collection}
      <small>{records.length}</small><CaretDown aria-hidden="true" />
    </summary>
    <div className="record-selection">
      <div className="record-cover">
        <img src={record.image} loading="lazy" alt="" hidden={painted === record.id} onLoad={event => {
          if (cover.current && paintVgaImage(cover.current, event.currentTarget, false)) setPainted(record.id)
        }} />
        <canvas ref={cover} width={176} height={176} aria-hidden="true" hidden={painted !== record.id} />
      </div>
      <div>
        <div aria-live="polite">
          <h3>{record.title}</h3>
          <p>{record.artist} · {record.year}</p>
          <p>{record.note[language]}</p>
        </div>
        <div className="record-actions">
          <select value={index} aria-label={t.record} onChange={event => setIndex(Number(event.currentTarget.value))}>
            {records.map((entry, i) => <option key={entry.id} value={i}>{entry.title}</option>)}
          </select>
          <button type="button" onClick={() => setIndex((index + 1) % records.length)}>
            {t.nextRecord}<ArrowRight aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  </details>
}

function timeLabel(time: number) {
  const seconds = Math.floor(time)
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
}

type Props = { language: Language; profile: ReactNode; projects: ReactNode }

export default function Life({ language, profile, projects }: Props) {
  const t = copy[language]
  const player = useRef<HTMLAudioElement>(null)
  const [trackIndex, selectTrack] = useState(0)
  const [status, setStatus] = useState<'paused' | 'playing' | 'error'>('paused')
  const [muted, setMuted] = useState(false)
  const [volume, setVolume] = useState(1)
  const [position, setPosition] = useState(0)
  const [duration, setDuration] = useState(0)
  const playing = status === 'playing'
  const track = tracks[trackIndex]
  const album = records.find(record => record.id === track.album)
  const next = (trackIndex + 1) % tracks.length

  useEffect(() => {
    const audio = player.current
    if (!audio) return
    audio.src = tracks[0].source
    return () => audio.pause()
  }, [])

  function toggleTrack(index: number) {
    const audio = player.current
    if (!audio) return
    if (index === trackIndex && !audio.paused && status !== 'error') {
      audio.pause()
      return
    }
    if (index !== trackIndex || status === 'error') {
      selectTrack(index)
      setPosition(0)
      setDuration(0)
      setStatus('paused')
      audio.src = tracks[index].source
    }
    const source = audio.src
    void audio.play().catch(error => {
      if (player.current === audio && audio.src === source && error.name !== 'AbortError') setStatus('error')
    })
  }

  return <>
    <div className="studio">
      {profile}
      <div className="deck" data-playing={playing}>
        <audio
          ref={player} preload="metadata" hidden muted={muted}
          onPlay={() => setStatus('playing')}
          onPause={event => setStatus(event.currentTarget.error ? 'error' : 'paused')}
          onError={() => setStatus('error')}
          onEnded={() => toggleTrack(next)}
          onLoadedMetadata={event => {
            const length = event.currentTarget.duration
            setDuration(Number.isFinite(length) ? length : 0)
          }}
          onTimeUpdate={event => setPosition(event.currentTarget.currentTime)}
        />
        <div className="sleeve">
          <div className="vinyl" />
          <img src={album?.image} alt={album?.title ?? ''} />
        </div>
        <div className="transport">
          <div aria-live="polite"><strong>{track.title}</strong><span>{track.artist}</span></div>
          <button type="button" aria-label={t.prev} onClick={() => toggleTrack((trackIndex + tracks.length - 1) % tracks.length)}>
            <SkipBack weight="fill" aria-hidden="true" />
          </button>
          <button className="play" type="button" aria-label={playing ? t.pause : t.play} onClick={() => toggleTrack(trackIndex)}>
            {playing ? <Pause weight="fill" aria-hidden="true" /> : <Play weight="fill" aria-hidden="true" />}
          </button>
          <button type="button" aria-label={t.next} onClick={() => toggleTrack(next)}>
            <SkipForward weight="fill" aria-hidden="true" />
          </button>
        </div>
        <div className="playback">
          <input
            type="range" min="0" max={duration} step=".1" disabled={!duration}
            value={Math.min(position, duration)} aria-label={t.seek}
            aria-valuetext={timeLabel(position) + ' / ' + timeLabel(duration)}
            style={{ '--fill': (duration ? position / duration * 100 : 0) + '%' } as CSSProperties}
            onChange={event => {
              const time = event.currentTarget.valueAsNumber
              if (player.current) player.current.currentTime = time
              setPosition(time)
            }}
          />
          <button type="button" aria-label={muted ? t.unmute : t.mute} onClick={() => setMuted(!muted)}>
            {muted ? <SpeakerSlash aria-hidden="true" /> : <SpeakerHigh aria-hidden="true" />}
          </button>
          <input
            type="range" min="0" max="1" step=".05" value={volume}
            aria-label={t.volume} aria-valuetext={Math.round(volume * 100) + '%'}
            style={{ '--fill': volume * 100 + '%' } as CSSProperties}
            onChange={event => {
              const audio = player.current
              if (!audio) return
              audio.volume = event.currentTarget.valueAsNumber
              setVolume(audio.volume)
              if (audio.volume > 0) setMuted(false)
            }}
          />
        </div>
        {status === 'error' && <p role="status">{t.error}</p>}
      </div>
    </div>
    <div className="duo">
      {projects}
      <section className="playlist">
        <h2>{t.rotation}{language === 'zh' && <small>IN ROTATION</small>}</h2>
        {tracks.map((entry, index) => {
          const selected = trackIndex === index
          const Icon = selected ? playing ? Pause : Waveform : Play
          return <button
            key={entry.source} type="button" aria-current={selected}
            aria-label={`${selected && playing ? t.pause : t.play} ${entry.title}, ${entry.artist}`}
            onClick={() => toggleTrack(index)}
          >
            <small>{String(index + 1).padStart(2, '0')}</small>
            <strong>{entry.title}</strong><span>{entry.artist}</span>
            <Icon weight="fill" aria-hidden="true" />
          </button>
        })}
      </section>
    </div>
    <RecordCollection language={language} />
  </>
}
