import { useState } from "react"
import {
  AlertCircle,
  Camera,
  CheckCircle,
  Loader2,
  Mic,
  Monitor,
  ShieldCheck,
} from "lucide-react"
import { getApiHeaders, getApiUrl } from "@/lib/api"

interface Props {
  interviewId: string
  candidateEmail: string
  candidateName: string
  role: string
  onConsentGiven: () => void
}

export function ConsentScreen({
  interviewId,
  candidateEmail,
  candidateName,
  role,
  onConsentGiven,
}: Props) {
  const [agreed, setAgreed] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [permissionStatus, setPermissionStatus] = useState<
    "idle" | "checking" | "granted" | "denied"
  >("idle")

  const consentIntro = `I, ${candidateName}, consent to participate in this AI-powered interview for the ${role} role. I understand and agree that:`
  const consentPoints = [
    "My webcam and microphone will be used during the interview for biometric analysis.",
    "My responses will be evaluated using AI-based scoring systems.",
    "Interview data may be collected, processed, and shared with the hiring organization.",
    "I am voluntarily participating and can exit the interview at any time.",
  ]
  const consentText = `${consentIntro}\n\n${consentPoints.map((point) => `- ${point}`).join("\n")}`

  const handleSubmit = async () => {
    if (!agreed) return

    setSubmitting(true)
    setError("")
    setPermissionStatus("checking")

    // Check camera and microphone permissions separately
    let cameraGranted = false
    let micGranted = false
    const blocked: string[] = []

    // Check camera
    try {
      const camStream = await navigator.mediaDevices.getUserMedia({
        video: true,
      })
      camStream.getTracks().forEach((track) => track.stop())
      cameraGranted = true
    } catch (err: any) {
      if (
        err?.name === "NotAllowedError" ||
        err?.name === "PermissionDeniedError"
      ) {
        blocked.push("Camera permission was denied")
      } else if (err?.name === "NotFoundError") {
        blocked.push("No camera device found")
      } else {
        blocked.push("Camera is unavailable")
      }
    }

    // Check microphone
    try {
      const micStream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      })
      micStream.getTracks().forEach((track) => track.stop())
      micGranted = true
    } catch (err: any) {
      if (
        err?.name === "NotAllowedError" ||
        err?.name === "PermissionDeniedError"
      ) {
        blocked.push("Microphone permission was denied")
      } else if (err?.name === "NotFoundError") {
        blocked.push("No microphone device found")
      } else {
        blocked.push("Microphone is unavailable")
      }
    }

    if (!cameraGranted || !micGranted) {
      setPermissionStatus("denied")
      setSubmitting(false)
      setError(
        `${blocked.join(". ")}. Both camera and microphone access are required to proceed with the interview. Please allow permissions in your browser settings and try again.`
      )
      return
    }

    setPermissionStatus("granted")

    try {
      const res = await fetch(getApiUrl("/api/consent"), {
        method: "POST",
        headers: getApiHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          interview_id: interviewId,
          candidate_email: candidateEmail,
          consent_given: true,
          consent_text: consentText,
        }),
      })

      if (res.ok) {
        onConsentGiven()
      } else {
        const data = await res.json()
        setError(data.detail || "Failed to record consent")
      }
    } catch {
      if (!interviewId) onConsentGiven()
      else setError("Cannot reach server")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#edf9f3] px-3 py-4 text-slate-800">
      <div className="absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-[#047857] via-[#059669] to-[#10b981]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.14),transparent_34%),linear-gradient(135deg,#f7fffb_0%,#ffffff_42%,#e6f8ef_100%)]" />

      <div className="relative w-full max-w-[740px]">
        <div className="rounded-[28px] border border-emerald-100 bg-white/95 p-4 shadow-[0_18px_45px_rgba(5,150,105,0.14)] backdrop-blur md:p-5">
          <div className="mb-3 flex justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-[18px] border border-emerald-200 bg-emerald-50 shadow-[0_6px_18px_rgba(5,150,105,0.08)]">
              <ShieldCheck className="size-5 text-emerald-600" />
            </div>
          </div>

          <h2 className="text-center text-xl font-bold text-slate-800 md:text-2xl">
            Interview Consent Required
          </h2>

          <p className="mx-auto mt-1.5 mb-4 max-w-xl text-center text-xs text-slate-500 md:text-sm">
            Please review and accept the terms before starting your interview.
          </p>

          <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/60 px-4 py-2.5 shadow-[0_4px_12px_rgba(5,150,105,0.04)]">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold tracking-[-0.01em] text-slate-800 md:text-base">
                {candidateName}
              </p>
              <p className="truncate text-[10px] text-slate-500 md:text-[11px]">
                {candidateEmail}
              </p>
            </div>

            <span className="shrink-0 rounded-full border border-emerald-200 bg-white px-4 py-1 text-[10px] font-semibold text-emerald-700 shadow-[0_2px_6px_rgba(5,150,105,0.06)] md:text-[11px]">
              {role}
            </span>
          </div>

          <div className="mb-4 grid grid-cols-3 gap-2">
            <InfoItem
              icon={<Camera className="size-4 text-emerald-500" />}
              text="Webcam"
            />
            <InfoItem
              icon={<Mic className="size-4 text-emerald-500" />}
              text="Microphone"
            />
            <InfoItem
              icon={<Monitor className="size-4 text-emerald-600" />}
              text="AI Analysis"
            />
          </div>

          <div className="mb-4 rounded-3xl border border-emerald-100 bg-emerald-50/30 px-4 py-4">
            <p className="text-[11px] leading-5.5 text-slate-600 md:text-xs md:leading-6">
              {consentIntro}
            </p>

            <ul className="mt-2.5 space-y-2 text-[11px] leading-5.5 text-slate-600 md:text-xs md:leading-6">
              {consentPoints.map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <span className="mt-[2px] text-slate-400">-</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <label className="mb-4 flex cursor-pointer items-start gap-3 rounded-3xl border border-emerald-100 bg-white px-4 py-3 shadow-[0_6px_18px_rgba(5,150,105,0.06)]">
            <button
              type="button"
              onClick={() => setAgreed((prev) => !prev)}
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-all ${
                agreed
                  ? "border-[#059669] bg-[#059669]"
                  : "border-slate-300 bg-white"
              }`}
            >
              {agreed && <CheckCircle className="size-3.5 text-white" />}
            </button>

            <span className="pr-1 text-[11px] leading-6 text-slate-600 md:text-xs md:leading-6">
              I have read and understood the above terms. I voluntarily consent
              to participate in this AI-powered interview and agree to the
              collection and processing of my data as described.
            </span>
          </label>

          <button
            onClick={handleSubmit}
            disabled={!agreed || submitting}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#059669] py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition-all hover:bg-[#047857] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                {permissionStatus === "checking"
                  ? "Checking Permissions..."
                  : "Recording Consent..."}
              </>
            ) : (
              <>
                <ShieldCheck className="size-4" />I Agree - Continue to
                Interview
              </>
            )}
          </button>

          {error && (
            <div
              className={`mt-3 flex items-start gap-2 rounded-2xl border p-3 text-xs font-medium ${
                permissionStatus === "denied"
                  ? "border-red-300 bg-red-50 text-red-700"
                  : "border-red-200 bg-red-50 text-red-600"
              }`}
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <div>
                <p>{error}</p>
                {permissionStatus === "denied" && (
                  <p className="mt-1.5 text-[10px] font-normal text-red-500">
                    Tip: Click the camera/lock icon in your browser's address
                    bar to update permissions, then try again.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <p className="mt-3 text-center text-[11px] text-slate-500">
          Your consent is recorded securely | CognitiveScreen AI v3.0
        </p>
      </div>
    </div>
  )
}

function InfoItem({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center justify-center gap-2 rounded-2xl border border-emerald-100 bg-white px-3 py-2.5 shadow-[0_4px_12px_rgba(5,150,105,0.05)]">
      {icon}
      <span className="text-xs font-semibold text-slate-600">{text}</span>
    </div>
  )
}
