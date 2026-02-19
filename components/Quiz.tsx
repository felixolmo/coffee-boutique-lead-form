"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { z } from "zod";
import Image from "next/image";

type Q = {
  id: string;
  label: string;
  type: "choice" | "text";
  options?: string[];
};

const QUESTIONS: Q[] = [
  {
    id: "need",
    label: "¿Qué necesitas?",
    type: "choice",
    options: [
      "Catering para un evento",
      "Coffee break / pausa de café",
      "Mesa de postres",
      "Brunch para grupo",
      "Almuerzo para grupo",
      "Certificación de Barista",
      "Aún no estoy seguro(a)",
    ],
  },
  {
    id: "eventType",
    label: "¿Qué tipo de evento u ocasión?",
    type: "choice",
    options: ["Corporativo", "Cumpleaños", "Boda", "Reunión familiar", "Evento escolar", "Otro"],
  },
  {
    id: "guests",
    label: "¿Cuántas personas?",
    type: "choice",
    options: ["10–20", "21–40", "41–70", "71–120", "120+"],
  },
  {
    id: "service",
    label: "¿Servicio preferido?",
    type: "choice",
    options: ["Entrega", "Recogido", "Servicio en el lugar", "No estoy seguro(a)"],
  },
  {
    id: "menu",
    label: "¿Qué es lo más importante del menú?",
    type: "choice",
    options: ["Brunch variado", "Almuerzo completo", "Solo pastelería", "Solo café y bebidas", "Mix café + pastelería"],
  },
  {
    id: "budget",
    label: "Presupuesto aproximado por persona",
    type: "choice",
    options: ["$10–$15", "$16–$25", "$26–$40", "$40+", "No sé aún"],
  },
  { id: "name", label: "Nombre", type: "text" },
  { id: "email", label: "Email", type: "text" },
  { id: "phone", label: "Teléfono", type: "text" },
];

const LeadSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(7),
  consent: z.boolean().refine((v) => v === true),
});

export default function Quiz() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ path: string; summary: string[] } | null>(null);
  const [lead, setLead] = useState({ name: "", email: "", phone: "", consent: false });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const submittingRef = useRef(false);

  const current = QUESTIONS[step];
  const progress = useMemo(() => Math.round((step / QUESTIONS.length) * 100), [step]);

  function onSelect(value: string) {
    setAnswers((a) => ({ ...a, [current.id]: value }));
  }

  function onText(value: string) {
    setAnswers((a) => ({ ...a, [current.id]: value }));
    if (current.id === "name") setLead((l) => ({ ...l, name: value }));
    if (current.id === "email") setLead((l) => ({ ...l, email: value }));
    if (current.id === "phone") setLead((l) => ({ ...l, phone: value }));
  }

  useEffect(() => {
    const h = document.documentElement.scrollHeight || document.body.scrollHeight;
    try {
      window.parent.postMessage({ type: "QUIZ_HEIGHT", height: h }, "*");
    } catch {}
  }, [step, result, done]);

  async function next() {
    if (!answers[current.id]) return;

    if (step < QUESTIONS.length - 1) {
      setStep((s) => s + 1);
    } else {
      setSubmitting(true);
      const res = await fetch("/api/quiz/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      setResult(data);
      setSubmitting(false);
    }
  }

  function back() {
    if (step > 0) setStep((s) => s - 1);
  }

  async function submitLead() {
    if (submittingRef.current || done) return;
    const parse = LeadSchema.safeParse(lead);
    if (!parse.success) return;

    submittingRef.current = true;
    setSubmitting(true);
    try {
      await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers, result, lead }),
      });
      setDone(true);
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="rounded-3xl shadow-xl ring-1 ring-black/5 overflow-hidden bg-white">
          <div className="px-6 py-6 border-b">
            <h1 className="text-2xl font-semibold text-[#111827]">Recomendación: {result.path}</h1>
            <p className="mt-2 text-sm text-neutral-600">Basado en tus respuestas.</p>
          </div>

          <div className="px-6 py-6 space-y-4">
            <ul className="space-y-2">
              {result.summary.map((s, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="mt-1 inline-block h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>

            {!done ? (
              <div className="mt-6 rounded-2xl border p-6 space-y-4">
                <h2 className="text-lg font-medium text-[#111827]">Solicita más información</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input className="rounded-xl border px-4 py-3" placeholder="Nombre" value={lead.name} onChange={(e) => setLead({ ...lead, name: e.target.value })} />
                  <input className="rounded-xl border px-4 py-3" placeholder="Email" value={lead.email} onChange={(e) => setLead({ ...lead, email: e.target.value })} />
                  <input className="rounded-xl border px-4 py-3 md:col-span-2" placeholder="Teléfono" value={lead.phone} onChange={(e) => setLead({ ...lead, phone: e.target.value })} />
                </div>

                <label className="flex items-center gap-3 text-sm">
                  <input type="checkbox" checked={lead.consent} onChange={(e) => setLead({ ...lead, consent: e.target.checked })} />
                  <span>Acepto ser contactado(a) por The Coffee Boutique.</span>
                </label>

                <button
                  disabled={submitting}
                  onClick={submitLead}
                  className={`w-full rounded-xl px-6 py-4 text-white ${submitting ? "bg-[#111827]/60 cursor-not-allowed" : "bg-[#111827]"}`}
                >
                  {submitting ? "Enviando..." : "Enviar solicitud"}
                </button>
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border p-8 text-center">
                <div className="mx-auto mb-4 h-14 w-14 rounded-full bg-emerald-100 grid place-items-center">
                  <span className="text-xl">✅</span>
                </div>
                <div className="text-lg font-medium text-[#111827]">¡Listo! Recibimos tu solicitud.</div>
                <div className="mt-1 text-sm text-neutral-600">Te contactaremos pronto.</div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-3xl shadow-xl ring-1 ring-black/5 overflow-hidden bg-white">
        <div className="relative p-6 border-b">
          <div className="flex items-center justify-between">
            <div className="text-sm font-medium text-[#111827]">Pregunta {step + 1} de {QUESTIONS.length}</div>
            <div className="h-14 w-14 ring-2 ring-[#111827] bg-white rounded-full overflow-hidden relative">
              <Image src="/coffee-boutique-logo.png" alt="The Coffee Boutique" fill className="object-contain p-2" priority />
            </div>
          </div>

          <div className="mt-4 flex items-center gap-3">
            {QUESTIONS.map((_, i) => (
              <div key={i} className={`h-8 w-8 rounded-full grid place-items-center text-xs font-semibold ${i <= step ? "bg-[#111827] text-white" : "bg-neutral-200 text-neutral-600"}`}>{i + 1}</div>
            ))}
          </div>

          <div className="absolute inset-x-0 -bottom-[1px] h-1 bg-[#111827]" style={{ width: `${progress}%` }} />
        </div>

        <div className="p-6 md:p-10">
          <h1 className="text-3xl md:text-4xl font-semibold text-center text-[#111827]">{current.label}</h1>

          {current.type === "choice" && (
            <div className="mt-8 grid gap-4">
              {current.options!.map((opt) => {
                const active = answers[current.id] === opt;
                return (
                  <button
                    key={opt}
                    onClick={() => onSelect(opt)}
                    className={`rounded-full px-6 py-4 border-2 text-lg transition ${active ? "border-[#111827] bg-[#111827]/10" : "border-neutral-300 hover:border-neutral-500"}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          )}

          {current.type === "text" && (
            <div className="mt-8">
              <input className="w-full rounded-xl border px-4 py-3 text-lg" placeholder="Escribe tu respuesta" value={answers[current.id] || ""} onChange={(e) => onText(e.target.value)} />
            </div>
          )}

          <div className="mt-10 flex items-center justify-between">
            <button onClick={back} className="rounded-xl border px-5 py-3">Atrás</button>
            <button onClick={next} disabled={!answers[current.id] || submitting} className="rounded-xl bg-[#111827] px-6 py-3 text-white">
              {step === QUESTIONS.length - 1 ? "Ver resultado" : "Continuar"}
            </button>
          </div>

          <div className="mt-8 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm text-[#111827]">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100">☕</span>
            <span>Te contactaremos con una recomendación basada en tus respuestas.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
