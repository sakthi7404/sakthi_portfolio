import { useEffect, useRef, useState } from 'react';
import { applyTheme, isAdmin, live, reset, save, signIn, signOut, upload } from './store.js';
import './admin.css';

const PHOTO = { w: 1046, h: 1299 }, COVER = { w: 1600, h: 1000 };
const presets = [['Blue', '#1b66ff', '#1450dc', '#01030a', '#040b22'], ['Violet', '#7a4dff', '#5a2ee0', '#05020d', '#120a2b'], ['Teal', '#12b5a6', '#0b7f86', '#010808', '#04191d'], ['Green', '#22c55e', '#12803c', '#010603', '#04180c'], ['Orange', '#ff7a1a', '#c2500a', '#080301', '#1d0d04'], ['Rose', '#ff3d77', '#b81d56', '#080104', '#210612']];

// Shrinks an image in the browser and reports what was wrong with it, if anything.
async function prepare(file, target, cutout) {
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) throw new Error('Choose a PNG, JPG or WebP image.');
  const bmp = await createImageBitmap(file), k = Math.min(1, target.w * 1.3 / bmp.width, target.h * 1.3 / bmp.height);
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const x = c.getContext('2d'); x.drawImage(bmp, 0, 0, c.width, c.height);
  const notes = [`Your image is ${bmp.width} × ${bmp.height} px.`];
  if (bmp.width < target.w * .7 || bmp.height < target.h * .7) notes.push('It is smaller than the suggested size, so it can look blurry.');
  if (Math.abs(bmp.width / bmp.height / (target.w / target.h) - 1) > .12) notes.push(cutout ? 'Its shape differs from the suggested one, so it will look smaller in its space.' : 'Its shape differs from the suggested one, so the edges will be cropped.');
  if (cutout && [[2, 2], [c.width - 3, 2]].some(([a, b]) => x.getImageData(a, b, 1, 1).data[3] > 20)) notes.push('It still has a background. Remove the background first, or a box will cover the word PORTFOLIO.');
  const blob = await new Promise(r => c.toBlob(r, 'image/webp', .86));
  return { blob, notes, ok: notes.length === 1 };
}

const Field = ({ label, hint, value, onChange, area, ...p }) => <label className="fd"><span>{label}</span>{area ? <textarea rows={area} value={value || ''} onChange={e => onChange(e.target.value)} {...p} /> : <input value={value || ''} onChange={e => onChange(e.target.value)} {...p} />}{hint && <small>{hint}</small>}</label>;
const Lines = ({ value, ...p }) => { // one item per line
  const [t, set] = useState(value.join('\n'));
  useEffect(() => { if (t.split('\n').map(x => x.trim()).filter(Boolean).join('\n') !== value.join('\n')) set(value.join('\n')); }, [value]);
  return <Field area={4} {...p} value={t} onChange={v => { set(v); p.onChange(v.split('\n').map(x => x.trim()).filter(Boolean)); }} />;
};
function Picture({ label, value, onChange, size, cutout, hint }) {
  const [msg, setMsg] = useState(null), [busy, setBusy] = useState(false);
  const pick = async e => {
    const file = e.target.files[0]; e.target.value = ''; if (!file) return; setBusy(true); setMsg(null);
    try { const r = await prepare(file, size, cutout); onChange(await upload(r.blob, file.name.replace(/\.\w+$/, '') + '.webp')); setMsg(r); }
    catch (x) { setMsg({ notes: [x.message || 'The image could not be read. Try another file.'] }); }
    setBusy(false);
  };
  return <div className={'pic' + (cutout ? ' tall' : '')}><div className="view" style={{ aspectRatio: `${size.w}/${size.h}` }}>{value ? <img src={value} alt="" /> : <span>No image yet</span>}</div>
    <div><strong>{label}</strong><p>Best size: <b>{size.w} × {size.h} px</b>. {hint}</p>
      <label className="btn pickb">{busy ? 'Uploading…' : value ? 'Change image' : 'Choose image'}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={pick} disabled={busy} /></label>
      {msg && <p role="status" className={msg.ok ? 'fine' : 'warn'}>{msg.notes.join(' ')}</p>}</div></div>;
}
function List({ items, onChange, blank, add, title, children }) {
  const ids = useRef([]), next = useRef(0); while (ids.current.length < items.length) ids.current.push(next.current++); ids.current.length = items.length;
  const now = useRef(); now.current = items; // an upload can finish after other edits, so always change the latest version
  const put = (id, v) => { const i = ids.current.indexOf(id); if (i >= 0) onChange(now.current = now.current.map((x, n) => n === i ? { ...x, ...v } : x)); };
  const swap = (i, j) => { const a = [...items], k = ids.current; [a[i], a[j]] = [a[j], a[i]]; [k[i], k[j]] = [k[j], k[i]]; onChange(a); };
  const cut = i => { ids.current.splice(i, 1); onChange(items.filter((_, n) => n !== i)); };
  return <><ul className="list">{items.map((it, i) => { const id = ids.current[i]; return <li key={id}><div className="lh"><strong>{title(it) || 'New item'}</strong>
    <button type="button" onClick={() => swap(i, i - 1)} disabled={!i} aria-label="Move up">↑</button><button type="button" onClick={() => swap(i, i + 1)} disabled={i === items.length - 1} aria-label="Move down">↓</button><button type="button" onClick={() => cut(i)}>Remove</button></div>
    {children(it, v => put(id, v))}</li>; })}</ul><button type="button" className="btn" onClick={() => onChange([...items, structuredClone(blank)])}>{add}</button></>;
}

const tabs = ['Colors', 'Profile', 'About', 'Experience', 'Education', 'Skills', 'Projects'];

function Editor({ content, onSaved, leave }) {
  const [d, setD] = useState(() => window.claude?.hot?.data?.draft || content), [tab, setTab] = useState('Colors'), [state, setState] = useState('');
  const dirty = JSON.stringify(d) !== JSON.stringify(content);
  const set = (k, v) => { setD(o => ({ ...o, [k]: v })); setState(''); }, sub = k => v => setD(o => ({ ...o, [k]: { ...o[k], ...v } }));
  const bind = (k, f) => ({ value: d[k][f], onChange: v => { sub(k)({ [f]: v }); setState(''); } });
  useEffect(() => { applyTheme(d.theme); }, [d.theme]);
  useEffect(() => { window.claude?.hot?.snapshot?.(() => ({ draft: d })); const f = e => dirty && e.preventDefault(); addEventListener('beforeunload', f); return () => removeEventListener('beforeunload', f); }, [d, dirty]);
  const submit = async e => {
    e.preventDefault(); setState('Saving…');
    try { await save(d); onSaved(d); setState('Saved.'); } catch (x) { setState('Not saved. ' + (x.message || 'Check your connection and try again.')); }
  };
  const resume = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    if (f.type !== 'application/pdf' || f.size > 5e6) return setState('Choose a PDF under 5 MB.');
    setState('Uploading resume…'); try { sub('person')({ resume: await upload(f, f.name) }); setState('Resume uploaded. Save to use it.'); } catch (x) { setState('Not uploaded. ' + x.message); }
  };
  return <form className="ad" onSubmit={submit}>
    <div className="top"><strong>Portfolio admin</strong><span role="status">{state || (dirty ? 'You have unsaved changes.' : '')}</span>
      {dirty && <button type="button" className="btn" onClick={() => { setD(content); setState(''); }}>Discard</button>}
      <button className="btn main" disabled={!dirty || state === 'Saving…'}>Save changes</button>
      <a className="btn" href="#home">View site</a>{live && <button type="button" className="btn" onClick={leave}>Sign out</button>}</div>
    {!live && <p className="note">Preview mode: changes are saved in this browser only. Connect Supabase to publish them for everyone.{' '}<button type="button" onClick={() => { const r = reset(); setD(r); onSaved(r); setState('Original content restored.'); }}>Restore original content</button></p>}
    <div className="tabs" role="group" aria-label="Sections">{tabs.map(t => <button type="button" key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>{t}</button>)}</div>
    <div className="pane"><h1>{tab}</h1>
      {tab === 'Colors' && <><div className="presets">{presets.map(([n, main, glow, top, bottom]) => <button type="button" key={n} onClick={() => set('theme', { main, glow, top, bottom })}><i style={{ background: `linear-gradient(135deg,${top} 45%,${main} 45%)` }} />{n}</button>)}</div>
        <div className="g2">{[['main', 'Main color', 'Buttons, PORTFOLIO text and 3D objects'], ['glow', 'Background glow', 'Soft light at the top of the page'], ['top', 'Background, top', 'Keep it very dark'], ['bottom', 'Background, bottom', 'Keep it dark so white text is readable']].map(([k, l, h]) => <Field key={k} type="color" label={l} hint={h} {...bind('theme', k)} />)}</div>
        <div className="sample"><b>PORTFOLIO</b><span className="btn main">Explore My Work</span></div></>}
      {tab === 'Profile' && <><Picture label="Profile photo" cutout size={PHOTO} value={d.person.photo} onChange={photo => sub('person')({ photo })} hint="PNG or WebP with the background removed, head near the top, shoulders touching the bottom edge." />
        <div className="g2"><Field label="Full name" required {...bind('person', 'name')} /><Field label="Phone" type="tel" {...bind('person', 'phone')} /><Field label="Large title" {...bind('person', 'roleBig')} /><Field label="Small title" {...bind('person', 'roleSmall')} />
          <Field label="Email" type="email" required hint="Contact form messages go here" {...bind('person', 'email')} /><Field label="Availability" {...bind('person', 'availability')} />
          <Field label="LinkedIn link" type="url" {...bind('person', 'linkedin')} /><Field label="Behance link" type="url" {...bind('person', 'behance')} /><Field label="GitHub link" type="url" hint="Leave empty to hide it" {...bind('person', 'github')} /><Field label="Resume link" type="url" {...bind('person', 'resume')} /></div>
        {live && <label className="btn pickb">Upload new resume (PDF)<input type="file" accept="application/pdf" onChange={resume} /></label>}
        <Field label="Introduction line" area={3} {...bind('person', 'line')} /><Lines label="Short points beside the photo" hint="One per line, three looks best" {...bind('person', 'strengths')} /></>}
      {tab === 'About' && <><Field label="Main text" area={5} {...bind('about', 'lead')} /><Field label="Smaller text" area={4} {...bind('about', 'text')} /></>}
      {tab === 'Experience' && <List items={d.experience} onChange={v => set('experience', v)} add="Add experience" title={x => x.role} blank={{ org: '', role: '', start: '', end: 'Present', highlight: '', points: [] }}>{(x, put) => <><div className="g2">
        <Field label="Role" required value={x.role} onChange={role => put({ role })} /><Field label="Company" required value={x.org} onChange={org => put({ org })} /><Field label="Start" placeholder="Oct 2026" value={x.start} onChange={start => put({ start })} /><Field label="End" placeholder="Present" value={x.end} onChange={end => put({ end })} /></div>
        <Field label="Highlight (optional)" value={x.highlight} onChange={highlight => put({ highlight })} /><Lines label="What you did" hint="One point per line" value={x.points} onChange={points => put({ points })} /></>}</List>}
      {tab === 'Education' && <><List items={d.education.schools} onChange={schools => sub('education')({ schools })} add="Add education" title={x => x.name} blank={{ name: '', place: '', when: '', score: '' }}>{(x, put) => <div className="g2">
        <Field label="Course" required value={x.name} onChange={name => put({ name })} /><Field label="Institution" value={x.place} onChange={place => put({ place })} /><Field label="Completed" placeholder="May 2026" value={x.when} onChange={when => put({ when })} /><Field label="Score" value={x.score} onChange={score => put({ score })} /></div>}</List>
        <h2>Certifications</h2><List items={d.education.certificates} onChange={certificates => sub('education')({ certificates })} add="Add certification" title={x => x.name} blank={{ name: '', date: '' }}>{(x, put) => <div className="g2">
          <Field label="Name" required value={x.name} onChange={name => put({ name })} /><Field label="Date" placeholder="Dec 2025" value={x.date} onChange={date => put({ date })} /></div>}</List></>}
      {tab === 'Skills' && <List items={d.skills} onChange={v => set('skills', v)} add="Add skill group" title={x => x.name} blank={{ name: '', items: [] }}>{(x, put) => <><Field label="Group name" required value={x.name} onChange={name => put({ name })} /><Lines label="Skills" hint="One per line" value={x.items} onChange={items => put({ items })} /></>}</List>}
      {tab === 'Projects' && <List items={d.projects} onChange={v => set('projects', v)} add="Add project" title={x => x.title} blank={{ image: '', title: '', type: 'Mobile App Design', url: '' }}>{(x, put) => <><Picture label="Cover image" size={COVER} value={x.image} onChange={image => put({ image })} hint="JPG, PNG or WebP, landscape." />
        <div className="g2"><Field label="Title" required value={x.title} onChange={title => put({ title })} /><Field label="Type" list="types" value={x.type} onChange={type => put({ type })} /></div><Field label="Case study link" type="url" required placeholder="https://www.behance.net/gallery/…" value={x.url} onChange={url => put({ url })} /></>}</List>}
      <datalist id="types"><option>Mobile App Design</option><option>Web Design</option><option>Branding</option></datalist>
    </div></form>;
}

function SignIn({ done }) {
  const [msg, setMsg] = useState('');
  const go = async e => { e.preventDefault(); const f = new FormData(e.target); setMsg('Signing in…'); try { await signIn(f.get('email'), f.get('password')); done(); } catch (x) { setMsg(x.message || 'Sign-in failed. Try again.'); } };
  return <form className="ad login" onSubmit={go}><h1>Portfolio admin</h1><label className="fd"><span>Email</span><input name="email" type="email" autoComplete="username" required /></label><label className="fd"><span>Password</span><input name="password" type="password" autoComplete="current-password" required /></label><button className="btn main">Sign in</button><p role="status">{msg}</p></form>;
}

export default function Admin({ content, onSaved }) {
  const [ok, setOk] = useState(live ? null : true);
  useEffect(() => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, 0); if (live) isAdmin().then(setOk, () => setOk(false)); return () => { document.documentElement.style.scrollBehavior = ''; applyTheme(content.theme); }; }, []);
  return <><div id="sky" />{ok === null ? null : ok ? <Editor content={content} onSaved={onSaved} leave={async () => { await signOut(); setOk(false); }} /> : <SignIn done={() => setOk(true)} />}</>;
}
