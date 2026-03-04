import mammoth from 'mammoth'

export async function extractTextFromFile(file) {
  const ext = file.name.split('.').pop().toLowerCase()
  const arrayBuffer = await file.arrayBuffer()

  if (ext === 'pdf' || file.type === 'application/pdf') {
    return extractPdf(arrayBuffer)
  }

  if (ext === 'docx' || file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    return extractDocx(arrayBuffer)
  }

  if (ext === 'txt' || file.type === 'text/plain') {
    return new TextDecoder().decode(arrayBuffer)
  }

  throw new Error(`Unsupported file type: .${ext}. Please upload PDF, DOCX, or TXT.`)
}

async function extractPdf(arrayBuffer) {
  // Dynamically import pdfjs to avoid worker issues at startup
  const pdfjs = await import('pdfjs-dist')
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.mjs',
    import.meta.url
  ).toString()

  const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise
  const pages = []

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    // Reconstruct text with proper line breaks based on Y positions
    let lastY = null
    let line = ''
    const lines = []
    for (const item of content.items) {
      if (lastY !== null && Math.abs(item.transform[5] - lastY) > 5) {
        if (line.trim()) lines.push(line.trim())
        line = ''
      }
      line += item.str + ' '
      lastY = item.transform[5]
    }
    if (line.trim()) lines.push(line.trim())
    pages.push(lines.join('\n'))
  }

  return pages.join('\n\n').trim()
}

async function extractDocx(arrayBuffer) {
  const result = await mammoth.extractRawText({ arrayBuffer })
  if (result.messages.length > 0) {
    console.warn('DOCX extraction warnings:', result.messages)
  }
  return result.value.trim()
}
