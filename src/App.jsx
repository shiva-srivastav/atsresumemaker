import { useState } from 'react'
import { useATS } from './hooks/useATS'
import AnalyzePage from './components/AnalyzePage'
import ResultsPage from './components/ResultsPage'
import GeneratePage from './components/GeneratePage'

const TABS = [
  { key: 'analyze',  label: '🔍 Analyze' },
  { key: 'results',  label: '📊 Results' },
  { key: 'generate', label: '✨ ATS Resume' },
]

export default function App() {
  const [tab, setTab] = useState('analyze')
  const state = useATS()

  const goTo = (t) => setTab(t)

  const handleAnalyze = async () => {
    const ok = await state.runAnalysis()
    if (ok) goTo('results')
  }

  const handleGenerate = async () => {
    const ok = await state.runGenerate()
    if (ok) goTo('generate')
  }

  const handleReset = () => {
    state.reset()
    goTo('analyze')
  }

  const canResults  = !!state.analysis
  const canGenerate = !!state.generatedResume

  return (
    <div style={{ minHeight: '100vh', background: '#020817' }}>
      {/* Header */}
      <header style={{
        padding: '20px 36px',
        borderBottom: '1px solid #1e293b',
        display: 'flex', alignItems: 'center', gap: 16,
        background: 'rgba(2,8,23,0.85)',
        backdropFilter: 'blur(14px)',
        position: 'sticky', top: 0, zIndex: 100,
      }}>
        {/* Logo */}
        <div style={{
          width: 40, height: 40, borderRadius: 10, flexShrink: 0,
          background: 'linear-gradient(135deg, #6366f1, #0ea5e9)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 900, fontSize: 20, color: '#fff', fontFamily: "'Space Mono', monospace",
        }}>
          A
        </div>
        <div>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#f1f5f9', fontFamily: "'Syne', sans-serif", letterSpacing: '-0.5px' }}>
            ATS Resume Analyzer
          </div>
          <div style={{ fontSize: 12, color: '#475569', marginTop: 1 }}>
            AI-Powered · Gemini 2.0 Flash · High Accuracy
          </div>
        </div>
        {state.analysis && (
          <div style={{
            marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <div style={{
              padding: '6px 16px', borderRadius: 20, fontSize: 13, fontWeight: 700,
              background: '#6366f111', border: '1px solid #6366f133', color: '#818cf8',
              fontFamily: "'Space Mono', monospace",
            }}>
              Score: {state.analysis.overall_score}/100
            </div>
            <button
              onClick={handleReset}
              style={{
                padding: '6px 14px', background: '#1e293b', border: '1px solid #334155',
                borderRadius: 8, color: '#94a3b8', fontSize: 13, cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              ↩ New Analysis
            </button>
          </div>
        )}
      </header>

      {/* Tab Bar */}
      <nav style={{
        display: 'flex', gap: 2, padding: '0 36px',
        borderBottom: '1px solid #1e293b',
        background: 'rgba(2,8,23,0.6)',
      }}>
        {TABS.map(({ key, label }) => {
          const disabled = (key === 'results' && !canResults) || (key === 'generate' && !canGenerate)
          const active = tab === key
          return (
            <button
              key={key}
              onClick={() => !disabled && goTo(key)}
              style={{
                padding: '13px 20px', fontSize: 13.5, fontWeight: 600,
                background: 'none', border: 'none', cursor: disabled ? 'not-allowed' : 'pointer',
                borderBottom: active ? '2px solid #6366f1' : '2px solid transparent',
                color: active ? '#818cf8' : disabled ? '#334155' : '#64748b',
                fontFamily: 'inherit', transition: 'color 0.2s',
              }}
            >
              {label}
              {disabled && key !== 'analyze' && (
                <span style={{ marginLeft: 6, fontSize: 11, opacity: 0.5 }}>
                  {key === 'results' ? '(analyze first)' : '(run analysis first)'}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {/* Pages */}
      {tab === 'analyze' && <AnalyzePage state={state} onAnalyze={handleAnalyze} />}
      {tab === 'results' && <ResultsPage state={state} onGenerate={handleGenerate} />}
      {tab === 'generate' && (
        <GeneratePage
          state={state}
          onRegenerate={handleGenerate}
          onBack={() => goTo('results')}
        />
      )}
    </div>
  )
}
