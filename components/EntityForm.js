'use client'
import { useState } from 'react'
import Overlay from './Overlay'
import { useApp } from '@/lib/store'
import { PRI } from './TaskRow'

export default function EntityForm() {
  const { form, closeForm, create, update, remove } = useApp()
  const i = form.initial
  const editing = !!i.id
  const [v, setV] = useState({ title: i.title || '', priority: i.priority || 2, due: i.due || '', note: i.note || '', frog: !!i.frog })
  const [err, setErr] = useState('')
  const set = (k, x) => setV((o) => ({ ...o, [k]: x }))
  const submit = (e) => {
    e.preventDefault()
    if (!v.title.trim()) return setErr('Judul wajib diisi.')
    const row = { ...v, title: v.title.trim() }
    if (editing) update('tasks', i.id, row); else create('tasks', row)
    closeForm()
  }
  return (
    <Overlay onClose={closeForm}>
      <form className="eform" onSubmit={submit}>
        <h2>{editing ? 'Ubah' : 'Tambah'} tugas</h2>
        <label className="fld"><span>Tugas</span><input className="field" value={v.title} onChange={(e) => set('title', e.target.value)} autoFocus={!editing} /></label>
        <div className="fld"><span>Prioritas</span>
          <div className="seg" role="group">{[1, 2, 3].map((p) => <button type="button" key={p} className={v.priority === p ? 'on' : ''} style={{ '--p': PRI[p].c }} onClick={() => set('priority', p)}>P{p}</button>)}</div>
        </div>
        <label className="fld"><span>Tenggat (kosongkan kalau fleksibel)</span><input type="date" className="field" value={v.due} onChange={(e) => set('due', e.target.value)} /></label>
        <label className="fld"><span>Catatan</span><textarea className="field" value={v.note} onChange={(e) => set('note', e.target.value)} /></label>
        <label className="chkrow"><span>Jadikan frog (tugas terberat hari ini)</span><input type="checkbox" checked={v.frog} onChange={(e) => set('frog', e.target.checked)} /></label>
        {err && <p className="err">{err}</p>}
        <div className="frow">
          <button className="btn solid">Simpan</button>
          {editing && <button type="button" className="btn ghost danger" onClick={() => { if (confirm('Hapus tugas ini?')) { remove('tasks', i.id); closeForm() } }}>Hapus</button>}
        </div>
      </form>
    </Overlay>
  )
}
