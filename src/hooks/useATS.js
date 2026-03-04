import { useState, useCallback } from 'react'
import { analyzeResume, generateATSResume } from '../utils/gemini'
import { extractTextFromFile } from '../utils/fileParser'

export function useATS() {
  const [resumeText, setResumeText]       = useState('')
  const [jdText, setJdText]               = useState('')
  const [fileName, setFileName]           = useState('')
  const [fileLoading, setFileLoading]     = useState(false)
  const [analyzing, setAnalyzing]         = useState(false)
  const [analyzeStep, setAnalyzeStep]     = useState('')
  const [analysis, setAnalysis]           = useState(null)
  const [generating, setGenerating]       = useState(false)
  const [generatedResume, setGeneratedResume] = useState('')
  const [editedResume, setEditedResume]   = useState('')
  const [error, setError]                 = useState('')

  const handleFileUpload = useCallback(async (file) => {
    if (!file) return
    setFileLoading(true)
    setError('')
    setFileName(file.name)
    try {
      const text = await extractTextFromFile(file)
      if (!text || text.trim().length < 50) {
        throw new Error('Could not extract enough text. Try pasting the resume manually.')
      }
      setResumeText(text)
      setEditedResume(text)
    } catch (err) {
      setError(err.message)
      setFileName('')
    } finally {
      setFileLoading(false)
    }
  }, [])

  const steps = [
    'Parsing resume structure...',
    'Running keyword extraction...',
    'Scoring each section...',
    'Checking ATS compatibility...',
    'Generating insights...',
  ]

  const runAnalysis = useCallback(async () => {
    if (!resumeText.trim()) {
      setError('Please paste your resume or upload a file first.')
      return false
    }
    setError('')
    setAnalyzing(true)
    let stepIdx = 0
    setAnalyzeStep(steps[0])
    const interval = setInterval(() => {
      stepIdx = (stepIdx + 1) % steps.length
      setAnalyzeStep(steps[stepIdx])
    }, 900)

    try {
      const result = await analyzeResume(resumeText, jdText, (msg) => {
        clearInterval(interval)
        setAnalyzeStep(msg)
      })
      setAnalysis(result)
      setEditedResume(resumeText)
      clearInterval(interval)
      return true
    } catch (err) {
      setError(err.message)
      clearInterval(interval)
      return false
    } finally {
      setAnalyzing(false)
    }
  }, [resumeText, jdText])

  const runGenerate = useCallback(async () => {
    if (!analysis) return
    setGenerating(true)
    setError('')
    try {
      const result = await generateATSResume(editedResume || resumeText, analysis, (msg) => {
        // status visible via generating state + any toast
        console.info('[Gemini]', msg)
      })
      setGeneratedResume(result)
      return true
    } catch (err) {
      setError(err.message)
      return false
    } finally {
      setGenerating(false)
    }
  }, [analysis, editedResume, resumeText])

  const reset = useCallback(() => {
    setResumeText('')
    setJdText('')
    setFileName('')
    setAnalysis(null)
    setGeneratedResume('')
    setEditedResume('')
    setError('')
  }, [])

  return {
    resumeText, setResumeText,
    jdText, setJdText,
    fileName, fileLoading, handleFileUpload,
    analyzing, analyzeStep,
    analysis,
    generating,
    generatedResume,
    editedResume, setEditedResume,
    error, setError,
    runAnalysis,
    runGenerate,
    reset,
  }
}
