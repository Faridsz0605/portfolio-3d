import { useRef, useState } from "react";
import { useLocation } from "react-router";

import Scene from "../components/Scene";
import { useLocale } from "../i18n/useLocale";
import { contactParts } from "../lib/contactParts";
import { draw } from "../lib/scenes/packet";
import { flatServices } from "../lib/services";
import { useHydrated } from "../lib/useHydrated";

const Contact = () => {
  const { t, services } = useLocale();
  const TOPICS = ["general", "role", "collaboration", ...new Set(flatServices(services).map((s) => s.topic))];
  const { search } = useLocation();
  const c = t.contact;
  const formRef = useRef(null);
  const hydrated = useHydrated();
  const requested = hydrated ? new URLSearchParams(search).get("topic") : null;

  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [picked, setTopic] = useState(null); // null: follow the ?topic= of the link
  const topic = picked ?? (TOPICS.includes(requested) ? requested : "");

  // It leaves only once EmailJS has taken the message; a new draft brings another.
  const gone = status === "success" && !form.name && !form.email && !form.message;
  const parts = {
    filled: gone ? [true, true, true] : contactParts(form),
    labels: [c.form.name, c.form.email, c.form.message],
    gone,
  };

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    try {
      // Loaded on first use so it stays out of the initial bundle.
      const { default: emailjs } = await import("@emailjs/browser");
      await emailjs.sendForm(
        import.meta.env.VITE_APP_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_APP_EMAILJS_TEMPLATE_ID,
        formRef.current,
        import.meta.env.VITE_APP_EMAILJS_PUBLIC_KEY,
      );
      setForm({ name: "", email: "", message: "" });
      setTopic(null);
      setStatus("success");
    } catch (error) {
      console.error("EmailJS error:", error);
      setStatus("error");
    }
  };

  return (
    <section id="contact" className="section rule">
      <div className="page grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="h-section">{c.title}</h2>
            <p className="lede mt-6">{c.intro}</p>
            <ul className="mt-8 grid gap-3 text-sm">
              {t.social.map((s) => (
                <li key={s.name}>
                  <a href={s.link} className="link" {...(s.link.startsWith("http") && { target: "_blank", rel: "me noopener noreferrer" })}>
                    {s.name === "Email" ? s.link.replace("mailto:", "") : s.name}
                  </a>
                </li>
              ))}
              <li>
                <a href={t.cv.href} download className="link">{t.cv.label}</a>
              </li>
            </ul>
            <Scene draw={draw} params={parts} label={c.caption} viewBox="0 0 560 330" className="mt-4 max-w-[27.5rem] lg:max-w-none" />
            <p className="caption">{c.caption}</p>
          </div>

          <form ref={formRef} onSubmit={onSubmit} className="field panel grid content-start gap-5 p-5 md:p-8">
            <div>
              <label htmlFor="name">{c.form.name}</label>
              <input id="name" name="name" type="text" value={form.name} onChange={onChange} placeholder={c.form.namePh} autoComplete="name" required />
            </div>
            <div>
              <label htmlFor="email">{c.form.email}</label>
              <input id="email" name="email" type="email" value={form.email} onChange={onChange} placeholder={c.form.emailPh} autoComplete="email" inputMode="email" required />
            </div>
            <div>
              <label htmlFor="topic">{c.form.topic}</label>
              <select id="topic" name="topic" value={topic} onChange={(e) => setTopic(e.target.value)}>
                <option value="">—</option>
                {TOPICS.map((k) => (
                  <option key={k} value={k}>{c.topics[k]}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="message">{c.form.message}</label>
              <textarea id="message" name="message" value={form.message} onChange={onChange} placeholder={c.form.messagePh} rows="6" required />
            </div>

            <button type="submit" className="btn-primary w-full disabled:opacity-60" disabled={status === "sending"}>
              {status === "sending" ? c.form.sending : c.form.send}
            </button>

            <div role="status" aria-live="polite" className="min-h-6 text-sm">
              {status === "success" && <p className="font-medium text-ink">{c.form.success}</p>}
              {status === "error" && <p role="alert" className="font-medium text-ink">{c.form.error}</p>}
            </div>
          </form>
      </div>
    </section>
  );
};

export default Contact;
