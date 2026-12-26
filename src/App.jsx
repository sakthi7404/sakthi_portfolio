import { createContext, useContext, useEffect, useState } from 'react';
import { applyTheme, link, live } from './store.js';
import { startMotion } from './motion.js';
import { startReveal } from './reveal.js';

const out = { target: '_blank', rel: 'noopener' };
const Content = createContext(), use = () => useContext(Content);
function Socials() {
  const { person } = use(), list = [['LinkedIn', person.linkedin], ['Behance', person.behance], ['GitHub', person.github], ['Email', 'mailto:' + person.email]].filter(s => s[1]);
  return <ul className="social">{list.map(([n, u]) => <li key={n}><a href={n === 'Email' ? u : link(u)} {...(n === 'Email' ? {} : out)}>{n}</a></li>)}</ul>;
}

function Nav() {
  const { person } = use();
  const [open, setOpen] = useState(false);
  const flip = () => {
    const el = document.documentElement, m = el.dataset.mode === 'light' ? 'dark' : 'light';
    el.dataset.mode = m;
    try { localStorage.setItem('mode', m); } catch {}
  };
  useEffect(() => {
    const k = e => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, []);
  return <header><div className="bar glass">
    <a className="logo" href="#home" aria-label="Sakthi Poornima, home">S.</a>
    <nav id="nav" className={open ? 'open' : ''} onClick={() => setOpen(false)}>
      {['Home', 'About', 'Experience', 'Education', 'Skills', 'Projects', 'Contact'].map(n => <a key={n} href={'#' + n.toLowerCase()}>{n}</a>)}
    </nav>
    <button className="mode" onClick={flip} aria-label="Switch light and dark theme"><i /></button>
    <a className="btn main" data-magnet href={link(person.resume)} {...out}>Download Resume</a>
    <button className="menu" aria-expanded={open} aria-controls="nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}><i /><i /><i /></button>
  </div></header>;
}

const Slot = ({ obj }) => <div className="slot" data-obj={obj} aria-hidden="true" />; // the 3D object follows this box

const Hero = () => { const { person } = use(); return <section id="home">
  <div className="word" data-par=".3" aria-hidden="true">{[...'Portfolio'].map((c, i) => <span key={i} style={{ '--i': i }}>{c}</span>)}</div>
  <div className="who" data-par=".14"><img src={person.photo} alt={`Portrait of ${person.name}`} width="1046" height="1299" fetchpriority="high" /><img className="tint" src={person.photo} alt="" /></div>
  <div className="intro" data-par="-.1">
    <p className="hello">Hello, I'm</p>
    <h1>{person.name}</h1>
    <p className="lock"><b>{person.roleBig}</b> <span>{person.roleSmall}</span></p>
    <div className="acts"><a className="btn main" data-magnet href="#projects">Explore My Work</a><a className="btn" data-magnet href={link(person.resume)} {...out}>Download Resume</a></div>
  </div>
  <div className="aside" data-par="-.18"><p>{person.line}</p><ul>{person.strengths.map(x => <li key={x}>{x}</li>)}</ul><Socials /></div>
</section>; };

const About = () => { const { about } = use(); return <section id="about"><div className="wrap split">
  <div><h2>About me</h2>
    <p className="big">{about.lead.split(' ').map((w, i) => <span key={i}>{w} </span>)}</p>
    <p className="lede">{about.text}</p></div>
  <Slot obj="workspace" />
</div></section>; };

const Experience = () => { const { experience } = use(); return <section id="experience"><div className="wrap split flip">
  <Slot obj="briefcase" />
  <div><h2>Experience</h2>
    <div className="line"><i className="fill" />{experience.map((e, i) => <details key={i} className="job glass" open>
      <summary><span className="when">{e.start} – {e.end}</span><h3>{e.role}</h3><span className="org">{e.org}</span></summary>
      {e.highlight && <p className="hi">{e.highlight}</p>}
      <ul>{e.points.map(p => <li key={p}>{p}</li>)}</ul>
    </details>)}</div></div>
</div></section>; };

const Education = () => { const { education } = use(); return <section id="education"><div className="wrap split">
  <div><h2>Education</h2>
    <ul className="schools">{education.schools.map((s, i) => <li key={i}><div><p className="when">{s.when}</p><h3>{s.name}</h3><p className="org">{s.place}</p></div>{s.score && <p className="score">{s.score}</p>}</li>)}</ul>
    <h4>Certifications</h4>
    <ul className="certs">{education.certificates.map((c, i) => <li key={i}><span>{c.name}</span><span>{c.date}</span></li>)}</ul></div>
  <Slot obj="cap" />
</div></section>; };

// 24px line icons, one per skill
const icons = {
  Figma: 'M4 8h16M4 16h16M8 4v16M16 4v16',
  Canva: 'M4 4h16v16H4zM4 16l5-5 4 4 2-2 5 5M15.5 8.500h.01',
  'Adobe Illustrator': 'm12 2 5 10-3 6h-4l-3-6 5-10ZM12 2v9M12 11a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3M9 22h6',
  'Adobe Photoshop': 'm12 3 9 5-9 5-9-5 9-5ZM3 12.500l9 5 9-5M3 17l9 5 9-5',
  HTML: 'm8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',
  CSS: 'M9 4H8a3 3 0 0 0-3 3v2a3 3 0 0 1-2 3 3 3 0 0 1 2 3v2a3 3 0 0 0 3 3h1M15 4h1a3 3 0 0 1 3 3v2a3 3 0 0 0 2 3 3 3 0 0 0-2 3v2a3 3 0 0 1-3 3h-1',
  JavaScript: 'M3 5h18v14H3zM7 9.500l3 2.500-3 2.500M13 15h4',
  Java: 'M5 10h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5v-5ZM17 11h1.500a2.500 2.500 0 0 1 0 5H17M9 3c-1 1.500 1 2.500 0 4M13 3c-1 1.500 1 2.500 0 4',
  'AI Video creation': 'M3 7h12v12H3zM15 11l6-3v10l-6-3M7.500 10.500v5l4-2.500-4-2.500ZM19 1.500v4M17 3.500h4',
  'Content Writing': 'M4 20l1-4L16 5l3 3L8 19l-4 1ZM13 20h7',
  Branding: 'M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12ZM8.500 14 7 22l5-3 5 3-1.500-8M9.500 9l1.800 1.800 3.500-3.500',
  'Ads Campaign': 'M4 10v4h3l9 5V5l-9 5H4ZM7 14v5h3v-3.300M19 9.500a4 4 0 0 1 0 5',
};
for (const k of Object.keys(icons)) icons[k.toLowerCase()] = icons[k];
const spark = 'M12 3l2.200 6.800L21 12l-6.800 2.200L12 21l-2.200-6.800L3 12l6.800-2.200L12 3Z'; // used for any new skill
const Skills = () => { const { skills } = use(); return <section id="skills"><div className="wrap">
  <h2>Skills &amp; Tools</h2><p className="lede">A blend of design creativity and technical knowledge to create exceptional digital experiences</p>
  <div className="sk">{skills.map((g, i) => <div key={i} className="glass" data-spot><h3>{g.name}</h3>
    <ul>{g.items.map(x => <li key={x}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[x.toLowerCase()] || spark} /></svg>{x}</li>)}</ul></div>)}</div>
</div></section>; };

const Projects = () => { const { projects, person } = use(); return <section id="projects"><div className="wrap">
  <h2>Featured Projects</h2><p className="lede">A collection of my design work, showcasing user-centered mobile applications</p>
  <ul className="grid">
    {projects.map((p, i) => <li key={i} data-tilt><a href={link(p.url)} {...out}>
      <img src={p.image} alt={`${p.title} preview`} width="1388" height="774" loading="lazy" decoding="async" />
      <span className="cap"><span>{p.type}</span><strong>{p.title}</strong><em>View Case Study</em></span></a></li>)}
    <li data-tilt><a className="all" href={link(person.behance)} {...out}><strong>Explore More</strong><span>See everything on Behance</span></a></li>
  </ul>
</div></section>; };

function Contact() {
  const { person } = use();
  const [f, set] = useState(() => window.claude?.hot?.data?.form || { name: '', email: '', message: '' });
  useEffect(() => { window.claude?.hot?.snapshot?.(() => ({ form: f })); }, [f]);
  const [state, setState] = useState('ready'); // ready, sending, sent, failed
  const on = k => ({ id: 'f-' + k, value: f[k], required: true, onChange: e => { set({ ...f, [k]: e.target.value }); if (state !== 'sending') setState('ready'); } });
  const submit = async e => {
    e.preventDefault();
    if (e.target.website.value) return setState('sent'); // filled in only by bots
    setState('sending');
    try {
      const r = await fetch('https://formsubmit.co/ajax/' + encodeURIComponent(person.email), { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name: f.name, email: f.email, message: f.message, _subject: 'Portfolio message from ' + f.name, _template: 'table' }) });
      const d = await r.json();
      if (!r.ok || String(d.success) !== 'true') throw new Error(d.message);
      setState('sent'); set({ name: '', email: '', message: '' });
    } catch (x) { console.warn('Form not sent:', x); setState('failed'); }
  };
  return <section id="contact"><div className="wrap">
    <div className="split top"><h2>Have an idea? Let's create something meaningful.</h2><Slot obj="plane" /></div>
    <div className="cols">
      <div className="links">
        <a href={'mailto:' + person.email}><span>Email</span><b>{person.email}</b></a>
        <a href={'tel:' + person.phone}><span>Phone</span><b>{person.phone}</b></a>
        <a href={link(person.linkedin)} {...out}><span>LinkedIn</span><b>Connect on LinkedIn</b></a>
        <a href={link(person.behance)} {...out}><span>Behance</span><b>View Portfolio</b></a>
        {person.github && <a href={link(person.github)} {...out}><span>GitHub</span><b>View code</b></a>}
        <p className="avail">{person.availability}</p>
        <a className="btn" data-magnet href={link(person.resume)} {...out}>Download Resume</a>
      </div>
      <form onSubmit={submit}>
        <label htmlFor="f-name">Your name</label><input {...on('name')} autoComplete="name" />
        <label htmlFor="f-email">Your email</label><input {...on('email')} type="email" autoComplete="email" />
        <label htmlFor="f-message">Message</label><textarea {...on('message')} rows="5" />
        <input className="trap" name="website" tabIndex="-1" autoComplete="off" aria-hidden="true" />
        <button className="btn main" data-magnet disabled={state === 'sending'}>{state === 'sending' ? 'Submitting…' : 'Submit'}</button>
        <p role="status" className={state === 'sent' ? 'good' : ''}>{state === 'sent' ? 'Message sent. I will reply by email.' : state === 'failed' ? `Your message was not sent. Try again, or email ${person.email}.` : ''}</p>
      </form>
    </div>
  </div></section>;
}

const Footer = () => { const { person } = use(); return <footer><div className="wrap">
  <div><strong>{person.name}</strong><p>{person.roleBig} {person.roleSmall}</p></div><Socials />
  <a className="btn" href="#home">Back to top</a>{!live && <a className="btn" href="#admin">Admin</a>}
  <p>© {new Date().getFullYear()} Sakthi Poornima. Thanks for Exploring My Work!</p>
</div></footer>; };

export default function App({ content }) {
  useEffect(() => {
    applyTheme(content.theme);
    const stops = [startMotion(content.theme.main), startReveal(document.querySelector('.who'))];
    return () => stops.forEach(f => f());
  }, []);
  return <Content.Provider value={content}><div id="sky" /><canvas id="gl" aria-hidden="true" /><div id="glow" aria-hidden="true" /><Nav />
    <main><Hero /><About /><Experience /><Education /><Skills /><Projects /><Contact /></main><Footer /></Content.Provider>;
}
