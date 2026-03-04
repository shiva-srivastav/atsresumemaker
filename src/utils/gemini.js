import { GoogleGenerativeAI } from '@google/generative-ai'

// ── Model priority list — tries each in order if rate limited ─────────────────
const MODEL_FALLBACKS = [
  'gemini-3.1-pro-preview',           // Latest flagship (High reasoning)
  'gemini-3-flash-preview',         // Latest high-speed production model
   'gemini-2.5-pro',           // Stable, high-context (1M+ tokens)
  'gemini-3.1-flash-lite-preview',    // Most cost-efficient for high volume

  'gemini-2.5-flash',         // Stable workhorse
  'gemini-2.5-flash-lite',    // Stable low-latency backup
  'gemini-1.5-pro',           // Legacy fallback for stability
  'gemini-1.5-flash',         // Legacy fallback
]

const getClient = () => {
  const key = import.meta.env.VITE_GEMINI_API_KEY
  if (!key || key === 'your_gemini_api_key_here') {
    throw new Error('VITE_GEMINI_API_KEY is not set. Add it to your .env file.')
  }
  return new GoogleGenerativeAI(key)
}

// ── Sleep helper ───────────────────────────────────────────────────────────────
const sleep = (ms) => new Promise(r => setTimeout(r, ms))

// ── Smart caller: retries on 429 with backoff, falls back to next model ────────
async function callWithRetry(prompt, options = {}) {
  const genAI  = getClient()
  const {
    parseJSON    = false,
    maxRetries   = 3,
    onStatus     = null,  // callback(message) for UI status updates
  } = options

  for (const modelName of MODEL_FALLBACKS) {
    let attempt = 0
    while (attempt <= maxRetries) {
      try {
        onStatus?.(`Using ${modelName}…`)
        const model  = genAI.getGenerativeModel({ model: modelName })
        const result = await model.generateContent(prompt)
        const text   = result.response.text().trim()

        if (!parseJSON) return text

        // Strip markdown fences
        const clean = text
          .replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '').trim()
        try {
          return JSON.parse(clean)
        } catch {
          const match = clean.match(/\{[\s\S]*\}/)
          if (match) return JSON.parse(match[0])
          throw new Error('Response was not valid JSON. Please try again.')
        }

      } catch (err) {
        const msg   = err?.message || ''
        const is429 = msg.includes('429') || msg.includes('quota') || msg.includes('RESOURCE_EXHAUSTED')

        if (is429) {
          // Extract retry delay from error message if available (e.g. "retry in 25s")
          const delayMatch = msg.match(/retry\s+in\s+([\d.]+)s/i)
          const waitSec    = delayMatch ? Math.ceil(parseFloat(delayMatch[1])) + 2 : Math.pow(2, attempt + 1) * 5
          attempt++

          if (attempt <= maxRetries) {
            onStatus?.(`Rate limited on ${modelName}. Waiting ${waitSec}s… (attempt ${attempt}/${maxRetries})`)
            await sleep(waitSec * 1000)
            continue   // retry same model
          } else {
            onStatus?.(`${modelName} quota exhausted — trying next model…`)
            break       // try next model in fallback list
          }
        }

        // Non-rate-limit error: rethrow
        throw err
      }
    }
  }

  throw new Error(
    'All Gemini models are currently rate limited on your free tier.\n\n' +
    'Options:\n' +
    '• Wait ~1 minute and try again\n' +
    '• Upgrade to a paid Gemini API plan at https://ai.dev\n' +
    '• Free tier limit: 20 requests/day per model'
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// PROMPTS
// ═══════════════════════════════════════════════════════════════════════════════
const ATS_SYSTEM = `You are an elite ATS (Applicant Tracking System) expert and senior technical recruiter with 15+ years of experience at FAANG companies and top-tier ATS platforms (Workday, Greenhouse, Lever, Taleo, iCIMS). Analyze resumes with the precision of real ATS parsers AND experienced hiring managers.

Return ONLY a valid raw JSON object (no markdown, no code fences). Use this exact structure:

{
  "overall_score": <0-100 integer>,
  "grade": "<A+|A|A-|B+|B|B-|C+|C|D|F>",
  "summary": "<2-3 sentence executive summary of the resume's ATS performance>",
  "sections": {
    "contact":           { "score": <0-10>,  "max": 10,  "feedback": "<specific feedback>", "issues": [] },
    "summary_objective": { "score": <0-10>,  "max": 10,  "feedback": "<specific feedback>", "issues": [] },
    "work_experience":   { "score": <0-20>,  "max": 20,  "feedback": "<specific feedback>", "issues": [] },
    "skills_keywords":   { "score": <0-20>,  "max": 20,  "feedback": "<specific feedback>", "issues": [], "missing_keywords": [] },
    "education":         { "score": <0-10>,  "max": 10,  "feedback": "<specific feedback>", "issues": [] },
    "projects":          { "score": <0-15>,  "max": 15,  "feedback": "<specific feedback>", "issues": [] },
    "certifications":    { "score": <0-10>,  "max": 10,  "feedback": "<specific feedback>", "issues": [] },
    "formatting_ats":    { "score": <0-5>,   "max": 5,   "feedback": "<specific feedback>", "issues": [] }
  },
  "keyword_match": <0-100 if JD provided, else null>,
  "top_strengths": ["<strength1>", "<strength2>", "<strength3>"],
  "critical_fixes": [
    { "priority": "HIGH|MEDIUM|LOW", "title": "<fix title>", "description": "<exact action to take>" }
  ],
  "ats_compatibility": {
    "parser_friendly":    <true|false>,
    "has_tables":         <true|false>,
    "has_columns":        <true|false>,
    "has_images":         <true|false>,
    "has_headers_footers":<true|false>,
    "font_issues":        <true|false>,
    "special_chars":      <true|false>
  },
  "found_keywords":      ["<kw1>", "<kw2>"],
  "jd_matched_keywords": ["<kw1>"]
}

Scoring guidelines:
- Contact (10): full name, phone, email, LinkedIn URL, GitHub/portfolio = 10. Missing each = -2.
- Summary (10): present + relevant + keyword-rich = 10. Missing = 0.
- Work Experience (20): quantified achievements, action verbs, relevance, recency = 20.
- Skills/Keywords (20): ATS keyword density, relevant tech stack, properly labeled = 20.
- Education (10): degree, institution, dates, GPA (if strong) = 10.
- Projects (15): tech stack mentioned, impact metrics, relevant = 15.
- Certifications (10): relevant, recent, recognized = 10.
- Formatting (5): no tables/columns/images/special chars, standard fonts = 5.

Be strict and accurate. Real ATS systems are ruthless. Do not inflate scores.`

const GEN_SYSTEM = `You are a professional resume writer and ATS optimization expert with 10+ years of experience writing resumes that pass ATS filters and impress hiring managers at top companies.

Generate a complete, ATS-optimized resume in plain text format. Rules:
- Start with candidate's name (ALL CAPS) then contact info on one line
- Use these exact section headers (ALL CAPS): PROFESSIONAL SUMMARY, PROFESSIONAL EXPERIENCE, PROJECTS, TECHNICAL SKILLS, EDUCATION, CERTIFICATIONS
- Use hyphens (-) for bullet points, never special characters
- Every bullet in work experience must start with a strong action verb
- Quantify every achievement with numbers/percentages where possible
- Add "Tech Stack:" line for each role and project
- Integrate ALL missing keywords naturally — never keyword-stuff
- Keep formatting simple: no tables, columns, boxes, or special chars
- Dates format: MMM YYYY – MMM YYYY (e.g., Apr 2025 – Sep 2025)
- Output ONLY the resume text, nothing else, no explanation`

// ═══════════════════════════════════════════════════════════════════════════════
// PUBLIC API
// ═══════════════════════════════════════════════════════════════════════════════
export async function analyzeResume(resumeText, jdText = '', onStatus = null) {
  const userContent = `RESUME:\n${resumeText}${jdText ? `\n\nJOB DESCRIPTION:\n${jdText}` : ''}`

  return callWithRetry(
    [{ text: ATS_SYSTEM }, { text: userContent }],
    { parseJSON: true, onStatus }
  )
}

export async function generateATSResume(resumeText, analysis, onStatus = null) {
  const fixes   = analysis.critical_fixes?.map(f => `[${f.priority}] ${f.title}: ${f.description}`).join('\n') || ''
  const missing = analysis.sections?.skills_keywords?.missing_keywords?.join(', ') || ''

  const prompt = `${GEN_SYSTEM}\n\nORIGINAL RESUME:\n${resumeText}\n\nATS ISSUES TO FIX:\n${fixes}\n\nMISSING KEYWORDS TO INTEGRATE:\n${missing}\n\nGenerate the complete optimized resume now:`

  return callWithRetry(prompt, { parseJSON: false, onStatus })
}
