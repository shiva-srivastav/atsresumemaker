import { useState, useEffect, useMemo } from 'react'
import { Spinner } from './ui'

// ═══════════════════════════════════════════════════════════════════════════════
// CONFIG
// ═══════════════════════════════════════════════════════════════════════════════
const LATEX_TEMPLATES = [
  {
    id: 'jake',
    label: "Jake's Resume",
    icon: '⭐',
    desc: 'Most popular ATS-friendly',
    accentSupport: false,
  },
  {
    id: 'moderncv',
    label: 'ModernCV',
    icon: '🎨',
    desc: 'Colorful modern style',
    accentSupport: true,
  },
  {
    id: 'altacv',
    label: 'AltaCV',
    icon: '📐',
    desc: 'Clean two-column layout',
    accentSupport: true,
  },
  {
    id: 'simple',
    label: 'Simple Classic',
    icon: '📄',
    desc: 'Minimal article style',
    accentSupport: false,
  },
]

const FONT_SIZES = [
  { id: '10pt', label: '10pt', desc: 'Compact' },
  { id: '11pt', label: '11pt', desc: 'Default' },
  { id: '12pt', label: '12pt', desc: 'Large'   },
]

const ACCENT_COLORS = [
  { id: 'blue',   label: 'Blue',   hex: '#2563eb', latex: 'blue'      },
  { id: 'teal',   label: 'Teal',   hex: '#0d9488', latex: 'teal'      },
  { id: 'red',    label: 'Red',    hex: '#dc2626', latex: 'red'       },
  { id: 'violet', label: 'Violet', hex: '#7c3aed', latex: 'violet'    },
  { id: 'black',  label: 'Black',  hex: '#111827', latex: 'black'     },
  { id: 'orange', label: 'Orange', hex: '#ea580c', latex: 'orange'    },
]

const SPACING_OPTIONS = [
  { id: 'compact', label: 'Compact', vspace: '2pt',  itemsep: '1pt'  },
  { id: 'normal',  label: 'Normal',  vspace: '4pt',  itemsep: '2pt'  },
  { id: 'relaxed', label: 'Relaxed', vspace: '7pt',  itemsep: '4pt'  },
]

// ═══════════════════════════════════════════════════════════════════════════════
// RESUME TEXT PARSER
// ═══════════════════════════════════════════════════════════════════════════════
function parseResume(text) {
  if (!text?.trim()) return { name: '', contact: '', sections: [] }
  const lines = text.split('\n')
  let name = '', contact = '', i = 0
  const sections = []
  let cur = null

  while (i < lines.length && !lines[i].trim()) i++
  if (i < lines.length) { name = lines[i].trim(); i++ }
  while (i < lines.length && !lines[i].trim()) i++
  if (i < lines.length && !isHeader(lines[i])) { contact = lines[i].trim(); i++ }

  for (; i < lines.length; i++) {
    const t = lines[i].trim()
    if (!t) { if (cur) cur.items.push({ type: 'blank' }); continue }
    if (isHeader(t)) {
      if (cur) sections.push(cur)
      cur = { title: t, items: [] }
    } else if (cur) {
      cur.items.push({
        type: t.startsWith('-') ? 'bullet' : 'line',
        text: t.startsWith('-') ? t.slice(1).trim() : t,
      })
    }
  }
  if (cur) sections.push(cur)
  return { name, contact, sections }
}

function isHeader(l) {
  return /^[A-Z][A-Z\s\/&\-]{2,}$/.test(l.trim())
}

function parseContact(c) {
  return c.split(/[|•·]+/).map(p => p.trim()).filter(Boolean)
}

// Escape LaTeX special characters
function esc(str = '') {
  return str
    .replace(/\\/g, '\\textbackslash{}')
    .replace(/&/g, '\\&')
    .replace(/%/g, '\\%')
    .replace(/\$/g, '\\$')
    .replace(/#/g, '\\#')
    .replace(/_/g, '\\_')
    .replace(/\{/g, '\\{')
    .replace(/\}/g, '\\}')
    .replace(/~/g, '\\textasciitilde{}')
    .replace(/\^/g, '\\textasciicircum{}')
    // convert [text](url) links to \href
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\)]+)\)/g, '\\href{$2}{$1}')
}

// ═══════════════════════════════════════════════════════════════════════════════
// LATEX GENERATORS
// ═══════════════════════════════════════════════════════════════════════════════

// ── Jake's Resume ─────────────────────────────────────────────────────────────
function generateJakes(parsed, opts) {
  const { name, contact, sections } = parsed
  const { fontSize, spacing } = opts
  const cp = parseContact(contact)

  const contactLine = cp.map(p => {
    const urlMatch = p.match(/https?:\/\/[^\s]+/)
    if (urlMatch) return `\\href{${urlMatch[0]}}{${esc(p)}}`
    if (p.includes('@')) return `\\href{mailto:${p}}{${esc(p)}}`
    return esc(p)
  }).join(' $|$ ')

  const renderItems = (items) => items.map(it => {
    if (it.type === 'blank') return ''
    if (it.type === 'bullet') return `    \\resumeItem{${esc(it.text)}}`
    const isDate = /\d{4}/.test(it.text) && it.text.length < 65
    const isBold = !isDate && it.text.length < 85
    if (isBold) return `    \\textbf{${esc(it.text)}} \\\\`
    return `    ${esc(it.text)} \\\\`
  }).filter(Boolean).join('\n')

  const renderSection = (sec) => {
    const hasBullets = sec.items.some(i => i.type === 'bullet')
    const lines = sec.items.filter(i => i.type !== 'blank')
    if (!lines.length) return ''

    if (hasBullets) {
      const groups = []
      let cur = { header: [], bullets: [] }
      for (const it of lines) {
        if (it.type === 'bullet') cur.bullets.push(it)
        else {
          if (cur.bullets.length) { groups.push(cur); cur = { header: [], bullets: [] } }
          cur.header.push(it)
        }
      }
      groups.push(cur)

      const body = groups.map(g => {
        const h = g.header
        const b = g.bullets
        if (!h.length && !b.length) return ''
        const headerLine = h.length >= 2
          ? `  \\resumeSubheading\n    {${esc(h[0]?.text||'')}}{${esc(h[1]?.text||'')}}\n    {${esc(h[2]?.text||'')}}{${esc(h[3]?.text||'')}}`
          : h.length === 1 ? `  \\resumeSubSubheading{${esc(h[0].text)}}{}` : ''
        const bullets = b.length
          ? `  \\resumeItemListStart\n${b.map(it=>`    \\resumeItem{${esc(it.text)}}`).join('\n')}\n  \\resumeItemListEnd` : ''
        return [headerLine, bullets].filter(Boolean).join('\n')
      }).join('\n\n')

      return `\\section{${esc(sec.title)}}\n  \\resumeSubHeadingListStart\n${body}\n  \\resumeSubHeadingListEnd`
    }

    const simpleItems = lines.map(it => `  ${esc(it.text)} \\\\`).join('\n')
    return `\\section{${esc(sec.title)}}\n  \\begin{itemize}[leftmargin=0.15in, label={}]\n    \\small{\\item{\n${simpleItems}\n    }}\n  \\end{itemize}`
  }

  return `%------- JAKE'S RESUME TEMPLATE (Overleaf) -------
% Copy this into Overleaf → New Project → Paste
\\documentclass[${fontSize},letterpaper]{article}

\\usepackage{latexsym}
\\usepackage[empty]{fullpage}
\\usepackage{titlesec}
\\usepackage{marvosym}
\\usepackage[usenames,dvipsnames]{color}
\\usepackage{verbatim}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}
\\usepackage{fancyhdr}
\\usepackage[english]{babel}
\\usepackage{tabularx}
\\input{glyphtounicode}

\\pagestyle{fancy}
\\fancyhf{}
\\fancyfoot{}
\\renewcommand{\\headrulewidth}{0pt}
\\renewcommand{\\footrulewidth}{0pt}

\\addtolength{\\oddsidemargin}{-0.5in}
\\addtolength{\\evensidemargin}{-0.5in}
\\addtolength{\\textwidth}{1in}
\\addtolength{\\topmargin}{-.5in}
\\addtolength{\\textheight}{1.0in}

\\urlstyle{same}
\\raggedbottom
\\raggedright
\\setlength{\\tabcolsep}{0in}

\\titleformat{\\section}{
  \\vspace{-${spacing.vspace}}\\scshape\\raggedright\\large
}{}{0em}{}[\\color{black}\\titlerule \\vspace{-5pt}]

\\pdfgentounicode=1

%---------- CUSTOM COMMANDS ----------
\\newcommand{\\resumeItem}[1]{\\item\\small{#1 \\vspace{-${spacing.itemsep}}}}
\\newcommand{\\resumeSubheading}[4]{
  \\vspace{-2pt}\\item
    \\begin{tabular*}{0.97\\textwidth}[t]{l@{\\extracolsep{\\fill}}r}
      \\textbf{#1} & #2 \\\\
      \\textit{\\small#3} & \\textit{\\small #4} \\\\
    \\end{tabular*}\\vspace{-7pt}
}
\\newcommand{\\resumeSubSubheading}[2]{
  \\item
  \\begin{tabular*}{0.97\\textwidth}{l@{\\extracolsep{\\fill}}r}
    \\textit{\\small#1} & \\textit{\\small #2} \\\\
  \\end{tabular*}\\vspace{-7pt}
}
\\newcommand{\\resumeProjectHeading}[2]{
  \\item
  \\begin{tabular*}{0.97\\textwidth}{l@{\\extracolsep{\\fill}}r}
    \\small#1 & #2 \\\\
  \\end{tabular*}\\vspace{-7pt}
}
\\newcommand{\\resumeSubHeadingListStart}{\\begin{itemize}[leftmargin=0.15in, label={}]}
\\newcommand{\\resumeSubHeadingListEnd}{\\end{itemize}}
\\newcommand{\\resumeItemListStart}{\\begin{itemize}}
\\newcommand{\\resumeItemListEnd}{\\end{itemize}\\vspace{-5pt}}

%==================== DOCUMENT ====================
\\begin{document}

%---------- HEADING ----------
\\begin{center}
  \\textbf{\\Huge \\scshape ${esc(name)}} \\\\ \\vspace{1pt}
  \\small ${contactLine}
\\end{center}

${sections.map(renderSection).filter(Boolean).join('\n\n')}

\\end{document}`
}

// ── ModernCV ──────────────────────────────────────────────────────────────────
function generateModerncv(parsed, opts) {
  const { name, contact, sections } = parsed
  const { fontSize, accentColor, spacing } = opts
  const cp = parseContact(contact)

  const phone   = cp.find(p => /^\+?[\d\s\-()]+$/.test(p)) || ''
  const email   = cp.find(p => p.includes('@')) || ''
  const website = cp.find(p => /https?:\/\//.test(p)) || ''
  const others  = cp.filter(p => p !== phone && p !== email && p !== website)

  const renderSection = (sec) => {
    const lines = sec.items.filter(i => i.type !== 'blank')
    if (!lines.length) return ''

    const hasBullets = lines.some(i => i.type === 'bullet')

    if (sec.title.includes('SKILL') || sec.title.includes('TECHNICAL')) {
      const items = lines.map(it => esc(it.text)).join(' \\\\\n  ')
      return `\\section{${esc(sec.title)}}\n  ${items}`
    }

    if (hasBullets) {
      const entries = []
      let cur = { meta: [], bullets: [] }
      for (const it of lines) {
        if (it.type === 'bullet') cur.bullets.push(it)
        else { if (cur.bullets.length || cur.meta.length > 2) { entries.push(cur); cur = { meta: [], bullets: [] } } cur.meta.push(it) }
      }
      entries.push(cur)

      const body = entries.map(e => {
        const title    = esc(e.meta[0]?.text || '')
        const subtitle = esc(e.meta[1]?.text || '')
        const date     = esc(e.meta[2]?.text || e.meta[3]?.text || '')
        const loc      = esc(e.meta[3]?.text || '')
        const desc = e.bullets.length
          ? '\\begin{itemize}\n' + e.bullets.map(b=>`  \\item ${esc(b.text)}`).join('\n') + '\n\\end{itemize}'
          : ''
        return `\\cventry{${date}}{${title}}{${subtitle}}{${loc}}{}{${desc}}`
      }).join('\n\n')

      return `\\section{${esc(sec.title)}}\n${body}`
    }

    const body = lines.map(it => `\\cvitem{}{${esc(it.text)}}`).join('\n')
    return `\\section{${esc(sec.title)}}\n${body}`
  }

  return `%------- MODERNCV TEMPLATE (Overleaf) -------
\\documentclass[${fontSize},a4paper]{moderncv}
\\moderncvstyle{classic}
\\moderncvcolor{${accentColor.latex}}
\\usepackage[scale=0.85]{geometry}
\\usepackage{hyperref}

%---------- PERSONAL DATA ----------
\\name{${esc(name.split(' ').slice(0,-1).join(' '))}}{${esc(name.split(' ').slice(-1)[0])}}
${phone ? `\\phone[mobile]{${esc(phone)}}` : ''}
${email ? `\\email{${esc(email)}}` : ''}
${website ? `\\homepage{${esc(website.replace(/https?:\/\//,''))}}` : ''}
${others.map(o => `\\extrainfo{${esc(o)}}`).join('\n')}

\\begin{document}
\\makecvtitle
\\vspace{-${spacing.vspace}}

${sections.map(renderSection).filter(Boolean).join('\n\n')}

\\end{document}`
}

// ── AltaCV ────────────────────────────────────────────────────────────────────
function generateAltacv(parsed, opts) {
  const { name, contact, sections } = parsed
  const { fontSize, accentColor, spacing } = opts
  const cp = parseContact(contact)

  const half = Math.ceil(sections.length / 2)
  const left  = sections.slice(0, half)
  const right = sections.slice(half)

  const renderSection = (sec) => {
    const lines = sec.items.filter(i => i.type !== 'blank')
    if (!lines.length) return ''
    const hasBullets = lines.some(i => i.type === 'bullet')

    if (sec.title.includes('SKILL') || sec.title.includes('TECHNICAL')) {
      return `\\cvsection{${esc(sec.title)}}\n` + lines.map(it => `\\cvtag{${esc(it.text)}}`).join('\n')
    }

    if (hasBullets) {
      const entries = []
      let cur = { meta: [], bullets: [] }
      for (const it of lines) {
        if (it.type === 'bullet') cur.bullets.push(it)
        else { if (cur.bullets.length || cur.meta.length >= 2) { entries.push(cur); cur = { meta: [], bullets: [] } } cur.meta.push(it) }
      }
      entries.push(cur)

      const body = entries.map(e => {
        const title = esc(e.meta[0]?.text || '')
        const sub   = esc(e.meta[1]?.text || '')
        const date  = esc(e.meta.find(m => /\d{4}/.test(m.text))?.text || '')
        const desc  = e.bullets.map(b => `\\item ${esc(b.text)}`).join('\n')
        return `\\cvevent{${title}}{${sub}}{${date}}{}\n\\begin{itemize}\n${desc}\n\\end{itemize}`
      }).join('\n\n\\divider\n\n')

      return `\\cvsection{${esc(sec.title)}}\n${body}`
    }

    return `\\cvsection{${esc(sec.title)}}\n` + lines.map(it => `\\cvitem{${esc(it.text)}}`).join('\n')
  }

  const contactItems = cp.map(p => {
    if (p.includes('@')) return `\\email{${esc(p)}}`
    if (/https?:\/\//.test(p)) return `\\homepage{${esc(p.replace(/https?:\/\//,''))}}`
    if (/^\+?[\d\s\-()]+$/.test(p)) return `\\phone{${esc(p)}}`
    return `\\printinfo{\\faMapMarker}{${esc(p)}}`
  }).join('\n')

  return `%------- ALTACV TEMPLATE (Overleaf) -------
\\documentclass[${fontSize},a4paper,ragged2e,withhyper]{altacv}
\\geometry{left=1.25cm,right=1.25cm,top=1.5cm,bottom=1.5cm,columnsep=1.2cm}
\\usepackage{paracol}
\\usepackage{hyperref}

\\definecolor{AccentColor}{HTML}{${accentColor.hex.replace('#','')}}
\\colorlet{accent}{AccentColor}
\\colorlet{heading}{AccentColor}
\\colorlet{emphasis}{black}

\\begin{document}
\\name{${esc(name)}}{}
\\tagline{}
\\personalinfo{
${contactItems}
}

\\makecvheader

\\columnratio{0.6}
\\begin{paracol}{2}

%% LEFT COLUMN
${left.map(renderSection).filter(Boolean).join('\n\n')}

\\switchcolumn

%% RIGHT COLUMN
${right.map(renderSection).filter(Boolean).join('\n\n')}

\\end{paracol}
\\end{document}`
}

// ── Simple Classic ─────────────────────────────────────────────────────────────
function generateSimple(parsed, opts) {
  const { name, contact, sections } = parsed
  const { fontSize, spacing } = opts
  const cp = parseContact(contact)

  const renderSection = (sec) => {
    const lines = sec.items.filter(i => i.type !== 'blank')
    if (!lines.length) return ''

    const hasBullets = lines.some(i => i.type === 'bullet')
    const body = hasBullets
      ? `\\begin{itemize}\\setlength\\itemsep{${spacing.itemsep}}\n` +
        lines.map(it =>
          it.type === 'bullet'
            ? `  \\item ${esc(it.text)}`
            : `  \\textbf{${esc(it.text)}}`
        ).join('\n') + '\n\\end{itemize}'
      : lines.map(it => {
          const isDate = /\d{4}/.test(it.text) && it.text.length < 65
          const isBold = !isDate && it.text.length < 85
          return isBold ? `\\textbf{${esc(it.text)}} \\\\` : `\\textit{${esc(it.text)}} \\\\`
        }).join('\n')

    return `\\subsection*{${esc(sec.title)}}\n${body}`
  }

  return `%------- SIMPLE CLASSIC TEMPLATE (Overleaf) -------
\\documentclass[${fontSize}]{article}
\\usepackage[margin=1in]{geometry}
\\usepackage{hyperref}
\\usepackage{enumitem}
\\usepackage{titlesec}
\\usepackage{parskip}

\\titleformat{\\section}{\\large\\bfseries}{}{0em}{}[\\titlerule]
\\titleformat{\\subsection}{\\normalsize\\bfseries}{}{0em}{}

\\setlength{\\parskip}{${spacing.vspace}}
\\pagestyle{empty}

\\begin{document}

{\\centering
  {\\LARGE \\textbf{${esc(name)}}} \\\\[4pt]
  {\\small ${cp.map(p => esc(p)).join(' $\\cdot$ ')}}
\\par}

\\vspace{8pt}

${sections.map(renderSection).filter(Boolean).join('\n\n')}

\\end{document}`
}

// ── Router ─────────────────────────────────────────────────────────────────────
function generateLatex(parsed, templateId, opts) {
  switch (templateId) {
    case 'jake':      return generateJakes(parsed, opts)
    case 'moderncv':  return generateModerncv(parsed, opts)
    case 'altacv':    return generateAltacv(parsed, opts)
    case 'simple':    return generateSimple(parsed, opts)
    default:          return generateJakes(parsed, opts)
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// SYNTAX HIGHLIGHTER  — colours LaTeX keywords in the preview
// ═══════════════════════════════════════════════════════════════════════════════
function LatexViewer({ code }) {
  const lines = code.split('\n')
  return (
    <div style={{
      fontFamily: "'Fira Code','Cascadia Code','Courier New',monospace",
      fontSize: 12, lineHeight: 1.75, padding: '20px 24px',
      background: '#020917', minHeight: '100%',
      whiteSpace: 'pre-wrap', wordBreak: 'break-word',
    }}>
      {lines.map((line, i) => {
        if (line.startsWith('%')) {
          return <div key={i} style={{ color: '#475569' }}>{line}</div>
        }
        // Colour \commands in teal, {braces} content slightly lighter
        const parts = []
        let rest = line, idx = 0
        const re = /(\\[a-zA-Z]+\*?)|(\{)|(\})|(\[)|(\])/g
        let m, last = 0
        re.lastIndex = 0
        while ((m = re.exec(line)) !== null) {
          if (m.index > last) parts.push(<span key={idx++} style={{ color: '#94a3b8' }}>{line.slice(last, m.index)}</span>)
          if (m[1]) parts.push(<span key={idx++} style={{ color: '#38bdf8' }}>{m[1]}</span>)
          else if (m[2] || m[3]) parts.push(<span key={idx++} style={{ color: '#64748b' }}>{m[0]}</span>)
          else parts.push(<span key={idx++} style={{ color: '#94a3b8' }}>{m[0]}</span>)
          last = m.index + m[0].length
        }
        if (last < line.length) parts.push(<span key={idx++} style={{ color: '#94a3b8' }}>{line.slice(last)}</span>)
        return <div key={i}>{parts.length ? parts : <span>&nbsp;</span>}</div>
      })}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════════════
export default function GeneratePage({ state, onRegenerate, onBack }) {
  const { generatedResume, generating } = state

  const [templateId,  setTemplateId]  = useState('jake')
  const [fontSize,    setFontSize]    = useState('11pt')
  const [accentId,    setAccentId]    = useState('blue')
  const [spacingId,   setSpacingId]   = useState('normal')
  const [copied,      setCopied]      = useState(false)
  const [showOptions, setShowOptions] = useState(true)

  const parsed    = useMemo(() => parseResume(generatedResume || ''), [generatedResume])
  const accentColor = ACCENT_COLORS.find(c => c.id === accentId) || ACCENT_COLORS[0]
  const spacing     = SPACING_OPTIONS.find(s => s.id === spacingId) || SPACING_OPTIONS[1]
  const tplMeta     = LATEX_TEMPLATES.find(t => t.id === templateId) || LATEX_TEMPLATES[0]

  const latexCode = useMemo(() => {
    if (!parsed.name && !parsed.sections.length) return ''
    return generateLatex(parsed, templateId, { fontSize, accentColor, spacing })
  }, [parsed, templateId, fontSize, accentId, spacingId])

  const copy = async () => {
    await navigator.clipboard.writeText(latexCode)
    setCopied(true); setTimeout(() => setCopied(false), 2500)
  }

  const download = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([latexCode], { type: 'text/plain' }))
    a.download = `resume_${templateId}.tex`; a.click()
  }

  // Open in Overleaf via their snip POST API
  const openOverleaf = () => {
    const form = document.createElement('form')
    form.method = 'POST'
    form.action = 'https://www.overleaf.com/docs'
    form.target = '_blank'
    const input = document.createElement('input')
    input.type  = 'hidden'
    input.name  = 'snip'
    input.value = latexCode
    const snipName = document.createElement('input')
    snipName.type  = 'hidden'
    snipName.name  = 'snip_name'
    snipName.value = `${parsed.name || 'Resume'} (${tplMeta.label})`
    form.appendChild(input)
    form.appendChild(snipName)
    document.body.appendChild(form)
    form.submit()
    document.body.removeChild(form)
  }

  const lineCount = latexCode.split('\n').length

  return (
    <div style={{ height: 'calc(100vh - 57px)', display: 'flex', flexDirection: 'column', background: '#020817', overflow: 'hidden' }}>

      {/* ═══ TOOLBAR ═══ */}
      <div style={{ background: '#070f1e', borderBottom: '1px solid #1a2540', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0, flexWrap: 'wrap' }}>
        <button onClick={onBack} style={GB}>← Back</button>
        <div style={DIV} />

        {/* Template selector */}
        <span style={LBL}>Template</span>
        {LATEX_TEMPLATES.map(t => (
          <button key={t.id} onClick={() => setTemplateId(t.id)} title={t.desc} style={{
            ...GB,
            borderColor: templateId === t.id ? '#6366f1' : '#1a2540',
            background:  templateId === t.id ? '#6366f118' : 'transparent',
            color:       templateId === t.id ? '#818cf8' : '#64748b',
          }}>{t.icon} {t.label}</button>
        ))}
        <div style={DIV} />

        {/* Options toggle */}
        <button onClick={() => setShowOptions(o => !o)} style={{
          ...GB,
          borderColor: showOptions ? '#f59e0b' : '#1a2540',
          background:  showOptions ? '#f59e0b12' : 'transparent',
          color:       showOptions ? '#fbbf24' : '#64748b',
        }}>⚙ Options</button>

        {/* Right side actions */}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: 11, color: '#334155', fontFamily: 'monospace' }}>{lineCount} lines</span>
          <button onClick={onRegenerate} disabled={generating} style={{ ...GB, borderColor: '#22c55e33', background: '#22c55e10', color: '#4ade80', display: 'flex', alignItems: 'center', gap: 5 }}>
            {generating ? <Spinner size={11} color="#4ade80" /> : '🔄'} Regen
          </button>
          <button onClick={copy} style={{ ...GB, minWidth: 90 }}>{copied ? '✓ Copied!' : '📋 Copy LaTeX'}</button>
          <button onClick={download} style={GB}>⬇ .tex</button>
          <button onClick={openOverleaf} style={{
            padding: '7px 18px', borderRadius: 8, fontSize: 13, fontWeight: 800,
            background: 'linear-gradient(135deg, #4f8b3e, #3d7a2d)',
            border: '1px solid #5a9e47', color: '#fff', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 7,
          }}>
            <svg width="16" height="16" viewBox="0 0 64 64" fill="none">
              <circle cx="32" cy="32" r="30" fill="#4f8b3e"/>
              <path d="M20 44 L32 20 L44 44" stroke="white" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="32" cy="20" r="4" fill="white"/>
            </svg>
            Open in Overleaf
          </button>
        </div>
      </div>

      {/* ═══ OPTIONS BAR ═══ */}
      {showOptions && (
        <div style={{ background: '#070f1e', borderBottom: '1px solid #1a2540', padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 20, flexShrink: 0, flexWrap: 'wrap' }}>

          {/* Font size */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={LBL}>Font</span>
            <div style={{ display: 'flex', borderRadius: 8, border: '1px solid #1a2540', overflow: 'hidden' }}>
              {FONT_SIZES.map(f => (
                <button key={f.id} onClick={() => setFontSize(f.id)} title={f.desc} style={{
                  padding: '5px 12px', border: 'none', fontSize: 12, fontWeight: 700,
                  background: fontSize === f.id ? 'linear-gradient(135deg,#6366f1,#0ea5e9)' : 'transparent',
                  color: fontSize === f.id ? '#fff' : '#64748b', cursor: 'pointer',
                }}>{f.label}</button>
              ))}
            </div>
          </div>

          {/* Spacing */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={LBL}>Spacing</span>
            <div style={{ display: 'flex', borderRadius: 8, border: '1px solid #1a2540', overflow: 'hidden' }}>
              {SPACING_OPTIONS.map(s => (
                <button key={s.id} onClick={() => setSpacingId(s.id)} style={{
                  padding: '5px 12px', border: 'none', fontSize: 12, fontWeight: 700,
                  background: spacingId === s.id ? 'linear-gradient(135deg,#6366f1,#0ea5e9)' : 'transparent',
                  color: spacingId === s.id ? '#fff' : '#64748b', cursor: 'pointer',
                }}>{s.label}</button>
              ))}
            </div>
          </div>

          {/* Accent color — only for templates that support it */}
          {tplMeta.accentSupport && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={LBL}>Accent</span>
              <div style={{ display: 'flex', gap: 6 }}>
                {ACCENT_COLORS.map(c => (
                  <button key={c.id} onClick={() => setAccentId(c.id)} title={c.label} style={{
                    width: 22, height: 22, borderRadius: '50%', border: `2px solid ${accentId === c.id ? '#fff' : 'transparent'}`,
                    background: c.hex, cursor: 'pointer', padding: 0, outline: accentId === c.id ? `2px solid ${c.hex}` : 'none', outlineOffset: 2,
                  }} />
                ))}
              </div>
            </div>
          )}

          {/* Template note */}
          <div style={{ marginLeft: 'auto', fontSize: 11, color: '#475569', fontStyle: 'italic' }}>
            {tplMeta.icon} {tplMeta.label} — {tplMeta.desc}
            {!tplMeta.accentSupport && <span style={{ color: '#334155', marginLeft: 8 }}>· No accent color for this template</span>}
          </div>
        </div>
      )}

      {/* ═══ MAIN CONTENT ═══ */}
      {generating ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
          <Spinner size={32} color="#22c55e" />
          <span style={{ color: '#64748b', fontSize: 14 }}>Generating optimized resume…</span>
        </div>
      ) : !latexCode ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          <span style={{ fontSize: 40 }}>📄</span>
          <p style={{ color: '#475569', fontSize: 14 }}>No resume generated yet — go back and run Analysis first.</p>
          <button onClick={onBack} style={{ ...GB, color: '#818cf8', borderColor: '#6366f133' }}>← Back to Results</button>
        </div>
      ) : (
        <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>

          {/* LaTeX Code Viewer */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            {/* Header bar */}
            <div style={{ padding: '7px 16px', background: '#070f1e', borderBottom: '1px solid #1a2540', display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
              <div style={{ display: 'flex', gap: 5 }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#ef4444', display: 'inline-block' }} />
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#f59e0b', display: 'inline-block' }} />
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
              </div>
              <span style={{ fontSize: 12, color: '#475569', fontFamily: 'monospace' }}>
                resume_{templateId}.tex
              </span>
              <span style={{ fontSize: 11, color: '#1e3a5f', marginLeft: 'auto' }}>
                Read-only · Copy or Download to edit
              </span>
            </div>

            {/* Code */}
            <div style={{ flex: 1, overflowY: 'auto' }}>
              <LatexViewer code={latexCode} />
            </div>
          </div>

          {/* Right info panel */}
          <div style={{ width: 260, background: '#070f1e', borderLeft: '1px solid #1a2540', display: 'flex', flexDirection: 'column', flexShrink: 0, overflowY: 'auto' }}>
            {/* How to use */}
            <div style={{ padding: '16px 16px', borderBottom: '1px solid #0f1f38' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', letterSpacing: '0.05em', marginBottom: 12 }}>🚀 HOW TO USE</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { n: '1', title: 'Click "Open in Overleaf"', body: 'Your LaTeX opens directly in Overleaf editor — no login needed to preview.' },
                  { n: '2', title: 'Or Download .tex', body: 'Save the file then upload to Overleaf via New Project → Upload.' },
                  { n: '3', title: 'Compile in Overleaf', body: 'Press the green Compile button. PDF is generated instantly.' },
                  { n: '4', title: 'Download PDF', body: 'Click the download icon next to the PDF preview.' },
                ].map(step => (
                  <div key={step.n} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'linear-gradient(135deg,#6366f1,#0ea5e9)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 800, color: '#fff', flexShrink: 0, marginTop: 1 }}>{step.n}</div>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8', marginBottom: 2 }}>{step.title}</div>
                      <div style={{ fontSize: 11, color: '#475569', lineHeight: 1.5 }}>{step.body}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Template info */}
            <div style={{ padding: '14px 16px', borderBottom: '1px solid #0f1f38' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', letterSpacing: '0.05em', marginBottom: 10 }}>📦 TEMPLATE INFO</div>
              {[
                ['Template',  tplMeta.label],
                ['Font Size', fontSize],
                ['Spacing',   SPACING_OPTIONS.find(s=>s.id===spacingId)?.label],
                ['Accent',    tplMeta.accentSupport ? accentColor.label : 'N/A'],
                ['Sections',  String(parsed.sections.length)],
                ['Lines',     String(lineCount)],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #0f1f38' }}>
                  <span style={{ fontSize: 11, color: '#475569' }}>{k}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8' }}>{v}</span>
                </div>
              ))}
            </div>

            {/* Template descriptions */}
            <div style={{ padding: '14px 16px' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', letterSpacing: '0.05em', marginBottom: 10 }}>🎨 ALL TEMPLATES</div>
              {LATEX_TEMPLATES.map(t => (
                <button key={t.id} onClick={() => setTemplateId(t.id)} style={{
                  width: '100%', padding: '10px 12px', borderRadius: 9, border: '1px solid',
                  borderColor: templateId === t.id ? '#6366f1' : '#1a3050',
                  background: templateId === t.id ? '#6366f115' : 'transparent',
                  cursor: 'pointer', textAlign: 'left', marginBottom: 6,
                }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: templateId === t.id ? '#a5b4fc' : '#64748b' }}>{t.icon} {t.label}</div>
                  <div style={{ fontSize: 11, color: '#334155', marginTop: 2 }}>{t.desc}</div>
                  {t.accentSupport && <div style={{ fontSize: 10, color: '#1e3a5f', marginTop: 3 }}>● Supports accent color</div>}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Style constants
const GB  = { padding:'6px 12px', borderRadius:8, border:'1px solid #1a2540', background:'transparent', color:'#64748b', fontSize:12, cursor:'pointer', fontWeight:600, fontFamily:'inherit', whiteSpace:'nowrap', flexShrink:0 }
const LBL = { fontSize:11, color:'#475569', fontWeight:600, whiteSpace:'nowrap', flexShrink:0 }
const DIV = { width:1, height:22, background:'#1a2540', flexShrink:0 }
