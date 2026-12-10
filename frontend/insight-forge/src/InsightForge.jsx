import React, { useState, useRef, useEffect } from "react";

const iconProps = (size, className) => ({
  width: size, height: size, viewBox: "0 0 24 24", fill: "none",
  stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", className,
});
const Plus = ({ size = 16, className }) => <svg {...iconProps(size, className)}><path d="M12 5v14M5 12h14" /></svg>;
const FileText = ({ size = 16, className }) => <svg {...iconProps(size, className)}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /><path d="M9 13h6M9 17h6" /></svg>;
const X = ({ size = 16, className }) => <svg {...iconProps(size, className)}><path d="M18 6 6 18M6 6l12 12" /></svg>;
const Send = ({ size = 16, className }) => <svg {...iconProps(size, className)}><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></svg>;
const User = ({ size = 16, className }) => <svg {...iconProps(size, className)}><path d="M20 21a8 8 0 0 0-16 0" /><circle cx="12" cy="7" r="4" /></svg>;
const ChevronDown = ({ size = 16, className }) => <svg {...iconProps(size, className)}><path d="m6 9 6 6 6-6" /></svg>;
const ChevronLeft = ({ size = 16, className }) => <svg {...iconProps(size, className)}><path d="m15 18-6-6 6-6" /></svg>;
const UploadCloud = ({ size = 16, className }) => <svg {...iconProps(size, className)}><path d="M4 14.9A5 5 0 0 1 6 5.3a6 6 0 0 1 11.6 1.7A4.5 4.5 0 0 1 18 16H7a3 3 0 0 1-3-1.1Z" /><path d="M12 12v7M9 16l3-3 3 3" /></svg>;
const MessageSquare = ({ size = 16, className }) => <svg {...iconProps(size, className)}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>;
const Sparkles = ({ size = 16, className }) => <svg {...iconProps(size, className)}><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6Z" /></svg>;
const AlertCircle = ({ size = 16, className }) => <svg {...iconProps(size, className)}><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>;
const Check = ({ size = 16, className }) => <svg {...iconProps(size, className)}><path d="M20 6 9 17l-5-5" /></svg>;
const BookOpen = ({ size = 16, className }) => <svg {...iconProps(size, className)}><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></svg>;
const Search = ({ size = 16, className }) => <svg {...iconProps(size, className)}><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>;

const c = {
  bg: "#0D1117", panel: "#151B23", panelAlt: "#1C242E", border: "#2A323C",
  borderSoft: "#212830", text: "#E6EDF3", textMuted: "#8B949E", textFaint: "#5B6472",
  accent: "#5B8DEF", accentSoft: "#182545", accentText: "#B9D1FF",
  userBubble: "#1C2638", errorBg: "#2A1A1A", errorBorder: "#5C2626", errorText: "#F87171",
};
const MAX_DOCUMENTS = 5;
const COLLECTION = "Docs";

function uid() { return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`; }

function renderInline(str) {
  return str.split(/(\*\*.+?\*\*)/g).map((s, j) =>
    s.startsWith("**") && s.endsWith("**")
      ? <strong key={j} style={{ fontWeight: 600, color: c.text }}>{s.slice(2, -2)}</strong>
      : s
  );
}

function RichText({ text }) {
  const lines = text.split("\n");
  const base = { margin: 0, textAlign: "left" };
  return (
    <div style={{ lineHeight: 1.7, textAlign: "left" }}>
      {lines.map((line, i) => {
        if (/^### /.test(line)) return <p key={i} style={{ ...base, fontWeight: 700, fontSize: 13, color: c.accentText, marginTop: 10 }}>{renderInline(line.slice(4))}</p>;
        if (/^## /.test(line)) return <p key={i} style={{ ...base, fontWeight: 700, fontSize: 14, color: c.accentText, marginTop: 12 }}>{renderInline(line.slice(3))}</p>;
        if (/^# /.test(line)) return <p key={i} style={{ ...base, fontWeight: 700, fontSize: 15, color: c.accentText, marginTop: 14 }}>{renderInline(line.slice(2))}</p>;

        const bullet = line.match(/^\s*[*\-•] (.*)/);
        if (bullet) return (
          <div key={i} style={{ display: "flex", gap: 8, marginTop: 4, paddingLeft: 4, textAlign: "left" }}>
            <span style={{ color: c.accent, flexShrink: 0 }}>•</span>
            <span style={{ flex: 1 }}>{renderInline(bullet[1])}</span>
          </div>
        );

        const num = line.match(/^\s*(\d+)\. (.*)/);
        if (num) return (
          <div key={i} style={{ display: "flex", gap: 8, marginTop: 4, paddingLeft: 4, textAlign: "left" }}>
            <span style={{ color: c.accent, flexShrink: 0, minWidth: 18 }}>{num[1]}.</span>
            <span style={{ flex: 1 }}>{renderInline(num[2])}</span>
          </div>
        );

        if (!line.trim()) return <div key={i} style={{ height: 8 }} />;
        return <p key={i} style={{ ...base, marginTop: 2 }}>{renderInline(line)}</p>;
      })}
    </div>
  );
}

function TypingDots() {
  return (
    <div style={{ display: "flex", gap: 5, alignItems: "center", padding: "4px 0" }}>
      {[0, 1, 2].map(i => (
        <span key={i} style={{
          width: 6, height: 6, borderRadius: "50%", backgroundColor: c.accent,
          animation: `_bounce 1.2s ease-in-out ${i * 0.2}s infinite`
        }} />
      ))}
      <style>{`@keyframes _bounce{0%,80%,100%{transform:translateY(0);opacity:.4}40%{transform:translateY(-6px);opacity:1}}`}</style>
    </div>
  );
}

function SectionLabel({ children }) {
  return <p style={{ color: c.textFaint, fontSize: 11, fontWeight: 500, padding: "20px 16px 8px", margin: 0 }}>{children}</p>;
}

function DocumentRow({ doc, onRemove }) {
  const [hover, setHover] = useState(false);
  return (
    <div onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{ display: "flex", alignItems: "center", gap: 8, margin: "0 12px 6px", padding: "8px 10px", borderRadius: 6, backgroundColor: c.panelAlt }}>
      <FileText size={15} style={{ color: c.accent, flexShrink: 0 }} />
      <span style={{ fontSize: 13, color: c.text, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={doc.name}>{doc.name}</span>
      <button onClick={() => onRemove(doc.id)} aria-label={`Remove ${doc.name}`}
        style={{ color: c.textMuted, background: "none", border: "none", cursor: "pointer", padding: 2, borderRadius: 4, flexShrink: 0, opacity: hover ? 1 : 0, transition: "opacity 150ms" }}>
        <X size={14} />
      </button>
    </div>
  );
}

function ChatRow({ chat, onSelect, onDelete }) {
  const [hover, setHover] = useState(false);
  return (
    <div onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      style={{
        display: "flex", alignItems: "center", gap: 6, margin: "0 12px 4px", padding: "6px 8px 6px 10px",
        borderRadius: 6, backgroundColor: chat.active ? c.panelAlt : hover ? `${c.panelAlt}88` : "transparent",
        transition: "background-color 150ms"
      }}>
      <button onClick={() => onSelect(chat.id)}
        style={{
          flex: 1, minWidth: 0, display: "flex", alignItems: "center", gap: 10, padding: "2px 0",
          background: "none", border: "none", cursor: "pointer", textAlign: "left"
        }}>
        <MessageSquare size={14} style={{ color: chat.active ? c.accent : c.textFaint, flexShrink: 0 }} />
        <span style={{ fontSize: 13, color: chat.active ? c.text : c.textMuted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{chat.title}</span>
      </button>
      <button onClick={(e) => { e.stopPropagation(); onDelete(chat.id); }} aria-label={`Delete chat ${chat.title}`} title="Delete chat"
        style={{
          color: c.textMuted, background: "none", border: "none", cursor: "pointer",
          padding: 3, borderRadius: 4, flexShrink: 0, display: "flex", alignItems: "center",
          opacity: hover || chat.active ? 0.85 : 0, transition: "opacity 150ms"
        }}>
        <X size={13} />
      </button>
    </div>
  );
}

function ContextPicker({ message, onSelect, onCancel }) {
  const [hovered, setHovered] = useState(null);
  const { contexts, selected, cancelled } = message;
  const resolved = selected != null || cancelled;

  return (
    <div style={{ display: "flex", marginBottom: 20 }}>
      <div style={{
        flexShrink: 0, marginRight: 12, marginTop: 2, width: 28, height: 28, borderRadius: "50%",
        backgroundColor: c.accentSoft, display: "flex", alignItems: "center", justifyContent: "center"
      }}>
        <Sparkles size={13} style={{ color: c.accent }} />
      </div>

      <div style={{ width: "100%", maxWidth: "72%", fontSize: 13, color: c.text }}>
        <p style={{ margin: "6px 0 4px", lineHeight: 1.6, textAlign: "left" }}>
          {cancelled
            ? "Context selection skipped."
            : selected != null
              ? <>Using context: <strong style={{ fontWeight: 600 }}>{contexts[selected].label}</strong></>
              : "Your documents cover this topic in more than one context. Which one do you mean?"}
        </p>

        {!cancelled && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
            {contexts.map((ctx, i) => {
              const isSel = selected === i;
              const isHover = hovered === i && !resolved;
              return (
                <button key={i} disabled={resolved} onClick={() => onSelect(message.id, i)}
                  onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)}
                  aria-label={`Select context ${ctx.label}`}
                  style={{
                    display: "flex", gap: 12, alignItems: "flex-start", textAlign: "left", width: "100%",
                    padding: "10px 12px", borderRadius: 10, fontFamily: "inherit",
                    backgroundColor: isSel ? c.accentSoft : isHover ? c.panelAlt : c.panel,
                    border: `1px solid ${isSel || isHover ? c.accent : c.border}`,
                    opacity: resolved && !isSel ? 0.45 : 1,
                    cursor: resolved ? "default" : "pointer", transition: "all 150ms", color: c.text
                  }}>
                  <span style={{
                    flexShrink: 0, width: 22, height: 22, borderRadius: "50%", fontSize: 11, fontWeight: 600,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    backgroundColor: isSel ? c.accent : c.panelAlt, color: isSel ? c.bg : c.textMuted
                  }}>
                    {isSel ? <Check size={12} /> : i + 1}
                  </span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: "block", fontWeight: 600, fontSize: 13, color: c.text }}>{ctx.label}</span>
                    {ctx.description && (
                      <span style={{ display: "block", marginTop: 2, lineHeight: 1.5, color: c.textMuted }}>{ctx.description}</span>
                    )}
                    {Array.isArray(ctx.sources) && ctx.sources.length > 0 && (
                      <span style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                        {ctx.sources.map(src => (
                          <span key={src} title={src} style={{
                            maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                            fontSize: 11, padding: "2px 8px", borderRadius: 999,
                            backgroundColor: c.panelAlt, color: c.textMuted, border: `1px solid ${c.borderSoft}`
                          }}>{src}</span>
                        ))}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {!resolved && (
          <button onClick={() => onCancel(message.id)}
            style={{
              marginTop: 10, padding: 0, background: "none", border: "none", cursor: "pointer",
              fontSize: 12, color: c.textFaint, fontFamily: "inherit", textDecoration: "underline"
            }}>
            Skip &amp; ask something else
          </button>
        )}
      </div>
    </div>
  );
}

function extractStudyNotes(text) {
  if (!text) return { cleanText: "", notes: "" };
  const match = text.match(/\[\[STUDY_NOTES\]\]([\s\S]*?)\[\[\/STUDY_NOTES\]\]/);
  if (!match) return { cleanText: text, notes: "" };
  const notes = match[1].trim();
  const cleanText = text.replace(match[0], "").trim();
  return { cleanText, notes };
}

function renderPdfInline(str) {
  return str.split(/(\*\*.+?\*\*|`.+?`)/g).map((part, j) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={j} style={{ fontWeight: 700, color: "#0F172A" }}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={j} style={{
          backgroundColor: "#F1F5F9", color: "#0F172A", padding: "1px 5px",
          borderRadius: 4, fontSize: "0.9em", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace"
        }}>
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

function PdfDocumentBody({ text }) {
  const lines = text.split("\n");
  let sawMainHeading = false;

  return (
    <div style={{ color: "#334155", fontSize: 14.5, lineHeight: 1.75, textAlign: "left" }}>
      {lines.map((rawLine, i) => {
        const line = rawLine.trimEnd();
        const trimmed = line.trim();

        if (!trimmed) return <div key={i} style={{ height: 10 }} />;
        if (/^---+$/.test(trimmed)) {
          return <hr key={i} style={{ border: "none", borderTop: "1px solid #E2E8F0", margin: "18px 0" }} />;
        }

        if (/^# /.test(trimmed) || (!sawMainHeading && /^## /.test(trimmed))) {
          sawMainHeading = true;
          const headingText = trimmed.replace(/^#{1,2}\s+/, "");
          return (
            <div key={i} style={{ marginBottom: 20, paddingBottom: 12, borderBottom: "2px solid #E2E8F0" }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: 1.2, textTransform: "uppercase", color: "#2563EB", marginBottom: 4 }}>
                Study Notes
              </div>
              <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#0F172A", lineHeight: 1.3 }}>
                {renderPdfInline(headingText)}
              </h1>
            </div>
          );
        }

        if (/^## /.test(trimmed)) {
          return (
            <h2 key={i} style={{
              margin: "24px 0 10px", paddingBottom: 5, fontSize: 17, fontWeight: 700,
              color: "#0F172A", borderBottom: "1px solid #E2E8F0", lineHeight: 1.35
            }}>
              {renderPdfInline(trimmed.slice(3))}
            </h2>
          );
        }

        if (/^### /.test(trimmed)) {
          return (
            <h3 key={i} style={{ margin: "18px 0 6px", fontSize: 15, fontWeight: 600, color: "#1E3A8A", lineHeight: 1.4 }}>
              {renderPdfInline(trimmed.slice(4))}
            </h3>
          );
        }

        if (/^#### /.test(trimmed)) {
          return (
            <h4 key={i} style={{ margin: "14px 0 4px", fontSize: 14, fontWeight: 600, color: "#334155", lineHeight: 1.4 }}>
              {renderPdfInline(trimmed.slice(5))}
            </h4>
          );
        }

        const bullet = trimmed.match(/^[*\-•]\s+(.*)/);
        if (bullet) {
          return (
            <div key={i} style={{ display: "flex", gap: 10, margin: "4px 0", paddingLeft: 10 }}>
              <span style={{ color: "#2563EB", fontWeight: 700, flexShrink: 0 }}>•</span>
              <span style={{ flex: 1 }}>{renderPdfInline(bullet[1])}</span>
            </div>
          );
        }

        const num = trimmed.match(/^(\d+)\.\s+(.*)/);
        if (num) {
          return (
            <div key={i} style={{ display: "flex", gap: 10, margin: "4px 0", paddingLeft: 10 }}>
              <span style={{ color: "#2563EB", fontWeight: 600, minWidth: 20, flexShrink: 0 }}>{num[1]}.</span>
              <span style={{ flex: 1 }}>{renderPdfInline(num[2])}</span>
            </div>
          );
        }

        return (
          <p key={i} style={{ margin: "0 0 10px", color: "#334155" }}>
            {renderPdfInline(trimmed)}
          </p>
        );
      })}
    </div>
  );
}

function NotesModal({ notes, onClose }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const topicMatch = notes.content.match(/^#{1,2}\s+(?:Topic:\s*)?(.+)$/m);
  const modalTitle = topicMatch ? topicMatch[1].trim() : (notes.title || "Topic Study Notes");

  return (
    <div onClick={onClose} role="dialog" aria-modal="true" aria-label={modalTitle}
      style={{
        position: "fixed", inset: 0, zIndex: 50, backgroundColor: "rgba(0, 0, 0, 0.78)",
        display: "flex", alignItems: "center", justifyContent: "center", padding: 20
      }}>
      <div onClick={e => e.stopPropagation()}
        style={{
          width: "100%", maxWidth: 840, height: "88vh", display: "flex", flexDirection: "column",
          borderRadius: 12, backgroundColor: "#1B2028", border: `1px solid ${c.border}`,
          boxShadow: "0 24px 64px rgba(0,0,0,0.65)", overflow: "hidden"
        }}>
        {/* PDF Viewer Toolbar */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "12px 18px", borderBottom: `1px solid ${c.border}`, backgroundColor: c.panelAlt, flexShrink: 0
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
            <span style={{
              width: 28, height: 28, borderRadius: 6, backgroundColor: c.accentSoft, color: c.accent,
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
            }}>
              <FileText size={15} />
            </span>
            <div style={{ minWidth: 0 }}>
              <h2 style={{
                margin: 0, fontSize: 14, fontWeight: 600, color: c.text,
                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap"
              }}>
                {modalTitle}
              </h2>
              <span style={{ fontSize: 11, color: c.textMuted }}>Study Notes Document View</span>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close notes modal"
            style={{
              background: c.panel, border: `1px solid ${c.border}`, color: c.textMuted, cursor: "pointer",
              padding: "6px 10px", borderRadius: 6, display: "inline-flex", alignItems: "center", gap: 6,
              fontSize: 12, fontFamily: "inherit"
            }}>
            <X size={14} />
            Close
          </button>
        </div>

        {/* PDF Paper Viewport */}
        <div style={{ flex: 1, overflowY: "auto", padding: "28px 24px", backgroundColor: "#1B2028" }}>
          <div style={{
            maxWidth: 700, margin: "0 auto", backgroundColor: "#FFFFFF", color: "#1E293B",
            padding: "44px 52px", borderRadius: 4, boxShadow: "0 8px 30px rgba(0,0,0,0.45)",
            minHeight: "100%"
          }}>
            <PdfDocumentBody text={notes.content} />
            <div style={{
              marginTop: 32, paddingTop: 12, borderTop: "1px solid #E2E8F0",
              display: "flex", justifyContent: "space-between", fontSize: 11, color: "#94A3B8"
            }}>
              <span>InsightForge • Study Mode</span>
              <span>Page 1</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ message, onSelectContext, onCancelContext, onOpenNotes }) {
  if (message.role === "clarify") {
    return <ContextPicker message={message} onSelect={onSelectContext} onCancel={onCancelContext} />;
  }
  const isUser = message.role === "user";
  const isError = message.role === "error";
  const isLoading = message.role === "loading";
  const bubbleBg = isUser ? c.userBubble : isError ? c.errorBg : "transparent";
  const border = isUser ? `1px solid ${c.border}` : isError ? `1px solid ${c.errorBorder}` : "none";
  const { cleanText, notes } = !isLoading && !isUser && !isError
    ? extractStudyNotes(message.text)
    : { cleanText: message.text, notes: "" };
  return (
    <div style={{ display: "flex", justifyContent: isUser ? "flex-end" : "flex-start", marginBottom: 20 }}>
      {!isUser && (
        <div style={{
          flexShrink: 0, marginRight: 12, marginTop: 2, width: 28, height: 28, borderRadius: "50%",
          backgroundColor: isError ? c.errorBg : c.accentSoft, display: "flex", alignItems: "center", justifyContent: "center"
        }}>
          {isError ? <AlertCircle size={14} style={{ color: c.errorText }} /> : <Sparkles size={13} style={{ color: c.accent }} />}
        </div>
      )}
      <div style={{ maxWidth: "72%", padding: "12px 16px", borderRadius: 12, backgroundColor: bubbleBg, border, fontSize: 13, color: isError ? c.errorText : c.text }}>
        {isLoading ? <TypingDots /> : isUser ? <p style={{ lineHeight: 1.6, margin: 0, whiteSpace: "pre-wrap" }}>{message.text}</p>
          : isError ? <p style={{ lineHeight: 1.6, margin: 0 }}>{message.text}</p>
            : <>
              <RichText text={cleanText || message.text} />
              {notes && (
                <button onClick={() => onOpenNotes({ title: "Topic Study Notes", content: notes })}
                  style={{
                    marginTop: 12, display: "inline-flex", alignItems: "center", gap: 6,
                    padding: "6px 12px", borderRadius: 6, border: `1px solid ${c.accent}55`,
                    backgroundColor: c.accentSoft, color: c.accentText, fontSize: 12,
                    fontWeight: 500, cursor: "pointer", fontFamily: "inherit"
                  }}>
                  <BookOpen size={13} />
                  View Topic Notes
                </button>
              )}
            </>}
      </div>
      {isUser && (
        <div style={{
          flexShrink: 0, marginLeft: 12, marginTop: 2, width: 28, height: 28, borderRadius: "50%",
          backgroundColor: c.panelAlt, display: "flex", alignItems: "center", justifyContent: "center"
        }}>
          <User size={13} style={{ color: c.textMuted }} />
        </div>
      )}
    </div>
  );
}

function EmptyState({ mode }) {
  const isStudy = mode === "study";
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, paddingTop: 80 }}>
      <div style={{ width: 56, height: 56, borderRadius: 16, backgroundColor: c.accentSoft, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {isStudy ? <BookOpen size={26} style={{ color: c.accent }} /> : <Sparkles size={26} style={{ color: c.accent }} />}
      </div>
      <p style={{ fontSize: 15, fontWeight: 600, color: c.text, margin: 0 }}>
        {isStudy ? "Study Mode — Learn from your documents" : "Research Mode — Ask anything about your documents"}
      </p>
      <p style={{ fontSize: 13, color: c.textMuted, margin: 0, textAlign: "center", maxWidth: 340, lineHeight: 1.6 }}>
        {isStudy
          ? "Ask about any topic in your uploaded docs to get a clear explanation and structured study notes you can open in a modal."
          : "Upload a PDF or document on the left, then ask a question. InsightForge reasons over your knowledge base and returns a grounded answer."}
      </p>
    </div>
  );
}

export default function InsightForge() {
  const [documents, setDocuments] = useState([]);
  const [chats, setChats] = useState(() => {
    try {
      const saved = localStorage.getItem("insightforge_chats_v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch { /* ignore storage errors */ }
    return [];
  });
  const [draft, setDraft] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [isQuerying, setIsQuerying] = useState(false);
  const [mode, setMode] = useState("research");
  const [activeNotes, setActiveNotes] = useState(null);

  const activeChat = chats.find(x => x.active) || null;
  const messages = activeChat ? activeChat.messages || [] : [];

  const fileInputRef = useRef(null);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);
  const atLimit = documents.length >= MAX_DOCUMENTS;

  useEffect(() => { fetchDocuments(); }, []);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages.length, activeChat?.id]);
  useEffect(() => {
    try {
      const serializable = chats.map(ch => ({
        ...ch,
        messages: (ch.messages || []).filter(m => m.role !== "loading"),
      }));
      localStorage.setItem("insightforge_chats_v1", JSON.stringify(serializable));
    } catch { /* ignore storage errors */ }
  }, [chats]);
  useEffect(() => {
    const ta = textareaRef.current; if (!ta) return;
    ta.style.height = "auto"; ta.style.height = `${Math.min(ta.scrollHeight, 128)}px`;
  }, [draft]);

  const fetchDocuments = async () => {
    try {
      const res = await fetch("/api/documents/");
      if (res.ok) { const d = await res.json(); setDocuments(d.map(x => ({ id: x.id, name: x.original_name }))); }
    } catch (e) { console.error(e); }
  };

  const handleUploadClick = () => { if (!atLimit && !uploading) fileInputRef.current?.click(); };

  const handleFilesSelected = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    if (documents.length + files.length > MAX_DOCUMENTS) alert(`Max ${MAX_DOCUMENTS} docs. Extra files skipped.`);
    const toUpload = files.slice(0, MAX_DOCUMENTS - documents.length);
    setUploading(true);
    for (const file of toUpload) {
      const fd = new FormData(); fd.append("file", file);
      try {
        const res = await fetch("/api/documents/", { method: "POST", body: fd });
        if (res.ok) { const doc = await res.json(); setDocuments(p => [...p, { id: doc.id, name: doc.original_name }]); }
        else { const err = await res.json(); alert(`Failed: ${err.error || "Unknown"}`); }
      } catch (e) { alert(`Error uploading ${file.name}`); }
    }
    setUploading(false); e.target.value = "";
  };

  const removeDocument = async (id) => {
    const res = await fetch(`/api/documents/${id}/`, { method: "DELETE" });
    if (res.ok || res.status === 204) setDocuments(p => p.filter(d => d.id !== id));
  };

  const updateChatMessages = (chatId, updater) =>
    setChats(p => p.map(ch => ch.id === chatId ? { ...ch, messages: updater(ch.messages || []) } : ch));

  const selectChat = (id) => setChats(p => p.map(x => ({ ...x, active: x.id === id })));
  const deleteChat = (id) => setChats(p => {
    const remaining = p.filter(x => x.id !== id);
    if (remaining.length > 0 && !remaining.some(x => x.active)) {
      remaining[0] = { ...remaining[0], active: true };
    }
    return remaining;
  });
  const startNewChat = () => {
    const id = uid();
    setChats(p => [{ id, title: "New chat", active: true, messages: [] }, ...p.map(x => ({ ...x, active: false }))]);
  };

  // A clarification card is waiting for the user's choice
  const pendingClarify = messages.some(m => m.role === "clarify" && m.selected == null && !m.cancelled);
  const busy = isQuerying || pendingClarify;

  const replaceLoading = (loadId, msg, chatId) =>
    updateChatMessages(chatId, p => [...p.filter(m => m.id !== loadId), { id: uid(), ...msg }]);

  // Single entry point to /api/search/. The backend answers with either
  //   { answer }                                                   -> normal reply
  //   { needs_clarification: true, thread_id, contexts: [...] }    -> ask the user to pick a context
  // and a follow-up call with { thread_id, selection } resumes the agent.
  const requestAnswer = async (body, loadId, chatId) => {
    try {
      const res = await fetch("/api/search/", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data[Object.keys(data)[0]] || `Server error (${res.status})`;
        replaceLoading(loadId, { role: "error", text: msg }, chatId);
      } else if (data.needs_clarification && Array.isArray(data.contexts) && data.contexts.length > 1) {
        replaceLoading(loadId, {
          role: "clarify", text: "", threadId: data.thread_id,
          contexts: data.contexts, selected: null, cancelled: false,
        }, chatId);
      } else {
        replaceLoading(loadId, { role: "assistant", text: data.answer || "(empty)" }, chatId);
      }
    } catch (e) {
      replaceLoading(loadId, { role: "error", text: `Network error: ${e.message}` }, chatId);
    } finally { setIsQuerying(false); }
  };

  const handleSelectContext = async (msgId, idx) => {
    const m = messages.find(x => x.id === msgId);
    if (!m || !activeChat || m.selected != null || m.cancelled || isQuerying) return;
    const chatId = activeChat.id;
    const loadId = uid();
    updateChatMessages(chatId, p => [
      ...p.map(x => x.id === msgId ? { ...x, selected: idx } : x),
      { id: uid(), role: "user", text: `Use context: ${m.contexts[idx].label}` },
      { id: loadId, role: "loading", text: "" },
    ]);
    setIsQuerying(true);
    await requestAnswer({ collection: COLLECTION, thread_id: m.threadId, selection: idx + 1 }, loadId, chatId);
  };

  const handleCancelContext = (msgId) => {
    if (!activeChat) return;
    updateChatMessages(activeChat.id, p => p.map(x => x.id === msgId ? { ...x, cancelled: true } : x));
  };

  const sendMessage = async () => {
    const text = draft.trim();
    if (!text || busy) return;
    const loadId = uid();
    const history = messages
      .filter(m => m.role === "user" || m.role === "assistant")
      .slice(-12)
      .map(m => ({
        role: m.role,
        content: m.role === "assistant" ? (extractStudyNotes(m.text).cleanText || m.text) : m.text,
      }));
    const chatId = activeChat ? activeChat.id : uid();
    const newMsgs = [{ id: uid(), role: "user", text }, { id: loadId, role: "loading", text: "" }];
    const title = text.length > 42 ? text.slice(0, 42) + "…" : text;

    setChats(p => {
      const a = p.find(x => x.id === chatId);
      if (a) {
        return p.map(x => x.id === chatId
          ? { ...x, title: x.title === "New chat" ? title : x.title, messages: [...(x.messages || []), ...newMsgs] }
          : x);
      }
      return [{ id: chatId, title, active: true, messages: newMsgs }, ...p.map(x => ({ ...x, active: false }))];
    });
    setDraft(""); setIsQuerying(true);
    await requestAnswer({ query: text, collection: COLLECTION, mode, history }, loadId, chatId);
  };

  const handleKeyDown = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } };

  return (
    <div style={{ position: "fixed", inset: 0, display: "flex", overflow: "hidden", backgroundColor: c.bg, fontFamily: "system-ui,-apple-system,sans-serif" }}>

      {/* ── Sidebar ── */}
      <aside style={{
        width: collapsed ? 68 : 272, flexShrink: 0, display: "flex", flexDirection: "column",
        borderRight: `1px solid ${c.border}`, backgroundColor: c.panel, transition: "width 200ms", position: "relative", overflow: "hidden"
      }}>

        <button onClick={() => setCollapsed(v => !v)} aria-label={collapsed ? "Expand" : "Collapse"}
          style={{
            position: "absolute", right: -12, top: 24, width: 24, height: 24, borderRadius: "50%",
            backgroundColor: c.panelAlt, border: `1px solid ${c.border}`, color: c.textMuted,
            display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", zIndex: 10
          }}>
          <ChevronLeft size={13} style={{ transform: collapsed ? "rotate(180deg)" : "none", transition: "transform 150ms" }} />
        </button>

        <div style={{ padding: collapsed ? "16px 8px 0" : "16px 12px 0" }}>
          <button id="btn-new-chat" onClick={startNewChat} aria-label="New chat"
            style={{
              width: "100%", display: "flex", alignItems: "center", justifyContent: collapsed ? "center" : "flex-start",
              gap: 8, padding: collapsed ? "10px" : "10px 12px", borderRadius: 6,
              backgroundColor: c.accentSoft, color: c.accentText, border: `1px solid ${c.accent}33`,
              fontSize: 13, fontWeight: 500, cursor: "pointer"
            }}>
            <Plus size={16} />{!collapsed && "New chat"}
          </button>
        </div>

        {collapsed ? (
          <button onClick={() => setCollapsed(false)} style={{
            position: "relative", margin: "20px 8px 0", padding: "10px 0",
            display: "flex", alignItems: "center", justifyContent: "center", color: c.textMuted, background: "none", border: "none", cursor: "pointer", borderRadius: 6
          }}>
            <FileText size={17} />
            <span style={{ position: "absolute", top: 4, right: 6, fontSize: 10, backgroundColor: c.accentSoft, color: c.accentText, borderRadius: 999, padding: "1px 4px" }}>{documents.length}</span>
          </button>
        ) : (<>
          <SectionLabel>Documents</SectionLabel>
          <div style={{ flexShrink: 0 }}>
            {documents.map(doc => <DocumentRow key={doc.id} doc={doc} onRemove={removeDocument} />)}
            <input ref={fileInputRef} type="file" multiple accept=".pdf,.docx,.txt,.md" style={{ display: "none" }} onChange={handleFilesSelected} />
            <button id="btn-upload-document" onClick={handleUploadClick} disabled={atLimit || uploading}
              style={{
                width: "calc(100% - 24px)", display: "flex", alignItems: "center", gap: 10, margin: "0 12px 4px",
                padding: "8px 10px", borderRadius: 6, border: `1px dashed ${atLimit || uploading ? c.borderSoft : c.border}`,
                backgroundColor: "transparent", color: atLimit || uploading ? c.textFaint : c.textMuted,
                fontSize: 13, cursor: atLimit || uploading ? "not-allowed" : "pointer"
              }}>
              <UploadCloud size={15} style={{ flexShrink: 0 }} />
              {uploading ? "Uploading…" : atLimit ? "Upload limit reached" : "Upload document"}
            </button>
            <p style={{ fontSize: 11, color: c.textFaint, padding: "2px 16px 4px", margin: 0 }}>{documents.length} of {MAX_DOCUMENTS} uploaded</p>
          </div>
        </>)}

        {collapsed ? (
          <button onClick={() => setCollapsed(false)} style={{
            margin: "20px 8px 0", padding: "10px 0",
            display: "flex", alignItems: "center", justifyContent: "center", color: c.textMuted, background: "none", border: "none", cursor: "pointer", borderRadius: 6
          }}>
            <MessageSquare size={17} />
          </button>
        ) : (<>
          {chats.length > 0 && <SectionLabel>Previous chats</SectionLabel>}
          <div style={{ flex: 1, overflowY: "auto", paddingBottom: 12 }}>
            {chats.map(chat => <ChatRow key={chat.id} chat={chat} onSelect={selectChat} onDelete={deleteChat} />)}
          </div>
        </>)}
      </aside>

      {/* ── Main column ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>

        <header style={{
          position: "relative", display: "flex", alignItems: "center", justifyContent: "center",
          height: 56, flexShrink: 0, borderBottom: `1px solid ${c.border}`, backgroundColor: c.bg, padding: "0 24px"
        }}>
          <div role="group" aria-label="Chatbot mode" style={{
            position: "absolute", left: 24, display: "inline-flex", padding: 3, borderRadius: 8,
            backgroundColor: c.panel, border: `1px solid ${c.border}`, gap: 2
          }}>
            {[
              { id: "research", label: "Research", Icon: Search },
              { id: "study", label: "Study", Icon: BookOpen },
            ].map(({ id, label, Icon }) => {
              const active = mode === id;
              return (
                <button key={id} id={`btn-mode-${id}`} onClick={() => setMode(id)} aria-pressed={active}
                  style={{
                    display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 10px",
                    borderRadius: 6, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 500,
                    fontFamily: "inherit", transition: "all 150ms",
                    backgroundColor: active ? c.accentSoft : "transparent",
                    color: active ? c.accentText : c.textMuted,
                  }}>
                  <Icon size={13} />
                  {label}
                </button>
              );
            })}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 24, height: 24, borderRadius: 6, backgroundColor: c.accentSoft, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Sparkles size={13} style={{ color: c.accent }} />
            </div>
            <h1 style={{ fontSize: 15, fontWeight: 600, color: c.text, margin: 0, letterSpacing: -0.3 }}>InsightForge</h1>
          </div>
          <button id="btn-user-menu" style={{
            position: "absolute", right: 24, display: "flex", alignItems: "center",
            gap: 8, padding: "4px 8px 4px 4px", borderRadius: 999, backgroundColor: c.panel, border: "none", cursor: "pointer"
          }}>
            <span style={{ width: 28, height: 28, borderRadius: "50%", backgroundColor: c.accentSoft, color: c.accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <User size={14} />
            </span>
            <span style={{ fontSize: 13, color: c.text }}>Usman</span>
            <ChevronDown size={14} style={{ color: c.textMuted }} />
          </button>
        </header>

        <div style={{ flex: 1, overflowY: "auto", padding: 24 }}>
          <div style={{ maxWidth: 672, margin: "0 auto" }}>
            {messages.length === 0 ? <EmptyState mode={mode} /> : messages.map(m => <MessageBubble key={m.id} message={m} onSelectContext={handleSelectContext} onCancelContext={handleCancelContext} onOpenNotes={setActiveNotes} />)}
            <div ref={bottomRef} />
          </div>
        </div>

        <div style={{ flexShrink: 0, padding: "8px 24px 24px", backgroundColor: c.bg }}>
          <div style={{
            maxWidth: 672, margin: "0 auto", borderRadius: 12,
            border: `1px solid ${isQuerying ? c.accent : c.border}`, backgroundColor: c.panel, transition: "border-color 200ms"
          }}>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 8, padding: "8px 12px" }}>
              <textarea id="chat-input" ref={textareaRef} value={draft} rows={1} disabled={busy}
                onChange={e => setDraft(e.target.value)} onKeyDown={handleKeyDown}
                placeholder={isQuerying ? "Thinking…" : pendingClarify ? "Choose a context above to continue…" : mode === "study" ? "Ask for a topic explanation & study notes…" : "Ask anything about your documents…"}
                style={{
                  flex: 1, background: "transparent", border: "none", outline: "none", resize: "none",
                  fontSize: 13, color: c.text, padding: "6px 0", maxHeight: 128, fontFamily: "inherit"
                }} />
              <button id="btn-send" onClick={sendMessage} disabled={!draft.trim() || busy} aria-label="Send"
                style={{
                  flexShrink: 0, width: 32, height: 32, borderRadius: 8, border: "none",
                  backgroundColor: draft.trim() && !busy ? c.accent : c.panelAlt,
                  color: draft.trim() && !busy ? c.bg : c.textFaint,
                  cursor: draft.trim() && !busy ? "pointer" : "default",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transform: draft.trim() && !busy ? "scale(1.05)" : "scale(1)", transition: "all 150ms"
                }}>
                <Send size={15} />
              </button>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "0 12px 8px", fontSize: 11, color: c.textFaint }}>
              <span>{isQuerying ? "Searching knowledge base…" : pendingClarify ? "Waiting for you to pick a context…" : documents.length === 0 ? "No documents uploaded yet" : `${documents.length} doc${documents.length > 1 ? "s" : ""} loaded \u00b7 ${COLLECTION} \u00b7 ${mode === "study" ? "Study Mode" : "Research Mode"}`}</span>
              <span>Enter to send &middot; Shift+Enter new line</span>
            </div>
          </div>
        </div>
      </div>
      {activeNotes && <NotesModal notes={activeNotes} onClose={() => setActiveNotes(null)} />}
    </div>
  );
}