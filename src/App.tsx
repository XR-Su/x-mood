import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { ArrowDownToLine, ArrowLeft, ArrowRight, ArrowUpFromLine, Check, ChevronLeft, ChevronRight, CircleHelp, Leaf, LockKeyhole, Menu, X } from 'lucide-react'
import { type Answers, type Entry, type Records, STORAGE_KEY, formatDate, localDate, mergeEntries, parseBackup, questions, ratingOptions, readRecords, recommended, writeRecords } from './model'

type View = 'home' | 'practice' | 'result' | 'journal' | 'backup'
const numerals = ['一', '二', '三']

function Bamboo({ className = '' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 300 500" fill="none" aria-hidden="true">
    <g stroke="currentColor" strokeLinecap="round">
      <path d="M143 500C143 346 150 178 156 -8M194 500c-6-140-8-265 4-413M92 500c12-124 13-227 9-343" strokeWidth="3" />
      <path d="M145 367l10 1m-8-79l10 1m-8-78l10 1m-8-76l10 1M188 408l11 1m-12-81l11 1m-9-80l10 1m-8-80l10 1M89 414l10 1m-7-68l10 1m-8-68l10 1" strokeWidth="2" />
      <path d="M152 201c-33-36-61-49-91-55m91 55c-25-38-48-55-77-63m80 85c26-38 49-54 78-64m-79 64c35-30 62-37 91-39M151 296c-31-31-58-42-85-45m85 45c-21-38-43-56-70-65m70 119c31-30 57-40 83-43m-83 43c22-37 43-53 72-61M192 258c-25-29-47-39-69-44m69 44c-17-35-35-48-58-55m58 121c29-32 52-43 76-47m-76 47c19-35 39-50 64-57M101 305c-26-26-47-34-72-36m72 36c-16-30-34-44-57-52m56 111c24-24 44-31 67-35m-67 35c17-30 33-42 55-48" strokeWidth="1.5" />
      <path d="M60 146c22 2 44 14 62 32-27-5-45-15-62-32Zm15-8c22 5 38 18 51 36-22-9-38-20-51-36Zm158 21c-20 8-37 22-50 42 23-10 38-23 50-42Zm12 25c-24 3-44 12-61 26 25-2 45-11 61-26ZM66 251c22 1 43 10 59 25-24-3-43-11-59-25Zm15-20c21 6 36 18 48 36-21-8-36-19-48-36Zm153 76c-21 2-40 11-56 26 23-3 42-11 56-26Zm-11-18c-20 6-35 17-46 35 20-8 35-18 46-35Z" fill="currentColor" fillOpacity=".42" strokeWidth=".5" />
    </g>
  </svg>
}

function MountainLandscape() {
  return <svg className="mountain-landscape" viewBox="0 0 500 460" preserveAspectRatio="xMidYMax slice" fill="none" aria-hidden="true">
    <path d="M0 310 57 257 98 275 171 170 229 245 269 207 355 302 403 250 500 320V460H0Z" fill="#83b7a4" fillOpacity=".38"/>
    <path d="M0 355 83 283 130 315 208 226 273 317 323 276 396 335 444 295 500 340V460H0Z" fill="#579d89" fillOpacity=".32"/>
    <path d="m0 391 92-58 52 24 68-58 60 56 48-31 80 46 56-30 44 31v89H0Z" fill="#428874" fillOpacity=".28"/>
    <g stroke="#e9f4e7" strokeLinecap="round" opacity=".8">
      <path d="M34 337c56-11 78 9 135 0s71-4 107 1M154 363c46-8 71 8 116 0s82-5 126 2M29 400c44-8 68 5 103 0m167 5c39-7 72 5 119-1" strokeWidth="3"/>
      <path d="M77 349h56m150 33h78M68 416h110" strokeWidth="1.5"/>
    </g>
    <g stroke="#447f70" strokeOpacity=".36" strokeLinecap="round">
      <path d="m138 240 33-46 22 29m-4 39 19-23 23 30M44 300l14-13 17 7"/>
      <path d="M227 104c8-7 15-7 23 0m0 0c8-7 15-7 23 0"/>
    </g>
  </svg>
}

function Seal({ children }: { children: React.ReactNode }) {
  return <span className="seal" aria-hidden="true">{children}</span>
}

function App() {
  const [initial] = useState(() => {
    try { return { records: readRecords(window.localStorage), error: '' } }
    catch { return { records: {} as Records, error: '无法读取本地记录。为保护数据，暂时无法保存或导入，请检查浏览器存储设置。' } }
  })
  const [records, setRecords] = useState<Records>(initial.records)
  const [view, setView] = useState<View>('home')
  const [today, setToday] = useState(localDate)
  const [practiceDate, setPracticeDate] = useState(today)
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<(number | null)[]>([null, null, null])
  const [rating, setRating] = useState('')
  const [chooseRating, setChooseRating] = useState(false)
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [message, setMessage] = useState(initial.error)
  const [menuOpen, setMenuOpen] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const update = () => setToday(localDate())
    const timer = window.setInterval(update, 30_000)
    window.addEventListener('focus', update)
    document.addEventListener('visibilitychange', update)
    return () => { window.clearInterval(timer); window.removeEventListener('focus', update); document.removeEventListener('visibilitychange', update) }
  }, [])

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY && event.key !== null) return
      try { setRecords(readRecords(window.localStorage)) }
      catch { setMessage('无法同步其他页面中的记录，请检查浏览器存储。') }
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  const todayEntry = records[today]
  const go = (next: View) => { setView(next); setMenuOpen(false); if (!initial.error) setMessage(''); window.scrollTo(0, 0) }
  const start = () => {
    const date = localDate()
    const entry = records[date]
    setToday(date); setPracticeDate(date); setAnswers(entry ? [...entry.answers] : [null, null, null]); setRating(entry?.rating ?? '')
    setStep(0); setChooseRating(false); go('practice')
  }
  const persist = (next: Records): boolean => {
    if (initial.error) { setMessage(initial.error); return false }
    try { writeRecords(window.localStorage, next); setRecords(next); return true }
    catch { setMessage('保存失败，请检查浏览器存储空间或隐私设置。'); return false }
  }
  const nextStep = () => {
    if (answers[step] === null) return
    if (step < 2) setStep(step + 1)
    else {
      const selected = answers as Answers
      const previous = records[practiceDate]
      const unchanged = previous?.answers.every((answer, i) => answer === selected[i])
      setRating(unchanged && previous ? previous.rating : recommended(selected))
      setChooseRating(false); go('result')
    }
  }
  const complete = () => {
    if (localDate() !== practiceDate) { setToday(localDate()); setMessage('已经进入新的一天，请重新开始今天的修习。'); setView('home'); return }
    const entry: Entry = { date: practiceDate, answers: answers as Answers, rating }
    try {
      const current = readRecords(window.localStorage)
      if (persist({ ...current, [practiceDate]: entry })) { setMessage(''); setView('home'); window.scrollTo(0, 0) }
    } catch { setMessage('无法读取本地记录，未保存本次修习。') }
  }
  const download = () => {
    const blob = new Blob([JSON.stringify({ version: 1, entries: Object.values(records).sort((a, b) => a.date.localeCompare(b.date)) }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a'); link.href = url; link.download = `竹间备份-${localDate()}.json`; link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const importFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (initial.error) { setMessage(initial.error); return }
    try {
      const entries = parseBackup(await file.text())
      // Re-read storage to avoid overwriting changes from another open tab.
      const current = readRecords(window.localStorage)
      const result = mergeEntries(current, entries)
      if (persist(result.records)) setMessage(`导入完成：新增 ${result.added} 条，跳过已有记录 ${result.skipped} 条。`)
    } catch { setMessage('备份文件无效或无法读取，未导入任何记录。') }
  }

  const year = month.getFullYear(), monthIndex = month.getMonth()
  const firstDay = new Date(year, monthIndex, 1).getDay()
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const currentMonth = new Date(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1, 1)
  const selectedEntry = selectedDate ? records[selectedDate] : undefined
  const dateParts = today.split('-')

  return <div className="app-shell">
    <header className="header">
      <div className="header-inner">
        <button className="brand" onClick={() => go('home')} aria-label="竹间，回到首页"><span className="brand-mark"><Leaf size={19} strokeWidth={1.5}/></span><span className="brand-name">竹间</span><span className="brand-sub">每日心境</span></button>
        <nav className={`nav ${menuOpen ? 'nav-open' : ''}`} aria-label="主导航">
          <button className={['home', 'practice', 'result'].includes(view) ? 'active' : ''} onClick={() => go('home')}>今日修习</button>
          <button className={view === 'journal' ? 'active' : ''} onClick={() => { setMonth(currentMonth); setSelectedDate(null); go('journal') }}>心境手札</button>
          <button className={view === 'backup' ? 'active' : ''} onClick={() => go('backup')}>数据备份</button>
        </nav>
        <div className="header-right"><span>一日一修 · 慢慢来</span><button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? '关闭菜单' : '打开菜单'} aria-expanded={menuOpen}>{menuOpen ? <X size={21}/> : <Menu size={21}/>}</button></div>
      </div>
    </header>

    {message && <div className="notice" role="status">{message}{!initial.error && <button aria-label="关闭提示" onClick={() => setMessage('')}><X size={16}/></button>}</div>}

    {view === 'home' && <main className="home main-width">
      <div className="home-top"><span><span className="tiny-dot"/> 给心留一方小小的庭院</span><span>THE ART OF SLOWING DOWN</span></div>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line"/> 每日心境修习 <span className="eyebrow-en">A MOMENT FOR YOU</span></div>
          <h1>慢下来，<br/><span>听见自己的心。</span></h1>
          <p className="hero-desc">日子不必匆忙，心也不必赶路。<br/>在这里，留一刻给自己，安顿今日的心绪。</p>
          <div className="hero-action"><button className="primary-button" onClick={start}>{todayEntry ? '重新觉察今日' : '开始今日修习'} <ArrowRight size={17}/></button><span>约需 1 分钟</span></div>
          <div className="hero-quote"><span>“</span><p>不问昨日，不惧明日。<br/>此刻，便是最好的开始。</p></div>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="art-frame"><div className="art-sun"/><MountainLandscape/><Bamboo className="bamboo"/><div className="art-poem">竹影清浅<br/>心自从容</div><div className="art-stamp">竹<br/>间</div><span className="art-caption">A QUIET MOMENT · 竹间</span></div><div className="art-outline"/></div>
      </section>
      <section className="today-strip" aria-label="今日状态">
        <div className="today-date"><span className="date-number">{dateParts[2]}</span><div><strong>{dateParts[0]} <span>/</span> {dateParts[1]}</strong><small>今日 · 宜静心</small></div></div>
        <div className="strip-divider"/><div className="today-status"><span className="status-icon">{todayEntry ? <Check size={18}/> : <Leaf size={18}/>}</span><div><strong>{todayEntry ? '今日已修习' : '今日尚未修习'}</strong><small>{todayEntry ? `今日心境 · ${todayEntry.rating}` : '不早不晚，现在刚刚好'}</small></div></div>
        <button className="text-link" onClick={start}>{todayEntry ? '查看并修改' : '去静心'} <ArrowRight size={15}/></button>
      </section>
      <section className="home-bottom"><div><span className="section-index">01 / A LITTLE REMINDER</span><h2>心有留白，日子生香。</h2><p>这不是一场关于坚持的考验，而是一次与自己的温柔相见。</p></div><div className="bottom-note"><Seal>静</Seal><span>允许自己有情绪<br/>也允许一切慢慢来</span></div></section>
    </main>}

    {view === 'practice' && <main className="inner-page practice-page">
      <button className="back-link" onClick={() => step === 0 ? go('home') : setStep(step - 1)}><ArrowLeft size={16}/> {step === 0 ? '返回首页' : '上一个问题'}</button>
      <div className="practice-heading"><span className="section-index">A MOMENT OF MINDFULNESS</span><p>给自己一点时间，慢慢来。</p></div>
      <div className="progress" aria-label={`第 ${step + 1} 题，共 3 题`}>{questions.map((_, i) => <span className={i <= step ? 'filled' : ''} key={i}/>)}</div>
      <section className="question-card" key={step}>
        <div className="question-count">第 {numerals[step]} 问 <span>/</span> 〇 三</div>
        <h1>{questions[step].title}</h1><p className="question-note">{questions[step].note}</p>
        <div className="options" role="radiogroup" aria-label={questions[step].title}>{questions[step].options.map((option, i) => <button key={option} role="radio" aria-checked={answers[step] === i} className={`option ${answers[step] === i ? 'selected' : ''}`} onClick={() => setAnswers(answers.map((answer, n) => n === step ? i : answer))}><span className="option-symbol">{String.fromCharCode(65 + i)}</span><span>{option}</span><span className="option-check">{answers[step] === i && <Check size={15}/>}</span></button>)}</div>
        <button className="primary-button next-button" disabled={answers[step] === null} onClick={nextStep}>{step === 2 ? '看看今日心境' : '继续'} <ArrowRight size={17}/></button>
      </section>
      <div className="page-footnote"><Leaf size={15}/> 如实感受，没有标准答案</div>
    </main>}

    {view === 'result' && <main className="inner-page result-page"><button className="back-link" onClick={() => { setStep(2); go('practice') }}><ArrowLeft size={16}/> 返回修改</button>
      <section className="result-card"><div className="result-ornament"><Leaf size={20}/></div><span className="section-index">YOUR MOMENT OF TODAY</span><p className="result-label">今日心境</p><h1>{rating}</h1><div className="result-line"/><p className="result-description">心有所感，皆值得被温柔以待。<br/>接纳此刻的自己，就是修习的开始。</p>
        <button className="change-rating" onClick={() => setChooseRating(!chooseRating)} aria-expanded={chooseRating}>{chooseRating ? '收起其他心境' : '换一个更贴切的心境'} <ChevronRight size={14}/></button>
        {chooseRating && <div className="rating-grid" role="radiogroup" aria-label="选择心境评价">{ratingOptions.map((item) => <button key={item} role="radio" aria-checked={item === rating} className={item === rating ? 'selected' : ''} onClick={() => { setRating(item); setChooseRating(false) }}>{item}</button>)}</div>}
        <button className="primary-button complete-button" onClick={complete}>收下今日心境 <ArrowRight size={17}/></button><small>轻触收下，完成今日修习</small>
      </section></main>}

    {view === 'journal' && <main className="main-width subpage"><div className="subpage-heading"><div><span className="section-index">A RECORD OF DAYS</span><h1>心境手札</h1><p>一页一日，记下与自己相处的时光。</p></div><Seal>记</Seal></div>
      <div className="journal-layout"><section className="calendar-card"><div className="calendar-heading"><div><span>时光手札</span><h2>{year} 年 {monthIndex + 1} 月</h2></div><div className="calendar-controls"><button onClick={() => { setMonth(new Date(year, monthIndex - 1, 1)); setSelectedDate(null) }} aria-label="上个月"><ChevronLeft size={18}/></button><button disabled={month >= currentMonth} onClick={() => { setMonth(new Date(year, monthIndex + 1, 1)); setSelectedDate(null) }} aria-label="下个月"><ChevronRight size={18}/></button></div></div>
        <div className="calendar-grid weekdays">{'日一二三四五六'.split('').map(d => <span key={d}>{d}</span>)}</div><div className="calendar-grid days">{Array.from({ length: firstDay }, (_, i) => <span key={`empty-${i}`}/>)}{Array.from({ length: daysInMonth }, (_, i) => { const date = localDate(new Date(year, monthIndex, i + 1)); const entry = records[date]; return <button key={date} className={`${date === today ? 'is-today' : ''} ${date === selectedDate ? 'is-selected' : ''}`} onClick={() => setSelectedDate(date)} aria-label={`${formatDate(date)}，${entry ? entry.rating : '无记录'}`}><span>{i + 1}</span>{entry && <i/>}</button> })}</div><div className="calendar-legend"><i/> 有过一次与自己的相见</div>
      </section><aside className="journal-detail">{selectedDate ? <><span className="section-index">{formatDate(selectedDate)}</span>{selectedEntry ? <><h2>{selectedEntry.rating}</h2><p className="detail-intro">这一日，你曾停下来听见自己。</p><div className="detail-answers">{questions.map((question, i) => <div key={question.title}><small>{question.title}</small><strong>{question.options[selectedEntry.answers[i]]}</strong></div>)}</div>{selectedDate === today && <button className="text-link" onClick={start}>修改今日记录 <ArrowRight size={15}/></button>}</> : <><h2>一页留白</h2><p className="detail-intro">这一天没有记录。<br/>留白也是日子的一部分。</p>{selectedDate === today && <button className="text-link" onClick={start}>开始今日修习 <ArrowRight size={15}/></button>}</>}</> : <><span className="section-index">A QUIET REFLECTION</span><div className="detail-leaf"><Leaf size={30} strokeWidth={1}/></div><h2>翻一翻，<br/>走过的日子。</h2><p className="detail-intro">点选日期，看看那一天的心境。<br/>没有记录的日子，也无需介怀。</p></>}</aside></div>
    </main>}

    {view === 'backup' && <main className="main-width subpage"><div className="subpage-heading"><div><span className="section-index">KEEP YOUR MEMORIES SAFE</span><h1>数据备份</h1><p>为这些与自己相处的时光，留一份安心。</p></div><Seal>藏</Seal></div>
      <div className="backup-layout"><section className="backup-card"><div className="backup-icon"><ArrowDownToLine size={22}/></div><h2>导出手札</h2><p>将所有心境记录保存为备份文件，妥善保管在自己的设备上。</p><button className="outline-button" onClick={download} disabled={!!initial.error}>导出备份 <ArrowRight size={16}/></button></section><section className="backup-card"><div className="backup-icon"><ArrowUpFromLine size={22}/></div><h2>导入手札</h2><p>从备份文件中恢复记录。已有日期会保留本地记录，不会被覆盖。</p><input ref={fileRef} type="file" accept=".json,application/json" className="visually-hidden" onChange={importFile}/><button className="outline-button" onClick={() => fileRef.current?.click()} disabled={!!initial.error}>选择备份文件 <ArrowRight size={16}/></button></section></div>
      <div className="privacy-note"><LockKeyhole size={18}/><div><strong>只属于你的小小天地</strong><p>记录仅保存在当前浏览器。清除浏览器数据、更换浏览器或设备可能导致记录丢失，建议定期备份。</p></div></div><div className="privacy-note subtle"><CircleHelp size={18}/><div><strong>关于离线使用</strong><p>在支持的浏览器中，首次联网加载完成后可离线使用。请通过 localhost 或 HTTPS 访问，离线功能才可生效。</p></div></div>
    </main>}

    <footer><div className="main-width footer-inner"><span><Leaf size={14}/> 竹间 <i/> 给心一处安放</span><span>不慌不忙 · 自在生长</span></div></footer>
  </div>
}

export default App
