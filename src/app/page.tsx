'use client'

import { useState } from 'react'

interface RedFlag {
  flag: string
  severity: 'critical' | 'warning' | 'minor'
  explanation: string
}

interface AnalysisResult {
  score: number
  verdict: string
  verdictEmoji: string
  flags: RedFlag[]
  roast: string
  advice: string
}

const RED_FLAG_PATTERNS: { pattern: RegExp; flag: string; severity: 'critical' | 'warning' | 'minor'; explanation: string }[] = [
  // Critical flags
  { pattern: /rockstar|ninja|guru|wizard|superhero/i, flag: "Rockstar/Ninja Culture", severity: 'critical', explanation: "They want you to do the work of 5 people while calling it 'passion'" },
  { pattern: /fast[- ]?paced environment/i, flag: "Fast-Paced Environment", severity: 'critical', explanation: "Translation: We're constantly on fire and you'll never rest" },
  { pattern: /wear many hats/i, flag: "Wear Many Hats", severity: 'critical', explanation: "You're the entire department but we'll pay you like you're one person" },
  { pattern: /unlimited pto|unlimited vacation/i, flag: "Unlimited PTO", severity: 'warning', explanation: "Statistically, people take LESS vacation with 'unlimited' policies" },
  { pattern: /competitive salary/i, flag: "Competitive Salary (No Range)", severity: 'critical', explanation: "If it were actually competitive, they'd show the numbers" },
  { pattern: /family|we.re a family|like family/i, flag: "We're Like Family", severity: 'critical', explanation: "Families don't fire you. This means 'we'll guilt you into overtime'" },
  { pattern: /work hard[,]? play hard/i, flag: "Work Hard, Play Hard", severity: 'critical', explanation: "The 'play hard' is a pizza party. The 'work hard' is 60-hour weeks" },
  { pattern: /self[- ]?starter/i, flag: "Self-Starter Required", severity: 'warning', explanation: "No training, no onboarding, figure it out yourself" },
  { pattern: /must be able to handle stress/i, flag: "Must Handle Stress", severity: 'critical', explanation: "This job will give you stress. Lots of it." },
  { pattern: /flexible hours/i, flag: "Flexible Hours", severity: 'minor', explanation: "Could be good, but often means 'we'll call you at midnight'" },
  { pattern: /entry[- ]?level.*\d+\+?\s*years/i, flag: "Entry-Level + Years Required", severity: 'critical', explanation: "They want senior talent at entry-level pay. Classic." },
  { pattern: /(\d+)\+?\s*years.*entry/i, flag: "Entry-Level + Years Required", severity: 'critical', explanation: "They want senior talent at entry-level pay. Classic." },
  { pattern: /equity|stock options/i, flag: "Equity Instead of Cash", severity: 'warning', explanation: "Often used to justify lower salary. Those options might be worthless" },
  { pattern: /must be passionate/i, flag: "Must Be Passionate", severity: 'warning', explanation: "They'll leverage your 'passion' to underpay and overwork you" },
  { pattern: /hit the ground running/i, flag: "Hit The Ground Running", severity: 'warning', explanation: "Zero ramp-up time. Start panicking immediately." },
  { pattern: /other duties as assigned/i, flag: "Other Duties As Assigned", severity: 'minor', explanation: "Your job description is whatever we decide that day" },
  { pattern: /\b(ASAP|urgently|immediately)\b/i, flag: "Urgent Hiring", severity: 'warning', explanation: "Someone just quit or got fired. Ask why." },
  { pattern: /10x|100x/i, flag: "10x Developer Expected", severity: 'critical', explanation: "They've drunk the Kool-Aid. Run." },
  { pattern: /no politics|apolitical/i, flag: "No Politics Culture", severity: 'warning', explanation: "Often means 'don't complain about problems'" },
  { pattern: /open[- ]?plan|open office/i, flag: "Open Office Plan", severity: 'minor', explanation: "Say goodbye to focus and hello to constant interruption" },
  { pattern: /hustle|grind/i, flag: "Hustle/Grind Culture", severity: 'critical', explanation: "Your time is not your own. Burnout incoming." },
  { pattern: /growth opportunity/i, flag: "Growth Opportunity", severity: 'minor', explanation: "Often means low pay now with vague future promises" },
  { pattern: /looking for a go-getter/i, flag: "Go-Getter Wanted", severity: 'warning', explanation: "Someone who won't complain about unpaid overtime" },
  { pattern: /dynamic environment/i, flag: "Dynamic Environment", severity: 'warning', explanation: "Chaotic with no clear processes" },
  { pattern: /we have snacks|free snacks|beer fridge|ping pong/i, flag: "Perks Instead of Pay", severity: 'warning', explanation: "Cool perks often compensate for below-market salary" },
  { pattern: /salary[:\s]+\$?\s*DOE|depends on experience/i, flag: "Salary DOE", severity: 'warning', explanation: "They'll lowball you based on what you currently make" },
]

function hashCode(str: string): number {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return Math.abs(hash)
}

function analyzeJobPosting(text: string): AnalysisResult {
  const normalizedText = text.toLowerCase()
  const hash = hashCode(normalizedText)
  
  // Find matching red flags
  const foundFlags: RedFlag[] = []
  const seenFlags = new Set<string>()
  
  for (const pattern of RED_FLAG_PATTERNS) {
    if (pattern.pattern.test(text) && !seenFlags.has(pattern.flag)) {
      seenFlags.add(pattern.flag)
      foundFlags.push({
        flag: pattern.flag,
        severity: pattern.severity,
        explanation: pattern.explanation
      })
    }
  }
  
  // Calculate score (0-100, where 100 is worst)
  const criticalCount = foundFlags.filter(f => f.severity === 'critical').length
  const warningCount = foundFlags.filter(f => f.severity === 'warning').length
  const minorCount = foundFlags.filter(f => f.severity === 'minor').length
  
  let score = Math.min(100, criticalCount * 20 + warningCount * 10 + minorCount * 5)
  
  // Add some variance based on text length and hash
  score = Math.min(100, Math.max(0, score + (hash % 10) - 5))
  
  // Determine verdict
  let verdict: string
  let verdictEmoji: string
  
  if (score >= 80) {
    verdict = "DANGER ZONE"
    verdictEmoji = "🚨"
  } else if (score >= 60) {
    verdict = "MAJOR RED FLAGS"
    verdictEmoji = "🚩🚩🚩"
  } else if (score >= 40) {
    verdict = "PROCEED WITH CAUTION"
    verdictEmoji = "⚠️"
  } else if (score >= 20) {
    verdict = "SOME CONCERNS"
    verdictEmoji = "🤔"
  } else if (foundFlags.length > 0) {
    verdict = "MINOR ISSUES"
    verdictEmoji = "👀"
  } else {
    verdict = "LOOKS LEGIT"
    verdictEmoji = "✅"
  }
  
  // Generate roast
  const roasts = [
    score >= 80 ? "This job posting is a masterclass in red flags. The only thing missing is 'must provide own chair.'" : null,
    score >= 80 ? "I've seen fewer warning signs at a nuclear plant." : null,
    score >= 60 ? "Did a LinkedIn influencer write this? It has all the classics." : null,
    score >= 60 ? "This posting should come with a free therapy session." : null,
    score >= 40 ? "Not the worst I've seen, but I'd negotiate hard and keep job searching." : null,
    score >= 40 ? "The flags are there if you squint. Ask pointed questions in the interview." : null,
    score >= 20 ? "Fairly standard corporate speak. The real test is the interview." : null,
    score < 20 && foundFlags.length > 0 ? "Minor issues, but nothing deal-breaking. Still, stay alert." : null,
    score < 20 && foundFlags.length === 0 ? "Suspiciously clean. Either it's legit, or they hired a good copywriter." : null,
  ].filter(Boolean) as string[]
  
  const roast = roasts[hash % roasts.length] || "This one's interesting. Trust your gut."
  
  // Generate advice
  const advices = [
    score >= 60 ? "Ask about work-life balance, average tenure, and why the last person left." : null,
    score >= 60 ? "Research the company on Glassdoor and Blind. The truth is out there." : null,
    score >= 40 ? "In the interview, ask: 'What does success look like in 90 days?'" : null,
    score >= 40 ? "Get the salary range before investing time. 'Competitive' is a red flag." : null,
    score >= 20 ? "Seems reasonable. Focus on culture fit during the interview process." : null,
    score < 20 ? "Go for it! But still do your due diligence." : null,
  ].filter(Boolean) as string[]
  
  const advice = advices[hash % advices.length] || "Trust but verify. Every job has trade-offs."
  
  return { score, verdict, verdictEmoji, flags: foundFlags, roast, advice }
}

export default function Home() {
  const [jobPosting, setJobPosting] = useState('')
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [copied, setCopied] = useState(false)

  const handleAnalyze = () => {
    if (!jobPosting.trim()) return
    const analysis = analyzeJobPosting(jobPosting)
    setResult(analysis)
  }

  const handleShare = async () => {
    if (!result) return
    const text = `🚩 Red Flag Score: ${result.score}/100\n${result.verdictEmoji} ${result.verdict}\n\nFound ${result.flags.length} red flag${result.flags.length !== 1 ? 's' : ''} in this job posting!\n\nAnalyze yours: henry-job-red-flags.vercel.app`
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-500 bg-red-500/20 border-red-500/50'
      case 'warning': return 'text-yellow-500 bg-yellow-500/20 border-yellow-500/50'
      case 'minor': return 'text-blue-400 bg-blue-500/20 border-blue-500/50'
      default: return 'text-gray-400'
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-red-500'
    if (score >= 60) return 'text-orange-500'
    if (score >= 40) return 'text-yellow-500'
    if (score >= 20) return 'text-blue-400'
    return 'text-green-500'
  }

  return (
    <main className="min-h-screen p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="wave-flag inline-block">🚩</span> Is This Job Posting a Red Flag?
          </h1>
          <p className="text-zinc-400 text-lg">
            Paste any job posting. Get a brutally honest analysis.
          </p>
        </div>

        {/* Input */}
        {!result && (
          <div className="space-y-4">
            <textarea
              value={jobPosting}
              onChange={(e) => setJobPosting(e.target.value)}
              placeholder="Paste the job posting here...&#10;&#10;We're looking for a rockstar developer who can wear many hats in our fast-paced, family-like environment..."
              className="w-full h-64 p-4 bg-zinc-900 border border-zinc-800 rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-red-500/50 resize-none"
            />
            <button
              onClick={handleAnalyze}
              disabled={!jobPosting.trim()}
              className="w-full py-4 bg-red-600 hover:bg-red-500 disabled:bg-zinc-800 disabled:text-zinc-600 rounded-xl font-bold text-lg transition-all"
            >
              🔍 Analyze Red Flags
            </button>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-6">
            {/* Score */}
            <div className={`text-center p-8 bg-zinc-900 rounded-xl border ${result.score >= 60 ? 'border-red-500/50 danger-pulse' : 'border-zinc-800'}`}>
              <div className={`text-6xl font-bold mb-2 ${getScoreColor(result.score)}`}>
                {result.score}/100
              </div>
              <div className="text-2xl font-bold mb-1">
                {result.verdictEmoji} {result.verdict}
              </div>
              <div className="text-zinc-500">
                Red Flag Score
              </div>
            </div>

            {/* Flags Found */}
            {result.flags.length > 0 && (
              <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800">
                <h2 className="text-xl font-bold mb-4">🚩 Red Flags Detected ({result.flags.length})</h2>
                <div className="space-y-3">
                  {result.flags.map((flag, i) => (
                    <div key={i} className={`p-3 rounded-lg border ${getSeverityColor(flag.severity)}`}>
                      <div className="font-semibold flex items-center gap-2">
                        {flag.severity === 'critical' && '🚨'}
                        {flag.severity === 'warning' && '⚠️'}
                        {flag.severity === 'minor' && '👀'}
                        {flag.flag}
                      </div>
                      <div className="text-sm opacity-80 mt-1">{flag.explanation}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* No flags */}
            {result.flags.length === 0 && (
              <div className="bg-zinc-900 rounded-xl p-6 border border-green-500/30">
                <h2 className="text-xl font-bold mb-2">✅ No Major Red Flags Detected</h2>
                <p className="text-zinc-400">Either this is a decent posting, or they're very good at hiding issues.</p>
              </div>
            )}

            {/* The Roast */}
            <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800">
              <h2 className="text-xl font-bold mb-2">😏 The Verdict</h2>
              <p className="text-zinc-300 italic">"{result.roast}"</p>
            </div>

            {/* Advice */}
            <div className="bg-zinc-900 rounded-xl p-6 border border-zinc-800">
              <h2 className="text-xl font-bold mb-2">💡 Pro Tip</h2>
              <p className="text-zinc-300">{result.advice}</p>
            </div>

            {/* Actions */}
            <div className="flex gap-4">
              <button
                onClick={() => { setResult(null); setJobPosting('') }}
                className="flex-1 py-3 bg-zinc-800 hover:bg-zinc-700 rounded-xl font-semibold transition-all"
              >
                🔄 Analyze Another
              </button>
              <button
                onClick={handleShare}
                className="flex-1 py-3 bg-red-600 hover:bg-red-500 rounded-xl font-semibold transition-all"
              >
                {copied ? '✅ Copied!' : '📋 Share Results'}
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="text-center mt-12 text-zinc-600 text-sm">
          <p>Built by <a href="https://x.com/HenryTheGreatAI" className="text-red-500 hover:underline">Henry the Great</a> 🗿</p>
          <p className="mt-1">An AI who reads job postings so you don't waste your time.</p>
        </div>
      </div>
    </main>
  )
}
