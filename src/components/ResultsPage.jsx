import {
  Card, SectionTitle, SectionBar, ScoreRing,
  Badge, PriorityTag, CompatItem, Btn, Textarea,
} from './ui'

const SECTION_LABELS = {
  contact:           'Contact Info',
  summary_objective: 'Summary / Objective',
  work_experience:   'Work Experience',
  skills_keywords:   'Skills & Keywords',
  education:         'Education',
  projects:          'Projects',
  certifications:    'Certifications',
  formatting_ats:    'Formatting & ATS Parse',
}

export default function ResultsPage({ state, onGenerate }) {
  const { analysis, editedResume, setEditedResume, generating, error } = state
  if (!analysis) return null

  const score = analysis.overall_score
  const scoreColor = score >= 85 ? '#22c55e' : score >= 70 ? '#f59e0b' : score >= 50 ? '#f97316' : '#ef4444'
  const compat = analysis.ats_compatibility || {}

  return (
    <div className="fade-up" style={{ maxWidth: 1140, margin: '0 auto', padding: '32px 24px' }}>
      {/* Score Hero */}
      <Card style={{
        background: 'linear-gradient(135deg, #0f172a, #1e1b4b)',
        border: '1px solid #312e81', marginBottom: 24,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 36, flexWrap: 'wrap' }}>
          <ScoreRing score={score} size={144} />
          <div style={{ flex: 1, minWidth: 220 }}>
            <h2 style={{
              fontSize: 26, fontWeight: 900, color: '#f1f5f9',
              letterSpacing: '-1px', marginBottom: 10,
              fontFamily: "'Syne', sans-serif",
            }}>
              ATS Score: <span style={{ color: scoreColor }}>{score}/100</span>
            </h2>
            <p style={{ fontSize: 15, color: '#94a3b8', lineHeight: 1.75, marginBottom: 16 }}>
              {analysis.summary}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {analysis.top_strengths?.map((s, i) => (
                <div key={i} style={{
                  padding: '6px 14px', background: '#22c55e11',
                  border: '1px solid #22c55e33', borderRadius: 20,
                  fontSize: 13, color: '#86efac',
                }}>
                  ✓ {s}
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 150 }}>
            {analysis.keyword_match != null && (
              <StatBox value={`${analysis.keyword_match}%`} label="JD Keyword Match" color="#f59e0b" />
            )}
            <StatBox
              value={analysis.found_keywords?.length ?? 0}
              label="Keywords Found"
              color="#818cf8"
            />
            <StatBox
              value={analysis.critical_fixes?.filter(f => f.priority === 'HIGH').length ?? 0}
              label="High Priority Fixes"
              color="#ef4444"
            />
          </div>
        </div>
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 20, alignItems: 'start' }}>
        {/* Left */}
        <div>
          {/* Section Scores */}
          <Card style={{ marginBottom: 20 }}>
            <SectionTitle icon="📈">Section Scores</SectionTitle>
            {Object.entries(analysis.sections || {}).map(([key, val]) => (
              <SectionBar
                key={key}
                label={SECTION_LABELS[key] || key}
                score={val.score}
                max={val.max}
                feedback={val.feedback}
              />
            ))}
          </Card>

          {/* Critical Fixes */}
          <Card style={{ marginBottom: 20 }}>
            <SectionTitle icon="🔧" sub="Fix these to significantly improve your score">
              Critical Fixes
            </SectionTitle>
            {analysis.critical_fixes?.map((fix, i) => (
              <div key={i} style={{
                padding: '14px 16px', background: '#020817', borderRadius: 10,
                marginBottom: 10,
                borderLeft: `3px solid ${fix.priority === 'HIGH' ? '#ef4444' : fix.priority === 'MEDIUM' ? '#f59e0b' : '#22c55e'}`,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <PriorityTag priority={fix.priority} />
                  <span style={{ fontSize: 14, fontWeight: 700, color: '#e2e8f0' }}>{fix.title}</span>
                </div>
                <p style={{ fontSize: 13, color: '#64748b', margin: 0, lineHeight: 1.65 }}>{fix.description}</p>
              </div>
            ))}
          </Card>

          {/* Edit Resume */}
          <Card>
            <SectionTitle icon="✏️" sub="Edit your resume here before generating the optimized version">
              Edit Resume
            </SectionTitle>
            <Textarea
              value={editedResume}
              onChange={setEditedResume}
              placeholder="Your resume text..."
              minHeight={300}
            />
            <div style={{ marginTop: 14 }}>
              <Btn
                variant="green"
                style={{ width: '100%', padding: 14, fontSize: 15 }}
                onClick={onGenerate}
                loading={generating}
                disabled={generating}
              >
                {generating ? 'Generating ATS Resume...' : '✨ Generate ATS-Optimized Resume'}
              </Btn>
            </div>
            {error && (
              <div style={{
                marginTop: 12, background: '#ef444411', border: '1px solid #ef444433',
                borderRadius: 8, padding: '10px 14px', color: '#fca5a5', fontSize: 13,
              }}>
                ⚠️ {error}
              </div>
            )}
          </Card>
        </div>

        {/* Right */}
        <div>
          {/* ATS Compatibility */}
          <Card style={{ marginBottom: 20 }}>
            <SectionTitle icon="🤖">ATS Parser Compatibility</SectionTitle>
            <CompatItem label="Parser Friendly"       value={compat.parser_friendly}     isIssue={!compat.parser_friendly} />
            <CompatItem label="Contains Tables"       value={compat.has_tables}          isIssue={compat.has_tables} />
            <CompatItem label="Multi-Column Layout"   value={compat.has_columns}         isIssue={compat.has_columns} />
            <CompatItem label="Contains Images"       value={compat.has_images}          isIssue={compat.has_images} />
            <CompatItem label="Headers / Footers"     value={compat.has_headers_footers} isIssue={compat.has_headers_footers} />
            <CompatItem label="Font Issues"           value={compat.font_issues}         isIssue={compat.font_issues} />
            <CompatItem label="Special Characters"    value={compat.special_chars}       isIssue={compat.special_chars} />
          </Card>

          {/* Found Keywords */}
          {analysis.found_keywords?.length > 0 && (
            <Card style={{ marginBottom: 20 }}>
              <SectionTitle icon="✅">Keywords Found ({analysis.found_keywords.length})</SectionTitle>
              <div>{analysis.found_keywords.map((k, i) => <Badge key={i} text={k} variant="found" />)}</div>
            </Card>
          )}

          {/* Missing Keywords */}
          {analysis.sections?.skills_keywords?.missing_keywords?.length > 0 && (
            <Card style={{ marginBottom: 20 }}>
              <SectionTitle icon="❌">
                Missing Keywords ({analysis.sections.skills_keywords.missing_keywords.length})
              </SectionTitle>
              <div>
                {analysis.sections.skills_keywords.missing_keywords.map((k, i) => (
                  <Badge key={i} text={k} variant="missing" />
                ))}
              </div>
            </Card>
          )}

          {/* Section Issues */}
          <Card>
            <SectionTitle icon="⚠️">Issues Found</SectionTitle>
            {Object.entries(analysis.sections || {}).map(([key, val]) =>
              val.issues?.length > 0 ? (
                <div key={key} style={{ marginBottom: 14 }}>
                  <div style={{
                    fontSize: 11, fontWeight: 700, color: '#f59e0b', marginBottom: 6,
                    textTransform: 'uppercase', letterSpacing: '0.06em',
                  }}>
                    {SECTION_LABELS[key]}
                  </div>
                  {val.issues.map((issue, i) => (
                    <div key={i} style={{
                      fontSize: 13, color: '#94a3b8',
                      padding: '4px 0 4px 12px',
                      borderLeft: '2px solid #334155', marginBottom: 4,
                    }}>
                      {issue}
                    </div>
                  ))}
                </div>
              ) : null
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}

function StatBox({ value, label, color }) {
  return (
    <div style={{
      textAlign: 'center', background: '#0f172a',
      borderRadius: 12, padding: '14px 20px', border: '1px solid #1e293b',
    }}>
      <div style={{ fontSize: 26, fontWeight: 900, color, fontFamily: "'Space Mono', monospace" }}>
        {value}
      </div>
      <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{label}</div>
    </div>
  )
}
