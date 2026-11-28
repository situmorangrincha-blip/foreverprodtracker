'use client'
import { useState } from 'react'
import Overlay from '@/components/Overlay'
import { useApp } from '@/lib/store'
import { Tabs, Empty } from '@/components/ui'

const fmt = (s) => new Date(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
const words = (s) => (s.trim() ? s.trim().split(/\s+/).length : 0)

function Body() {
  const { data, create, update, remove, notify } = useApp()
  const [reading, setReading] = useState(null)
  const [editor, setEditor] = useState(null)
  const [filter, setFilter] = useState('semua')
  const [err, setErr] = useState('')
  const list = data.posts.filter((p) => filter === 'semua' || p.kind === filter)

  const save = (e) => {
    e.preventDefault()
    if (!editor.title.trim()) return setErr('Judul wajib diisi.')
    const row = { title: editor.title.trim(), body: editor.body, kind: editor.kind }
    if (editor.id) update('posts', editor.id, row); else create('posts', row)
    setEditor(null); setReading(null); setErr('')
  }
  const del = (id) => { if (confirm('Hapus tulisan ini?')) { remove('posts', id); setReading(null); notify('Tulisan dihapus.') } }

  return (
    <section className="page writing">
      <div className="page-head">
        <h1>Tulisan</h1>
        <button className="btn solid sm" onClick={() => setEditor({ title: '', body: '', kind: 'opini' })}>+ Tulis baru</button>
      </div>
      <Tabs tabs={[['semua', 'Semua'], ['opini', 'Opini'], ['fiksi', 'Fiksi']]} value={filter} onChange={setFilter} extra={<span className="count">{data.posts.length} tulisan</span>} />
      {list.length === 0 && <Empty>Belum ada tulisan.</Empty>}
      <ul className="plist">
        {list.map((p, i) => (
          <li key={p.id} style={{ '--i': i }}>
            <button className="prow" onClick={() => setReading(p)}>
              <span className={`kind ${p.kind}`}>{p.kind}</span>
              <span className="ptitle">{p.title}</span>
              <span className="pex">{p.body.slice(0, 150)}{p.body.length > 150 ? '…' : ''}</span>
              <span className="pmeta">{fmt(p.created_at)} · {Math.max(1, Math.round(words(p.body) / 200))} menit baca</span>
            </button>
          </li>
        ))}
      </ul>
      {reading && (
        <Overlay side wide onClose={() => setReading(null)}>
          <article className="read">
            <span className={`kind ${reading.kind}`}>{reading.kind}</span>
            <h2>{reading.title}</h2>
            <p className="pmeta">{fmt(reading.created_at)}</p>
            <div className="body">{reading.body.split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)}</div>
            <div className="wfoot"><button className="btn ghost sm" onClick={() => { setEditor(reading); setReading(null) }}>Edit</button><button className="btn ghost sm" onClick={() => del(reading.id)}>Hapus</button></div>
          </article>
        </Overlay>
      )}
      {editor && (
        <Overlay side wide onClose={() => setEditor(null)}>
          <form className="editor" onSubmit={save}>
            <div className="seg">{['opini', 'fiksi'].map((k) => <button type="button" key={k} className={editor.kind === k ? 'on' : ''} onClick={() => setEditor({ ...editor, kind: k })}>{k}</button>)}</div>
            <input className="ed-title" placeholder="Judul" value={editor.title} onChange={(e) => setEditor({ ...editor, title: e.target.value })} autoFocus />
            <textarea className="ed-body" placeholder="Mulai menulis. Pisahkan paragraf dengan baris kosong." value={editor.body} onChange={(e) => setEditor({ ...editor, body: e.target.value })} />
            {err && <p className="err">{err}</p>}
            <button className="btn solid">Simpan tulisan</button>
          </form>
        </Overlay>
      )}
    </section>
  )
}
export default function Page() {
  const { data } = useApp()
  if (!data) return <p className="muted pad">Memuat…</p>
  return <Body />
}
