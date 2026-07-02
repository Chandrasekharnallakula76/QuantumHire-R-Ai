import { useState } from "react"
import {
  Send,
  Mail,
  User,
  Briefcase,
  Eraser,
  CheckCircle,
  AlertCircle,
  Loader2,
  FileText,
  Link,
  Copy,
  Sun,
  Moon,
} from "lucide-react"
import { getApiHeaders, getApiUrl } from "@/lib/api"
import { useTheme } from "@/components/theme-provider"

interface Props {
  onInterviewSent: () => void
}

export function HRDashboard({ onInterviewSent }: Props) {
  const defaultRounds = ["psychometrics", "softskills", "resume", "jd"]
  const { theme, setTheme } = useTheme()
  const isDark = theme === "dark"
  const [candidateEmail, setCandidateEmail] = useState("")
  const [candidateName, setCandidateName] = useState("")
  const [role, setRole] = useState("General")
  const [jobDescription, setJobDescription] = useState("")
  const [resumeText, setResumeText] = useState("")
  const [timeMinutes, setTimeMinutes] = useState(30)
  const [webhookUrl, setWebhookUrl] = useState("")
  const [selectedRounds, setSelectedRounds] = useState<string[]>(defaultRounds)
  const [sending, setSending] = useState(false)
  const [result, setResult] = useState<{
    ok: boolean
    msg: string
    interviewId?: string
    link?: string
    otp?: string
  } | null>(null)
  const [sentList, setSentList] = useState<
    { name: string; email: string; time: string; id: string; link: string }[]
  >([])
  const [copiedId, setCopiedId] = useState("")
  const [sendingMail, setSendingMail] = useState(false)
  const [mailResult, setMailResult] = useState<{
    ok: boolean
    msg: string
  } | null>(null)

  const toggleRound = (r: string) => {
    setSelectedRounds((prev) =>
      prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r]
    )
  }

  const handleClearForm = () => {
    setCandidateEmail("")
    setCandidateName("")
    setRole("General")
    setJobDescription("")
    setResumeText("")
    setTimeMinutes(30)
    setWebhookUrl("")
    setSelectedRounds(defaultRounds)
    setResult(null)
    setMailResult(null)
    setCopiedId("")
  }

  const handleSend = async () => {
    if (!candidateEmail || !candidateName) return
    setSending(true)
    setResult(null)
    setMailResult(null)

    try {
      const res = await fetch(getApiUrl("/api/create-interview"), {
        method: "POST",
        headers: getApiHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          candidate_name: candidateName,
          candidate_email: candidateEmail,
          role,
          job_description: jobDescription,
          resume_text: resumeText,
          time_minutes: timeMinutes,
          webhook_url: webhookUrl,
          rounds: selectedRounds,
        }),
      })
      const data = await res.json()
      if (res.ok) {
        setResult({
          ok: true,
          msg: data.message || "Interview created!",
          interviewId: data.interview_id,
          link: data.interview_link,
          otp: data.otp_code,
        })
        setSentList((prev) => [
          {
            name: candidateName,
            email: candidateEmail,
            time: new Date().toLocaleTimeString("en-US", {
              hour: "numeric",
              minute: "2-digit",
              hour12: true,
            }),
            id: data.interview_id,
            link: data.interview_link,
          },
          ...prev,
        ])
        onInterviewSent()
      } else {
        setResult({
          ok: false,
          msg: data.detail || "Failed to create interview",
        })
      }
    } catch (e: any) {
      setResult({
        ok: false,
        msg: "Network error: " + (e.message || "Cannot reach server"),
      })
    } finally {
      setSending(false)
    }
  }

  const handleSendMail = async () => {
    if (!result?.link) return
    setSendingMail(true)
    setMailResult(null)

    try {
      const res = await fetch(getApiUrl("/api/send-interview"), {
        method: "POST",
        headers: getApiHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          candidate_email: candidateEmail,
          candidate_name: candidateName,
          role,
          interview_url: result.link,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok) {
        setMailResult({
          ok: true,
          msg: data.message || "Interview email sent to candidate!",
        })
      } else {
        setMailResult({
          ok: false,
          msg: data.detail || "Failed to send interview email",
        })
      }
    } catch (e: any) {
      setMailResult({
        ok: false,
        msg: "Network error: " + (e.message || "Cannot reach server"),
      })
    } finally {
      setSendingMail(false)
    }
  }

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(""), 2000)
  }

  const ROLES = [
    "General",
    "Sales",
    "Project Management",
    "Marketing",
    "Web Design",
    "Computer Science and Engineering",
    "Consulting",
    "Customer Success",
    "Finance",
    "Administration",
    "Data Science",
    "DevOps",
    "Full Stack Developer",
    "Machine Learning Engineer",
    "Product Manager",
  ]

  const ROUNDS = [
    {
      key: "psychometrics",
      label: "Psychometrics",
      desc: "OCEAN + 16PF personality traits",
      activeClass: "bg-emerald-50/50 border-emerald-100",
      iconClass: "border-emerald-500 bg-emerald-500",
    },
    {
      key: "softskills",
      label: "Soft Skills",
      desc: "Scenario-based MCQs",
      activeClass: "bg-emerald-50/50 border-emerald-100",
      iconClass: "border-emerald-500 bg-emerald-500",
    },
    {
      key: "resume",
      label: "Resume Review",
      desc: "AI-generated from resume",
      activeClass: "bg-emerald-50/50 border-emerald-100",
      iconClass: "border-emerald-500 bg-emerald-500",
    },
    {
      key: "jd",
      label: "Technical / JD",
      desc: "AI-generated from job description",
      activeClass: "bg-emerald-50/50 border-emerald-100",
      iconClass: "border-emerald-500 bg-emerald-500",
    },
  ]

  const TIME_OPTIONS = [15, 20, 30, 45, 60]

  return (
    <div className="flex min-h-screen flex-col bg-[radial-gradient(circle_at_top,_#f8fafc_0%,_#f1f5f9_42%,_#ffffff_100%)] text-slate-900 dark:bg-[radial-gradient(circle_at_top,_#0b1220_0%,_#0a0f1a_42%,_#05070d_100%)] dark:text-slate-100">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-black bg-black px-3 py-2 shadow-[0_1px_8px_rgba(15,23,42,0.04)] backdrop-blur-md sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div>
            <img
              src="/darkmodeimage-removebg-preview.png"
              alt="CognitiveScreen AI"
              className="h-10 w-auto object-contain"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="hidden h-8 items-center gap-2 bg-slate-800 px-4 text-xs text-slate-300 shadow-[0_8px_18px_rgba(15,23,42,0.22)] sm:flex"
            style={{ borderRadius: "9px" }}
          >
            <span className="size-2 animate-pulse rounded-full bg-emerald-500" />
            System Online
          </div>
          <button
            type="button"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            aria-label={
              isDark ? "Switch to light theme" : "Switch to dark theme"
            }
            className="flex h-8 w-8 items-center justify-center bg-slate-800 text-slate-300 shadow-[0_8px_18px_rgba(15,23,42,0.22)] transition-colors hover:bg-slate-700"
            style={{ borderRadius: "9px" }}
          >
            {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto">
        <div className="w-full p-2.5 lg:grid lg:grid-cols-[43%_31%_25%] lg:items-stretch lg:gap-2.5">
          <div className="w-full lg:sticky lg:top-2 lg:h-[calc(100vh-80px)]">
            <div className="h-full scrollbar-none overflow-y-auto rounded-3xl border border-emerald-100 bg-white/95 p-4 shadow-[0_24px_80px_rgba(16,185,129,0.12)] sm:p-5 lg:p-6 dark:border-slate-800 dark:bg-slate-900/95 dark:shadow-[0_24px_80px_rgba(0,0,0,0.4)]">
              <div className="mb-6 flex items-start justify-between gap-3 sm:items-center">
                <div className="flex items-start gap-3 sm:items-center">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-100 dark:border-emerald-800/60 dark:bg-emerald-950/40">
                    <Send className="size-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      Create Interview
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Configure AI interview with JD, resume, rounds and timing
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleClearForm}
                  aria-label="Clear interview form"
                  title="Clear form"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:border-red-800/50 dark:hover:bg-red-950/30 dark:hover:text-red-400"
                >
                  <Eraser className="size-4" />
                </button>
              </div>

              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[10px] font-bold tracking-widest text-slate-500 uppercase dark:text-slate-400">
                      Candidate Name
                    </label>
                    <div className="relative">
                      <User className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                      <input
                        type="text"
                        value={candidateName}
                        onChange={(e) => setCandidateName(e.target.value)}
                        placeholder="e.g. Manideep Kumar"
                        className="w-full rounded-xl border border-slate-200 bg-white py-3 pr-4 pl-10 text-sm text-slate-800 transition-all outline-none placeholder:text-slate-400 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:focus:ring-emerald-900/40"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[10px] font-bold tracking-widest text-slate-500 uppercase dark:text-slate-400">
                      Candidate Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                      <input
                        type="email"
                        value={candidateEmail}
                        onChange={(e) => setCandidateEmail(e.target.value)}
                        placeholder="candidate@example.com"
                        className="w-full rounded-xl border border-slate-200 bg-white py-3 pr-4 pl-10 text-sm text-slate-800 transition-all outline-none placeholder:text-slate-400 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:focus:ring-emerald-900/40"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[10px] font-bold tracking-widest text-slate-500 uppercase dark:text-slate-400">
                      Interview Role
                    </label>
                    <div className="relative">
                      <Briefcase className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                      <select
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pr-4 pl-10 text-sm text-slate-800 transition-all outline-none focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-emerald-500 dark:focus:ring-emerald-900/40"
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[10px] font-bold tracking-widest text-slate-500 uppercase dark:text-slate-400">
                      Interview Duration
                    </label>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                      {TIME_OPTIONS.map((t) => (
                        <button
                          key={t}
                          onClick={() => setTimeMinutes(t)}
                          className={`rounded-lg border py-2.5 text-xs font-bold transition-all ${
                            timeMinutes === t
                              ? "border-emerald-600 bg-emerald-600 text-white shadow-sm"
                              : "border-slate-200 bg-white text-slate-500 hover:border-emerald-200 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:border-emerald-700 dark:hover:text-emerald-400"
                          }`}
                        >
                          {t}m
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-[10px] font-bold tracking-widest text-slate-500 uppercase dark:text-slate-400">
                    Interview Rounds
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {ROUNDS.map((r) => (
                      <button
                        key={r.key}
                        onClick={() => toggleRound(r.key)}
                        className={`flex items-center gap-2 rounded-lg border p-1.5 text-left transition-all ${
                          selectedRounds.includes(r.key)
                            ? `${r.activeClass} shadow-sm dark:border-emerald-800/60 dark:bg-emerald-950/30`
                            : "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60"
                        }`}
                      >
                        <div
                          className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border ${
                            selectedRounds.includes(r.key)
                              ? `${r.iconClass} dark:border-emerald-500 dark:bg-emerald-500`
                              : "border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800"
                          }`}
                        >
                          {selectedRounds.includes(r.key) && (
                            <CheckCircle className="size-2.5 text-white" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                            {r.label}
                          </p>
                          <p className="truncate text-[9px] text-slate-500 dark:text-slate-400">
                            {r.desc}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {selectedRounds.includes("jd") && (
                  <div>
                    <label className="mb-1.5 block text-[10px] font-bold tracking-widest text-slate-500 uppercase dark:text-slate-400">
                      <FileText className="mr-1 inline size-3" />
                      Job Description
                    </label>
                    <textarea
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      placeholder="Paste the job description here... AI will generate technical questions from this."
                      rows={4}
                      className="w-full resize-none rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-800 transition-all outline-none placeholder:text-slate-400 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:focus:ring-emerald-900/40"
                    />
                  </div>
                )}

                {selectedRounds.includes("resume") && (
                  <div>
                    <label className="mb-1.5 block text-[10px] font-bold tracking-widest text-slate-500 uppercase dark:text-slate-400">
                      <FileText className="mr-1 inline size-3" />
                      Resume Text
                    </label>
                    <textarea
                      value={resumeText}
                      onChange={(e) => setResumeText(e.target.value)}
                      placeholder="Paste the candidate's resume text here... AI will generate probing questions from this."
                      rows={4}
                      className="w-full resize-none rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-800 transition-all outline-none placeholder:text-slate-400 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:focus:ring-emerald-900/40"
                    />
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-[10px] font-bold tracking-widest text-slate-500 uppercase dark:text-slate-400">
                    <Link className="mr-1 inline size-3" />
                    Webhook URL (optional)
                  </label>
                  <input
                    type="url"
                    value={webhookUrl}
                    onChange={(e) => setWebhookUrl(e.target.value)}
                    placeholder="https://your-app.com/api/interview-results"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-800 transition-all outline-none placeholder:text-slate-400 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:focus:ring-emerald-900/40"
                  />
                  <p className="mt-1 text-[9px] text-slate-500 dark:text-slate-400">
                    Results will be posted to this URL when the interview
                    completes
                  </p>
                </div>

                <button
                  onClick={handleSend}
                  disabled={
                    sending ||
                    !candidateEmail ||
                    !candidateName ||
                    selectedRounds.length === 0
                  }
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-200 transition-all hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none dark:shadow-emerald-950/40 dark:disabled:bg-slate-800 dark:disabled:text-slate-500"
                >
                  {sending ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Creating Interview...
                    </>
                  ) : (
                    <>
                      <Send className="size-4" />
                      Create Interview
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6 flex w-full flex-col gap-2.5 lg:mt-0 lg:h-[calc(100vh-80px)]">
            {result && result.ok && result.interviewId ? (
              <div className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white/95 p-4 text-xs shadow-[0_24px_80px_rgba(16,185,129,0.12)] sm:p-5 lg:p-6 dark:border-emerald-800/50 dark:bg-emerald-950/30 dark:shadow-[0_24px_80px_rgba(0,0,0,0.35)]">
                <div className="flex items-center gap-2 font-medium text-emerald-700 dark:text-emerald-400">
                  <CheckCircle className="size-4 text-emerald-600 dark:text-emerald-400" />
                  <span>{result.msg}</span>
                </div>

                <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700 dark:bg-slate-800">
                  <div>
                    <span className="text-[9px] tracking-wider text-slate-500 uppercase dark:text-slate-400">
                      Interview ID
                    </span>
                    <p className="font-mono text-sm font-bold text-emerald-700 dark:text-emerald-400">
                      {result.interviewId}
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      copyToClipboard(
                        result.interviewId!,
                        "id-" + result.interviewId
                      )
                    }
                    className="self-end rounded-lg p-1.5 transition-colors hover:bg-slate-100 sm:self-auto dark:hover:bg-slate-700"
                  >
                    {copiedId === "id-" + result.interviewId ? (
                      <CheckCircle className="size-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="size-4 text-slate-500 dark:text-slate-400" />
                    )}
                  </button>
                </div>

                {result.otp && (
                  <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700 dark:bg-slate-800">
                    <div>
                      <span className="text-[9px] tracking-wider text-slate-500 uppercase dark:text-slate-400">
                        OTP Code
                      </span>
                      <p className="font-mono text-lg font-bold tracking-widest text-emerald-600 dark:text-emerald-400">
                        {result.otp}
                      </p>
                    </div>
                    <button
                      onClick={() =>
                        copyToClipboard(result.otp!, "otp-" + result.otp)
                      }
                      className="self-end rounded-lg p-1.5 transition-colors hover:bg-slate-100 sm:self-auto dark:hover:bg-slate-700"
                    >
                      {copiedId === "otp-" + result.otp ? (
                        <CheckCircle className="size-4 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Copy className="size-4 text-slate-500 dark:text-slate-400" />
                      )}
                    </button>
                  </div>
                )}

                {result.link && (
                  <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700 dark:bg-slate-800">
                    <div className="min-w-0 flex-1">
                      <span className="text-[9px] tracking-wider text-slate-500 uppercase dark:text-slate-400">
                        Interview Link
                      </span>
                      <p className="font-mono text-[10px] break-all text-emerald-700 sm:truncate dark:text-emerald-400">
                        {result.link}
                      </p>
                    </div>
                    <button
                      onClick={() =>
                        copyToClipboard(
                          result.link!,
                          "link-" + result.interviewId
                        )
                      }
                      className="self-end rounded-lg p-1.5 transition-colors hover:bg-slate-100 sm:ml-2 sm:self-auto dark:hover:bg-slate-700"
                    >
                      {copiedId === "link-" + result.interviewId ? (
                        <CheckCircle className="size-4 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Copy className="size-4 text-slate-500 dark:text-slate-400" />
                      )}
                    </button>
                  </div>
                )}
              </div>
            ) : result && !result.ok ? (
              <div className="flex flex-col gap-3 rounded-3xl border border-red-200 bg-red-50 p-4 text-xs text-red-600 shadow-[0_24px_80px_rgba(239,68,68,0.1)] sm:p-5 lg:p-6 dark:border-red-800/50 dark:bg-red-950/30 dark:text-red-400 dark:shadow-[0_24px_80px_rgba(0,0,0,0.35)]">
                <div className="flex items-center gap-2 font-medium">
                  <AlertCircle className="size-4" />
                  <span>{result.msg}</span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-slate-50/70 p-4 text-xs opacity-70 shadow-[0_24px_80px_rgba(148,163,184,0.08)] sm:p-5 lg:p-6 dark:border-slate-800 dark:bg-slate-900/60 dark:shadow-[0_24px_80px_rgba(0,0,0,0.3)]">
                <div className="flex items-center gap-2 font-medium text-slate-400 dark:text-slate-500">
                  <CheckCircle className="size-4 text-slate-300 dark:text-slate-600" />
                  <span>No interview created yet</span>
                </div>

                <div className="flex flex-col gap-3 rounded-lg border border-dashed border-slate-300 bg-white/60 p-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700 dark:bg-slate-800/40">
                  <div>
                    <span className="text-[9px] tracking-wider text-slate-400 uppercase dark:text-slate-500">
                      Interview ID
                    </span>
                    <p className="font-mono text-sm font-bold text-slate-300 dark:text-slate-600">
                      —
                    </p>
                  </div>
                  <Copy className="size-4 text-slate-300 dark:text-slate-600" />
                </div>

                <div className="flex flex-col gap-3 rounded-lg border border-dashed border-slate-300 bg-white/60 p-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700 dark:bg-slate-800/40">
                  <div>
                    <span className="text-[9px] tracking-wider text-slate-400 uppercase dark:text-slate-500">
                      OTP Code
                    </span>
                    <p className="font-mono text-lg font-bold tracking-widest text-slate-300 dark:text-slate-600">
                      ------
                    </p>
                  </div>
                  <Copy className="size-4 text-slate-300 dark:text-slate-600" />
                </div>

                <div className="flex flex-col gap-3 rounded-lg border border-dashed border-slate-300 bg-white/60 p-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700 dark:bg-slate-800/40">
                  <div className="min-w-0 flex-1">
                    <span className="text-[9px] tracking-wider text-slate-400 uppercase dark:text-slate-500">
                      Interview Link
                    </span>
                    <p className="font-mono text-[10px] text-slate-300 dark:text-slate-600">
                      Will appear here after creation
                    </p>
                  </div>
                  <Copy className="size-4 text-slate-300 dark:text-slate-600" />
                </div>
              </div>
            )}
            <div className="flex-1 rounded-3xl border border-emerald-100 bg-white/95 p-4 shadow-[0_24px_80px_rgba(16,185,129,0.12)] sm:p-5 lg:p-6 dark:border-slate-800 dark:bg-slate-900/95 dark:shadow-[0_24px_80px_rgba(0,0,0,0.35)]">
              {result?.ok && result.link ? (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-100 dark:border-emerald-800/60 dark:bg-emerald-950/40">
                      <Mail className="size-4 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-[9px] font-bold tracking-[0.22em] text-emerald-600 uppercase dark:text-emerald-400">
                        Email Delivery
                      </p>
                      <h4 className="text-[13px] font-bold text-slate-900 dark:text-slate-100">
                        Send Interview Email
                      </h4>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-slate-700 dark:bg-slate-800/60">
                    <p className="text-[9px] font-bold tracking-wider text-slate-400 uppercase dark:text-slate-500">
                      Recipient
                    </p>
                    <p className="mt-0.5 truncate text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {candidateName}
                    </p>
                    <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                      {candidateEmail}
                    </p>
                  </div>

                  <button
                    onClick={handleSendMail}
                    disabled={sendingMail}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-xs font-bold text-white shadow-md shadow-emerald-200/70 transition-all hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 dark:shadow-emerald-950/40"
                  >
                    {sendingMail ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Sending Email...
                      </>
                    ) : (
                      <>
                        <Mail className="size-4" />
                        Send via Email
                      </>
                    )}
                  </button>

                  {mailResult && (
                    <div
                      className={`flex items-center gap-2 rounded-xl border p-3 text-[11px] font-medium ${
                        mailResult.ok
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/50 dark:bg-emerald-950/30 dark:text-emerald-400"
                          : "border-red-200 bg-red-50 text-red-600 dark:border-red-800/50 dark:bg-red-950/30 dark:text-red-400"
                      }`}
                    >
                      {mailResult.ok ? (
                        <CheckCircle className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <AlertCircle className="size-4 shrink-0" />
                      )}
                      <span>{mailResult.msg}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col gap-4 opacity-60">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                      <Mail className="size-4 text-slate-400 dark:text-slate-500" />
                    </div>
                    <div>
                      <p className="text-[9px] font-bold tracking-[0.22em] text-slate-400 uppercase dark:text-slate-500">
                        Email Delivery
                      </p>
                      <h4 className="text-[13px] font-bold text-slate-400 dark:text-slate-500">
                        Send Interview Email
                      </h4>
                    </div>
                  </div>

                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-slate-700 dark:bg-slate-800/40">
                    <p className="text-[9px] font-bold tracking-wider text-slate-400 uppercase dark:text-slate-500">
                      Recipient
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-slate-400 dark:text-slate-500">
                      Create an interview first to enable sending
                    </p>
                  </div>

                  <button
                    disabled
                    className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-slate-200 py-3 text-xs font-bold text-slate-400 dark:bg-slate-800 dark:text-slate-500"
                  >
                    <Mail className="size-4" />
                    Send via Email
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 w-full lg:sticky lg:top-2 lg:mt-0 lg:h-[calc(100vh-80px)]">
            <div className="h-full scrollbar-none overflow-y-auto rounded-3xl border border-emerald-100 bg-white/95 p-4 shadow-[0_24px_60px_rgba(148,163,184,0.12)] sm:p-5 lg:p-6 dark:border-slate-800 dark:bg-slate-900/95 dark:shadow-[0_24px_60px_rgba(0,0,0,0.3)]">
              <h3 className="mb-3 flex items-center gap-1.5 text-[13px] font-bold text-slate-800 dark:text-slate-200">
                <Mail className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                Created Interviews
              </h3>
              {sentList.length === 0 ? (
                <div className="rounded-xl border border-dashed border-emerald-100 bg-slate-50/80 px-5 py-8 text-center dark:border-slate-700 dark:bg-slate-800/40">
                  <p className="text-[12px] font-semibold text-slate-600 dark:text-slate-400">
                    No interviews created yet
                  </p>
                  <p className="mt-1.5 text-[10px] leading-relaxed text-slate-400 dark:text-slate-500">
                    Interview records, links, and OTP details will appear here.
                  </p>
                </div>
              ) : (
                <div className="flex h-55 scrollbar-none flex-col gap-2 overflow-y-auto pr-1">
                  {sentList.map((s, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-700 dark:bg-slate-800/60"
                    >
                      <div className="mb-0.5 flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                          {s.name}
                        </p>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400">
                          {s.time}
                        </span>
                      </div>
                      <p className="mb-1 text-[10px] break-all text-slate-500 dark:text-slate-400">
                        {s.email}
                      </p>
                      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                        <span className="font-mono text-[9px] break-all text-emerald-700 dark:text-emerald-400">
                          ID: {s.id}
                        </span>
                        <button
                          onClick={() =>
                            copyToClipboard(s.link, "hist-" + s.id)
                          }
                          className="flex items-center gap-1 self-start text-[9px] text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
                        >
                          {copiedId === "hist-" + s.id ? (
                            <>
                              <CheckCircle className="size-3" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="size-3" /> Copy Link
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="my-5 h-px bg-gradient-to-r from-transparent via-emerald-100 to-transparent dark:via-slate-700" />

              <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-teal-50/60 p-4 shadow-[0_18px_50px_rgba(110,231,183,0.14)] dark:border-slate-800 dark:from-slate-800/60 dark:via-slate-900 dark:to-slate-800/40 dark:shadow-[0_18px_50px_rgba(0,0,0,0.25)]">
                <p className="text-[9px] font-bold tracking-[0.22em] text-emerald-600 uppercase dark:text-emerald-400">
                  Handoff
                </p>
                <h3 className="mt-1.5 text-[13px] font-bold text-slate-900 dark:text-slate-100">
                  Interview Flow
                </h3>
                <ol className="mt-2 space-y-1.5">
                  {[
                    "Fill in candidate details, JD, resume",
                    "Select interview rounds and duration",
                    "Click Create Interview → get link + OTP",
                    "Send link and OTP to candidate via your mailing system",
                    "Candidate consents → authenticates → takes interview",
                    "Results are sent to your webhook URL automatically",
                  ].map((step, i) => (
                    <li
                      key={i}
                      className="flex origin-left scale-100 items-start gap-2 rounded-lg p-1 text-[10px] leading-relaxed text-slate-600 transition-all duration-200 ease-out hover:scale-105 hover:bg-emerald-50 hover:text-slate-800 hover:shadow-sm dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200"
                    >
                      <span className="mt-px flex size-4 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[9px] font-bold text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                  <li className="flex origin-left scale-100 items-start gap-2 rounded-lg p-1 text-[10px] leading-relaxed text-slate-600 transition-all duration-200 ease-out hover:scale-105 hover:bg-emerald-50 hover:text-slate-800 hover:shadow-sm dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200">
                    <span className="mt-px flex size-4 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[9px] font-bold text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
                      7
                    </span>
                    <span>
                      Or fetch results via{" "}
                      <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[10px] text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        GET /api/get-results/{"{id}"}
                      </code>
                    </span>
                  </li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
