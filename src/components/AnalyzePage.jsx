import { useRef } from 'react'
import { Card, SectionTitle, Btn, Textarea, Spinner } from './ui'

export default function AnalyzePage({ state, onAnalyze }) {
  const {
    resumeText, setResumeText,
    jdText, setJdText,
    fileName, fileLoading, handleFileUpload,
    analyzing, analyzeStep,
    error, setError,
  } = state

  const fileRef = useRef()

  const handleDrop = (e) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file) handleFileUpload(file)
  }

  return (
    <div className="fade-up" style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>
      {/* Hero */}
      <div style={{ textAlign: 'center', marginBottom: 44 }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          padding: '6px 16px',
          background: '#6366f111', border: '1px solid #6366f133',
          borderRadius: 20, marginBottom: 18,
        }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#22c55e', animation: 'pulse-glow 2s infinite' }} />
          <span style={{ fontSize: 13, color: '#818cf8', fontWeight: 600 }}>
            Powered by Gemini · High Accuracy ATS Engine
          </span>
        </div>
        <h1 style={{
          fontSize: 44, fontWeight: 900, margin: '0 0 14px',
          letterSpacing: '-2px', lineHeight: 1.1,
          fontFamily: "'Syne', sans-serif",
          background: 'linear-gradient(135deg, #f1f5f9 30%, #818cf8)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>
          ATS Resume Analyzer
        </h1>
        <p style={{ fontSize: 16, color: '#64748b', maxWidth: 520, margin: '0 auto', lineHeight: 1.7 }}>
          Get a precise ATS score, section-by-section breakdown, keyword gap analysis,
          and an AI-generated optimized resume — in seconds.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 20, alignItems: 'start' }}>
        {/* Left */}
        <div>
          {/* Resume Drop Zone */}
          <Card style={{ marginBottom: 20 }}>
            <SectionTitle icon="📄" sub="Plain text gives the highest parsing accuracy">
              Your Resume
            </SectionTitle>

            {/* Drop zone */}
            <div
              onDrop={handleDrop}
              onDragOver={e => e.preventDefault()}
              onClick={() => !resumeText && fileRef.current.click()}
              style={{
                border: '2px dashed #1e293b', borderRadius: 10, padding: resumeText ? 0 : '28px 20px',
                textAlign: resumeText ? 'left' : 'center', cursor: resumeText ? 'default' : 'pointer',
                transition: 'border-color 0.2s', marginBottom: 12,
              }}
              onDragEnter={e => e.currentTarget.style.borderColor = '#6366f155'}
              onDragLeave={e => e.currentTarget.style.borderColor = '#1e293b'}
            >
              {!resumeText ? (
                <div>
                  <div style={{ fontSize: 32, marginBottom: 10 }}>📋</div>
                  <p style={{ color: '#64748b', fontSize: 14, marginBottom: 6 }}>
                    Drag & drop your resume or click to browse
                  </p>
                  <p style={{ color: '#334155', fontSize: 12 }}>
                    Supports PDF, DOCX, TXT
                  </p>
                </div>
              ) : (
                <Textarea
                  value={resumeText}
                  onChange={setResumeText}
                  placeholder="Paste resume text here..."
                  minHeight={220}
                />
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <Btn
                variant="ghost"
                style={{ fontSize: 13, padding: '8px 16px' }}
                onClick={() => fileRef.current.click()}
                loading={fileLoading}
                disabled={fileLoading}
              >
                {!fileLoading && '📁'} Upload PDF / DOCX / TXT
              </Btn>
              <input
                ref={fileRef} type="file"
                accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                style={{ display: 'none' }}
                onChange={e => handleFileUpload(e.target.files[0])}
              />
              {fileName && !fileLoading && (
                <span style={{ fontSize: 12, color: '#22c55e' }}>✓ {fileName}</span>
              )}
              {resumeText && (
                <span style={{ marginLeft: 'auto', fontSize: 12, color: '#475569' }}>
                  {resumeText.trim().split(/\s+/).filter(Boolean).length} words
                </span>
              )}
            </div>
          </Card>

          {/* JD */}
          <Card style={{ marginBottom: 20 }}>
            <SectionTitle icon="🎯" sub="Optional — enables keyword match scoring and role-specific suggestions">
              Job Description
            </SectionTitle>
            <Textarea
              value={jdText}
              onChange={setJdText}
              placeholder="Paste the job description to get a targeted keyword match % and JD-specific fixes..."
              minHeight={130}
            />
          </Card>

          {error && (
            <div style={{
              background: '#ef444411', border: '1px solid #ef444433',
              borderRadius: 10, padding: '12px 16px', marginBottom: 16,
              color: '#fca5a5', fontSize: 14,
            }}>
              ⚠️ {error}
            </div>
          )}

          <Btn
            variant="primary"
            style={{ width: '100%', padding: 16, fontSize: 16, borderRadius: 12 }}
            onClick={onAnalyze}
            loading={analyzing}
            disabled={analyzing || fileLoading}
          >
            {analyzing ? analyzeStep : '🔍 Analyze My Resume'}
          </Btn>
        </div>

        {/* Right — scoring guide */}
        <div>
          <Card style={{ marginBottom: 16 }}>
            <SectionTitle icon="📊">What We Analyze</SectionTitle>
            {[
              ['Contact Info',        '10', 'Name, phone, email, links'],
              ['Professional Summary','10', 'Impact, keywords, clarity'],
              ['Work Experience',     '20', 'Metrics, action verbs, relevance'],
              ['Skills & Keywords',   '20', 'ATS keyword density & tech stack'],
              ['Education',           '10', 'Degree, institution, dates'],
              ['Projects',            '15', 'Tech stack, impact, relevance'],
              ['Certifications',      '10', 'Recency & recognition'],
              ['ATS Formatting',      '5',  'Parser compatibility'],
            ].map(([label, pts, desc]) => (
              <div key={label} style={{
                display: 'flex', gap: 12, marginBottom: 10,
                padding: 10, background: '#020817', borderRadius: 8,
              }}>
                <span style={{
                  fontSize: 11, background: '#6366f122', color: '#818cf8',
                  padding: '2px 8px', borderRadius: 6, fontWeight: 700,
                  fontFamily: "'Space Mono', monospace", whiteSpace: 'nowrap',
                  alignSelf: 'flex-start', marginTop: 2,
                }}>
                  {pts}pt
                </span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#e2e8f0' }}>{label}</div>
                  <div style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>{desc}</div>
                </div>
              </div>
            ))}
          </Card>

          <Card style={{ background: '#6366f108', border: '1px solid #6366f122' }}>
            <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.75 }}>
              💡 <strong style={{ color: '#818cf8' }}>Pro tip:</strong> ATS systems scan for exact keyword matches.
              Paste the job description above for a targeted keyword match score and role-specific fixes —
              generic resumes get filtered automatically.
            </p>
          </Card>
        </div>
      </div>
    </div>
  )
}
