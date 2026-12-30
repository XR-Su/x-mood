import test from 'node:test'
import assert from 'node:assert/strict'
import { localDate, mergeEntries, parseBackup, ratingOptions, ratings, readRecords, recommended, writeRecords } from '../src/model.ts'

const entry = (date, rating = '从容自若') => ({ date, answers: [0, 0, 0], rating })

test('all sixteen answer combinations use the agreed four-character table', () => {
  for (let mood = 0; mood < 4; mood++) for (let response = 0; response < 4; response++) {
    const rating = recommended([mood, response, 3])
    assert.equal(rating, ratings[mood][response])
    assert.equal([...rating].length, 4)
    assert.ok(ratingOptions.includes(rating))
  }
})

test('dates use the local calendar day', () => {
  assert.equal(localDate(new Date(2026, 0, 2, 0, 1)), '2026-01-02')
  assert.equal(localDate(new Date(2026, 11, 31, 23, 59)), '2026-12-31')
})

test('backup validates dates, options and duplicates before importing', () => {
  const backup = (entries) => JSON.stringify({ version: 1, entries })
  assert.deepEqual(parseBackup(backup([entry('2024-02-29')])), [entry('2024-02-29')])
  assert.throws(() => parseBackup(backup([entry('2025-02-29')])))
  assert.throws(() => parseBackup(backup([entry('2026-01-01'), entry('2026-01-01')])))
  assert.throws(() => parseBackup(backup([{ ...entry('2026-01-01'), answers: [0, 1, 4] }])))
  assert.throws(() => parseBackup(backup([entry('2026-01-01', '不是预设')])))
  assert.throws(() => parseBackup('{'))
})

test('merge preserves local entries and reports skipped dates', () => {
  const existing = entry('2026-01-01')
  const result = mergeEntries({ [existing.date]: existing }, [entry('2026-01-01', '心绪微澜'), entry('2026-01-02')])
  assert.equal(result.records['2026-01-01'].rating, '从容自若')
  assert.equal(result.added, 1)
  assert.equal(result.skipped, 1)
})

test('storage round trip and corrupted data fail safely', () => {
  const values = new Map()
  const storage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
  const records = { '2026-01-01': entry('2026-01-01') }
  writeRecords(storage, records)
  assert.deepEqual(readRecords(storage), records)
  storage.setItem('zhujian.records.v1', '{broken')
  assert.throws(() => readRecords(storage))
})
