export const questions = [
  { title: '此刻，你的心绪如何？', note: '不必急着改变，只需如实感受。', options: ['平静', '略有波澜', '烦躁', '疲惫'] },
  { title: '今天面对事情时，你通常如何？', note: '回望这一天，对自己多一些理解。', options: ['从容应对', '偶有着急', '常常急躁', '尚未留意'] },
  { title: '此刻，最想给自己什么？', note: '选一个此刻最需要的，轻轻收下。', options: ['片刻安静', '放慢脚步', '多些耐心', '顺其自然'] },
] as const

export const ratings = [
  ['从容自若', '心有微澜', '静中有躁', '平静如水'],
  ['波澜不惊', '心绪微澜', '心绪起伏', '心有波澜'],
  ['烦而能定', '心绪烦扰', '心浮气躁', '心绪烦扰'],
  ['倦而从容', '倦意渐浓', '身心俱疲', '倦意未歇'],
] as const

export const ratingOptions: string[] = [...new Set(ratings.flat())]
export type Answers = [number, number, number]
export type Entry = { date: string; answers: Answers; rating: string }
export type Records = Record<string, Entry>
export const STORAGE_KEY = 'zhujian.records.v1'

export function localDate(date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function recommended(answers: Answers): string {
  return ratings[answers[0]][answers[1]]
}

function validDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(0)
  date.setFullYear(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}

export function isEntry(value: unknown): value is Entry {
  if (!value || typeof value !== 'object') return false
  const entry = value as Record<string, unknown>
  return validDate(entry.date) && Array.isArray(entry.answers) && entry.answers.length === 3 &&
    entry.answers.every((answer) => Number.isInteger(answer) && answer >= 0 && answer < 4) &&
    typeof entry.rating === 'string' && ratingOptions.includes(entry.rating)
}

export function parseBackup(text: string): Entry[] {
  const data: unknown = JSON.parse(text)
  if (!data || typeof data !== 'object') throw new Error('备份格式不正确')
  const backup = data as Record<string, unknown>
  if (backup.version !== 1 || !Array.isArray(backup.entries) || !backup.entries.every(isEntry)) {
    throw new Error('备份格式不正确，未导入任何记录')
  }
  const dates = backup.entries.map((entry: Entry) => entry.date)
  if (new Set(dates).size !== dates.length) throw new Error('备份包含重复日期，未导入任何记录')
  return backup.entries
}

export function mergeEntries(current: Records, entries: Entry[]): { records: Records; added: number; skipped: number } {
  const records = { ...current }
  let added = 0
  let skipped = 0
  for (const entry of entries) {
    if (Object.hasOwn(records, entry.date)) skipped++
    else { records[entry.date] = entry; added++ }
  }
  return { records, added, skipped }
}

export function readRecords(storage: Storage): Records {
  const raw = storage.getItem(STORAGE_KEY)
  if (!raw) return {}
  const entries = parseBackup(raw)
  return Object.fromEntries(entries.map((entry) => [entry.date, entry]))
}

export function writeRecords(storage: Storage, records: Records): void {
  storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, entries: Object.values(records) }))
}

export function formatDate(key: string): string {
  const [year, month, day] = key.split('-').map(Number)
  return `${year}年${month}月${day}日`
}
