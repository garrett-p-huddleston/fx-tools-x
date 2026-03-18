import { useState, useEffect, useRef } from "react";
import {
  COMPANIES, STATUSES, STATUS_CONFIG, PRIORITY_CONFIG,
  TYPE_CONFIG, SEED_CONTACTS,
} from "./data/crm-data";

// ─── Persistence ──────────────────────────────────────────────────────────────

const STORAGE_KEY = "fx-crm-contacts-v1";

function loadContacts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return SEED_CONTACTS.map((c) => ({ ...c }));
}

function saveContacts(contacts) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts)); } catch (_) {}
}

function genId() {
  return "c" + Date.now() + Math.floor(Math.random() * 9999);
}

// ─── Shared style tokens ──────────────────────────────────────────────────────

const mono = "'Courier New', monospace";
const serif = "'Georgia', 'Times New Roman', serif";

const inputStyle = {
  width: "100%", background: "#1A1A1A", border: "1px solid #2A2A2A",
  color: "#E8E0D0", padding: "8px 10px", fontSize: 12,
  fontFamily: serif, outline: "none", boxSizing: "border-box",
};

const labelStyle = {
  display: "block", fontSize: 9, color: "#555",
  fontFamily: mono, letterSpacing: "0.15em",
  marginBottom: 6, textTransform: "uppercase",
};

const btnBase = {
  fontFamily: mono, fontSize: 10, letterSpacing: "0.1em",
  textTransform: "uppercase", cursor: "pointer",
  border: "1px solid #2A2A2A", padding: "6px 14px",
  background: "transparent", color: "#888",
  transition: "all 0.15s",
};

// ─── Empty form ───────────────────────────────────────────────────────────────

const EMPTY_FORM = {
  name: "", title: "", company: COMPANIES[0], city: "",
  type: "Practitioner", priority: "Medium",
  contactUrl: "", contactType: "linkedin",
  hook: "", status: "Not Contacted",
  lastAction: "", notes: "",
};

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({ label, value, color }) {
  return (
    <div style={{ background: "#1A1A1A", border: "1px solid #2A2A2A", padding: "10px 16px", borderRadius: 3, minWidth: 90 }}>
      <div style={{ fontSize: 20, color: color || "#E8E0D0", marginBottom: 2 }}>{value}</div>
      <div style={{ fontSize: 9, color: "#555", fontFamily: mono, letterSpacing: "0.1em", textTransform: "uppercase" }}>{label}</div>
    </div>
  );
}

// ─── Filter Bar ───────────────────────────────────────────────────────────────

function FilterBar({ filters, onChange }) {
  const set = (k, v) => onChange({ ...filters, [k]: v });
  const hasAny = Object.values(filters).some(Boolean);

  const selectStyle = {
    ...inputStyle, fontSize: 11, padding: "6px 10px",
    cursor: "pointer", width: "auto",
  };

  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 20 }}>
      <input
        value={filters.search}
        onChange={(e) => set("search", e.target.value)}
        placeholder="Search name, title, company..."
        style={{ ...inputStyle, fontSize: 11, padding: "6px 10px", width: 220 }}
      />
      <select style={selectStyle} value={filters.company} onChange={(e) => set("company", e.target.value)}>
        <option value="">All Companies</option>
        {COMPANIES.filter((c) => c !== "Other").map((c) => <option key={c}>{c}</option>)}
      </select>
      <select style={selectStyle} value={filters.type} onChange={(e) => set("type", e.target.value)}>
        <option value="">All Types</option>
        <option>Practitioner</option><option>Recruiter</option><option>Alumni</option>
      </select>
      <select style={selectStyle} value={filters.priority} onChange={(e) => set("priority", e.target.value)}>
        <option value="">All Priorities</option>
        <option>High</option><option>Medium</option><option>Low</option>
      </select>
      <select style={selectStyle} value={filters.status} onChange={(e) => set("status", e.target.value)}>
        <option value="">All Statuses</option>
        {STATUSES.map((s) => <option key={s}>{s}</option>)}
      </select>
      {hasAny && (
        <button
          onClick={() => onChange({ search: "", company: "", type: "", priority: "", status: "" })}
          style={{ ...btnBase, fontSize: 9, padding: "5px 10px", color: "#C9A84C", borderColor: "#3A3000" }}
        >
          CLEAR
        </button>
      )}
    </div>
  );
}

// ─── Lead Row (Table) ─────────────────────────────────────────────────────────

function LeadRow({ contact, onSelect, isSelected, onStatusChange }) {
  const sc = STATUS_CONFIG[contact.status] || STATUS_CONFIG["Not Contacted"];
  const pc = PRIORITY_CONFIG[contact.priority] || PRIORITY_CONFIG.Medium;
  const tc = TYPE_CONFIG[contact.type] || TYPE_CONFIG.Practitioner;
  const isAlumni = contact.type === "Alumni";

  return (
    <div
      onClick={() => onSelect(contact.id)}
      style={{
        display: "flex", alignItems: "center", gap: 12,
        padding: "12px 16px", borderBottom: "1px solid #1E1E1E",
        cursor: "pointer", background: isSelected ? "#1A1A15" : "transparent",
        borderLeft: isSelected ? "2px solid #C9A84C" : "2px solid transparent",
        transition: "background 0.15s",
      }}
    >
      {/* Name + title */}
      <div style={{ flex: "0 0 200px", minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          <span style={{ fontSize: 13, color: "#E8E0D0", fontFamily: serif }}>{contact.name}</span>
          {isAlumni && (
            <span style={{ fontSize: 8, fontFamily: mono, color: "#E87722", background: "rgba(232,119,34,0.12)", border: "1px solid rgba(232,119,34,0.35)", padding: "1px 5px", letterSpacing: "0.1em" }}>🐯 AUBURN</span>
          )}
        </div>
        <div style={{ fontSize: 10, color: "#666", fontFamily: mono, marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{contact.title}</div>
      </div>

      {/* Company · City */}
      <div style={{ flex: "0 0 160px", minWidth: 0 }}>
        <div style={{ fontSize: 11, color: "#C9A84C", fontFamily: mono }}>{contact.company}</div>
        <div style={{ fontSize: 10, color: "#555", fontFamily: mono }}>{contact.city}</div>
      </div>

      {/* Type badge */}
      <div style={{ flex: "0 0 90px" }}>
        <span style={{ fontSize: 9, fontFamily: mono, color: tc.color, letterSpacing: "0.08em" }}>
          {tc.symbol} {contact.type.toUpperCase()}
        </span>
      </div>

      {/* Priority */}
      <div style={{ flex: "0 0 70px" }}>
        <span style={{ fontSize: 9, fontFamily: mono, color: pc.color, background: pc.bg, padding: "2px 6px", letterSpacing: "0.08em" }}>
          {contact.priority.toUpperCase()}
        </span>
      </div>

      {/* Status */}
      <div style={{ flex: "0 0 140px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 5, background: sc.bg, padding: "3px 8px", borderRadius: 2, display: "inline-flex" }}>
          <div style={{ width: 5, height: 5, borderRadius: "50%", background: sc.dot, flexShrink: 0 }} />
          <span style={{ fontSize: 8, color: sc.color, fontFamily: mono, letterSpacing: "0.06em", whiteSpace: "nowrap" }}>
            {contact.status.toUpperCase()}
          </span>
        </div>
      </div>

      {/* Last action */}
      <div style={{ flex: "0 0 90px" }}>
        <span style={{ fontSize: 9, color: "#555", fontFamily: mono }}>{contact.lastAction || "—"}</span>
      </div>

      {/* Quick status change */}
      <div style={{ marginLeft: "auto", flexShrink: 0 }}>
        <select
          value={contact.status}
          onChange={(e) => { e.stopPropagation(); onStatusChange(contact.id, e.target.value); }}
          onClick={(e) => e.stopPropagation()}
          style={{ background: "#1A1A1A", border: "1px solid #2A2A2A", color: "#888", fontFamily: mono, fontSize: 9, padding: "4px 6px", cursor: "pointer", colorScheme: "dark" }}
        >
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
    </div>
  );
}

// ─── Detail Panel ─────────────────────────────────────────────────────────────

function DetailPanel({ contact, onEdit, onDelete, onStatusChange }) {
  const sc = STATUS_CONFIG[contact.status] || STATUS_CONFIG["Not Contacted"];
  const isEmail = contact.contactType === "email";

  return (
    <div style={{ width: 320, flexShrink: 0, border: "1px solid #2A2A2A", background: "#151515", padding: 20, position: "sticky", top: 80, alignSelf: "flex-start", maxHeight: "calc(100vh - 100px)", overflowY: "auto" }}>
      {/* Name block */}
      <div style={{ marginBottom: 16, paddingBottom: 16, borderBottom: "1px solid #222" }}>
        <div style={{ fontSize: 15, color: "#E8E0D0", fontFamily: serif, marginBottom: 3 }}>{contact.name}</div>
        <div style={{ fontSize: 11, color: "#888", fontFamily: serif, marginBottom: 6 }}>{contact.title}</div>
        <div style={{ fontSize: 10, color: "#C9A84C", fontFamily: mono }}>{contact.company} · {contact.city}</div>
        {contact.type === "Alumni" && (
          <div style={{ marginTop: 6 }}>
            <span style={{ fontSize: 8, fontFamily: mono, color: "#E87722", background: "rgba(232,119,34,0.12)", border: "1px solid rgba(232,119,34,0.35)", padding: "2px 6px", letterSpacing: "0.1em" }}>🐯 AUBURN ALUM</span>
          </div>
        )}
      </div>

      {/* Contact link */}
      {contact.contactUrl && (
        <div style={{ marginBottom: 14 }}>
          <div style={labelStyle}>{isEmail ? "EMAIL" : "LINKEDIN"}</div>
          <a
            href={isEmail ? `mailto:${contact.contactUrl}` : contact.contactUrl}
            target="_blank" rel="noopener noreferrer"
            style={{ fontSize: 10, color: "#C9A84C", fontFamily: mono, wordBreak: "break-all", textDecoration: "none", borderBottom: "1px solid #3A3000" }}
          >
            {isEmail ? `✉ ${contact.contactUrl}` : "⟐ Open LinkedIn →"}
          </a>
        </div>
      )}

      {/* Outreach hook */}
      {contact.hook && (
        <div style={{ marginBottom: 14 }}>
          <div style={labelStyle}>OUTREACH HOOK</div>
          <div style={{ fontSize: 11, color: "#888", fontFamily: serif, lineHeight: 1.65, background: "#1A1A1A", padding: "10px 12px", borderLeft: "2px solid #3A3000" }}>
            {contact.hook}
          </div>
        </div>
      )}

      {/* Status selector */}
      <div style={{ marginBottom: 14 }}>
        <div style={labelStyle}>STATUS</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {STATUSES.map((s) => {
            const cfg = STATUS_CONFIG[s];
            const active = contact.status === s;
            return (
              <button key={s} onClick={() => onStatusChange(contact.id, s)} style={{ background: active ? cfg.bg : "transparent", border: `1px solid ${active ? cfg.dot : "#2A2A2A"}`, color: active ? cfg.color : "#444", padding: "5px 10px", fontSize: 10, fontFamily: mono, cursor: "pointer", textAlign: "left", letterSpacing: "0.05em", display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 5, height: 5, borderRadius: "50%", background: active ? cfg.dot : "#333", flexShrink: 0 }} />
                {s}
              </button>
            );
          })}
        </div>
      </div>

      {/* Last action */}
      <div style={{ marginBottom: 14 }}>
        <div style={labelStyle}>LAST ACTION DATE</div>
        <div style={{ fontSize: 11, color: "#888", fontFamily: mono }}>{contact.lastAction || "—"}</div>
      </div>

      {/* Notes */}
      {contact.notes && (
        <div style={{ marginBottom: 16 }}>
          <div style={labelStyle}>NOTES</div>
          <div style={{ fontSize: 11, color: "#888", lineHeight: 1.7, background: "#1A1A1A", padding: "10px 12px", borderLeft: "2px solid #2A2A2A", whiteSpace: "pre-wrap", wordBreak: "break-word", fontFamily: serif }}>
            {contact.notes}
          </div>
        </div>
      )}

      {/* Actions */}
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={() => onEdit(contact)} style={{ flex: 1, background: "#2A2A2A", border: "1px solid #3A3A3A", color: "#E8E0D0", padding: 7, fontSize: 10, fontFamily: mono, cursor: "pointer", letterSpacing: "0.1em" }}>EDIT</button>
        <button onClick={() => onDelete(contact.id)} style={{ flex: 1, background: "#2A0A0A", border: "1px solid #4A1A1A", color: "#E07070", padding: 7, fontSize: 10, fontFamily: mono, cursor: "pointer", letterSpacing: "0.1em" }}>DELETE</button>
      </div>
    </div>
  );
}

// ─── Add / Edit Modal ─────────────────────────────────────────────────────────

function ContactModal({ contact, onSave, onClose }) {
  const [form, setForm] = useState(contact ? { ...contact } : { ...EMPTY_FORM });
  const overlayRef = useRef();
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleOverlay = (e) => { if (e.target === overlayRef.current) onClose(); };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSave({ ...form, id: form.id || genId() });
  };

  return (
    <div
      ref={overlayRef}
      onClick={handleOverlay}
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 16 }}
    >
      <div style={{ background: "#111", border: "1px solid #2A2A2A", borderTop: "2px solid #C9A84C", width: "100%", maxWidth: 700, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.6)" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: "1px solid #1E1E1E" }}>
          <span style={{ fontSize: 10, letterSpacing: "0.2em", color: "#C9A84C", fontFamily: mono, textTransform: "uppercase" }}>
            {contact ? "Edit Contact" : "Add Lead"}
          </span>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#555", fontSize: 16, cursor: "pointer" }}>✕</button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ padding: 20 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
            {[
              { k: "name",  l: "Full Name *",  p: "Jan de Vries" },
              { k: "title", l: "Title",        p: "Treasury Dealer" },
              { k: "city",  l: "City",         p: "Amsterdam" },
            ].map(({ k, l, p }) => (
              <div key={k}>
                <label style={labelStyle}>{l}</label>
                <input value={form[k]} onChange={(e) => set(k, e.target.value)} placeholder={p} style={inputStyle} required={k === "name"} />
              </div>
            ))}

            {/* Company */}
            <div>
              <label style={labelStyle}>Company</label>
              <select value={form.company} onChange={(e) => set("company", e.target.value)} style={{ ...inputStyle, cursor: "pointer", colorScheme: "dark" }}>
                {COMPANIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>

            {/* Type */}
            <div>
              <label style={labelStyle}>Type</label>
              <div style={{ display: "flex", gap: 6 }}>
                {["Practitioner", "Recruiter", "Alumni"].map((t) => {
                  const tc = TYPE_CONFIG[t];
                  const active = form.type === t;
                  return (
                    <button key={t} type="button" onClick={() => set("type", t)} style={{ flex: 1, padding: "7px 4px", background: active ? "#1E1E1E" : "#1A1A1A", border: `1px solid ${active ? tc.color : "#2A2A2A"}`, color: active ? tc.color : "#555", fontSize: 9, fontFamily: mono, cursor: "pointer", letterSpacing: "0.05em" }}>
                      {tc.symbol} {t}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Priority */}
            <div>
              <label style={labelStyle}>Priority</label>
              <div style={{ display: "flex", gap: 6 }}>
                {["High", "Medium", "Low"].map((p) => {
                  const pc = PRIORITY_CONFIG[p];
                  const active = form.priority === p;
                  return (
                    <button key={p} type="button" onClick={() => set("priority", p)} style={{ flex: 1, padding: 7, background: active ? pc.bg : "#1A1A1A", border: `1px solid ${active ? pc.color : "#2A2A2A"}`, color: active ? pc.color : "#555", fontSize: 9, fontFamily: mono, cursor: "pointer", letterSpacing: "0.05em" }}>
                      {p}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Contact type */}
            <div>
              <label style={labelStyle}>Contact Via</label>
              <div style={{ display: "flex", gap: 6 }}>
                {[["linkedin", "LinkedIn"], ["email", "Email"]].map(([val, lbl]) => (
                  <button key={val} type="button" onClick={() => set("contactType", val)} style={{ flex: 1, padding: 7, background: form.contactType === val ? "#1E1E1E" : "#1A1A1A", border: `1px solid ${form.contactType === val ? "#C9A84C" : "#2A2A2A"}`, color: form.contactType === val ? "#C9A84C" : "#555", fontSize: 9, fontFamily: mono, cursor: "pointer" }}>
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            {/* URL / Email */}
            <div>
              <label style={labelStyle}>{form.contactType === "email" ? "Email Address" : "LinkedIn URL"}</label>
              <input value={form.contactUrl} onChange={(e) => set("contactUrl", e.target.value)} placeholder={form.contactType === "email" ? "name@firm.com" : "https://linkedin.com/in/..."} style={inputStyle} />
            </div>

            {/* Status */}
            <div>
              <label style={labelStyle}>Status</label>
              <select value={form.status} onChange={(e) => set("status", e.target.value)} style={{ ...inputStyle, cursor: "pointer", colorScheme: "dark" }}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>

            {/* Last action */}
            <div>
              <label style={labelStyle}>Date of Last Action</label>
              <input type="date" value={form.lastAction} onChange={(e) => set("lastAction", e.target.value)} style={{ ...inputStyle, colorScheme: "dark" }} />
            </div>
          </div>

          {/* Hook */}
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Outreach Hook</label>
            <textarea value={form.hook} onChange={(e) => set("hook", e.target.value)} placeholder="Key talking point or reference for your outreach message..." rows={3} style={{ ...inputStyle, resize: "vertical", lineHeight: 1.65 }} />
          </div>

          {/* Notes */}
          <div style={{ marginBottom: 20 }}>
            <label style={labelStyle}>Notes</label>
            <textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Any notes, follow-up reminders, conversation log..." rows={3} style={{ ...inputStyle, resize: "vertical", lineHeight: 1.65 }} />
          </div>

          {/* Footer */}
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <button type="button" onClick={onClose} style={{ ...btnBase, color: "#555" }}>Cancel</button>
            <button type="submit" style={{ ...btnBase, background: "#C9A84C", color: "#111", border: "none", fontWeight: "bold" }}>
              {contact ? "Save Changes" : "Add Lead"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function OutreachCRM() {
  const [contacts, setContacts] = useState(() => loadContacts());
  const [selectedId, setSelectedId] = useState(null);
  const [modal, setModal] = useState(null); // null | "new" | contact obj
  const [sortKey, setSortKey] = useState("company");
  const [sortDir, setSortDir] = useState(1);
  const [filters, setFilters] = useState({ search: "", company: "", type: "", priority: "", status: "" });

  useEffect(() => { saveContacts(contacts); }, [contacts]);

  // ── Derived ──────────────────────────────────────────────────────────────────

  const selected = contacts.find((c) => c.id === selectedId);

  const applyFilters = (list) =>
    list.filter((c) => {
      const q = filters.search.toLowerCase();
      if (q && !c.name.toLowerCase().includes(q) && !c.title.toLowerCase().includes(q) && !c.company.toLowerCase().includes(q)) return false;
      if (filters.company && c.company !== filters.company) return false;
      if (filters.type && c.type !== filters.type) return false;
      if (filters.priority && c.priority !== filters.priority) return false;
      if (filters.status && c.status !== filters.status) return false;
      return true;
    });

  const sortedFiltered = applyFilters([...contacts]).sort((a, b) => {
    const av = (a[sortKey] || "").toLowerCase();
    const bv = (b[sortKey] || "").toLowerCase();
    return av < bv ? -sortDir : av > bv ? sortDir : 0;
  });

  const handleSort = (key) => {
    if (sortKey === key) setSortDir((d) => -d);
    else { setSortKey(key); setSortDir(1); }
  };

  // ── Mutations ────────────────────────────────────────────────────────────────

  const handleStatusChange = (id, status) => {
    setContacts((cs) =>
      cs.map((c) =>
        c.id === id
          ? { ...c, status, lastAction: c.lastAction || new Date().toISOString().split("T")[0] }
          : c
      )
    );
  };

  const handleSave = (updated) => {
    setContacts((cs) => {
      const idx = cs.findIndex((c) => c.id === updated.id);
      if (idx >= 0) { const copy = [...cs]; copy[idx] = updated; return copy; }
      return [...cs, updated];
    });
    setModal(null);
  };

  const handleDelete = (id) => {
    if (!window.confirm("Delete this contact?")) return;
    setContacts((cs) => cs.filter((c) => c.id !== id));
    if (selectedId === id) setSelectedId(null);
    setModal(null);
  };

  const handleSelect = (id) => setSelectedId((prev) => (prev === id ? null : id));

  // ── Stats ────────────────────────────────────────────────────────────────────

  const stats = {
    total: contacts.length,
    messaged: contacts.filter((c) => c.status === "Messaged").length,
    replied: contacts.filter((c) => c.status === "Replied").length,
    booked: contacts.filter((c) => c.status === "Meeting Booked").length,
    highPending: contacts.filter((c) => c.priority === "High" && c.status === "Not Contacted").length,
  };

  // ── Table columns ─────────────────────────────────────────────────────────────

  const cols = [
    { key: "name",       label: "NAME" },
    { key: "company",    label: "COMPANY" },
    { key: "type",       label: "TYPE" },
    { key: "priority",   label: "PRI." },
    { key: "status",     label: "STATUS" },
    { key: "lastAction", label: "LAST ACTION" },
    { key: "_status",    label: "QUICK UPDATE" },
  ];

  // ── Render ────────────────────────────────────────────────────────────────────

  return (
    <div style={{ minHeight: "100vh", background: "#111", color: "#E8E0D0", fontFamily: serif }}>

      {/* Sub-header */}
      <div style={{ borderBottom: "1px solid #2A2A2A", padding: "20px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, position: "sticky", top: 49, background: "#111", zIndex: 100 }}>
        <div>
          <div style={{ fontSize: 9, letterSpacing: "0.3em", color: "#C9A84C", fontFamily: mono, textTransform: "uppercase", marginBottom: 3 }}>
            FX Treasury · European Search 2026
          </div>
          <div style={{ fontSize: 18, letterSpacing: "-0.01em" }}>Outreach CRM</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 9, color: "#555", fontFamily: mono }}>{sortedFiltered.length}/{contacts.length} contacts</span>
          <button
            onClick={() => setModal("new")}
            style={{ background: "#C9A84C", color: "#111", border: "none", padding: "8px 18px", fontSize: 11, fontFamily: mono, cursor: "pointer", letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: "bold" }}
          >
            + Add Lead
          </button>
        </div>
      </div>

      <div style={{ padding: "24px 28px" }}>

        {/* Stats */}
        <div style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
          <StatCard label="Total" value={stats.total} color="#E8E0D0" />
          <StatCard label="Messaged" value={stats.messaged} color="#C9A84C" />
          <StatCard label="Replied" value={stats.replied} color="#7EC8A4" />
          <StatCard label="Meetings" value={stats.booked} color="#7AABCC" />
          <StatCard label="High Pri. Pending" value={stats.highPending} color="#B07070" />
        </div>

        {/* Filters */}
        <FilterBar filters={filters} onChange={setFilters} />

        {/* Main content */}
        <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>

          {/* Table */}
          <div style={{ flex: 1, minWidth: 0, border: "1px solid #2A2A2A", background: "#0E0E0E" }}>

            {/* Table header */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 16px", borderBottom: "1px solid #2A2A2A", background: "#141414" }}>
              {[
                { key: "name", label: "NAME", w: 200 },
                { key: "company", label: "COMPANY", w: 160 },
                { key: "type", label: "TYPE", w: 90 },
                { key: "priority", label: "PRI.", w: 70 },
                { key: "status", label: "STATUS", w: 140 },
                { key: "lastAction", label: "LAST ACTION", w: 90 },
              ].map(({ key, label, w }) => (
                <div
                  key={key}
                  onClick={() => handleSort(key)}
                  style={{ flex: `0 0 ${w}px`, fontSize: 8, color: sortKey === key ? "#C9A84C" : "#555", fontFamily: mono, letterSpacing: "0.15em", cursor: "pointer", userSelect: "none", textTransform: "uppercase" }}
                >
                  {label}{sortKey === key ? (sortDir > 0 ? " ↑" : " ↓") : ""}
                </div>
              ))}
              <div style={{ marginLeft: "auto", fontSize: 8, color: "#555", fontFamily: mono, letterSpacing: "0.15em" }}>QUICK UPDATE</div>
            </div>

            {/* Rows */}
            {sortedFiltered.length === 0 ? (
              <div style={{ padding: "40px 20px", textAlign: "center", fontSize: 11, color: "#444", fontFamily: mono, letterSpacing: "0.1em" }}>
                NO CONTACTS MATCH CURRENT FILTERS
              </div>
            ) : (
              sortedFiltered.map((c) => (
                <LeadRow
                  key={c.id}
                  contact={c}
                  onSelect={handleSelect}
                  isSelected={c.id === selectedId}
                  onStatusChange={handleStatusChange}
                />
              ))
            )}
          </div>

          {/* Detail panel */}
          {selected && (
            <DetailPanel
              contact={selected}
              onEdit={(c) => setModal(c)}
              onDelete={handleDelete}
              onStatusChange={handleStatusChange}
            />
          )}
        </div>

        {/* Legend */}
        <div style={{ marginTop: 32, paddingTop: 16, borderTop: "1px solid #1E1E1E", display: "flex", gap: 24, flexWrap: "wrap" }}>
          {Object.entries(TYPE_CONFIG).map(([type, { symbol, color }]) => (
            <span key={type} style={{ fontSize: 9, color, fontFamily: mono, letterSpacing: "0.08em" }}>
              {symbol} {type.toUpperCase()}
            </span>
          ))}
          <span style={{ fontSize: 9, color: "#E87722", fontFamily: mono, letterSpacing: "0.08em" }}>🐯 AUBURN ALUM</span>
          <span style={{ marginLeft: "auto", fontSize: 9, color: "#444", fontFamily: mono }}>
            Click row to expand · Click again to collapse
          </span>
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <ContactModal
          contact={modal === "new" ? null : modal}
          onSave={handleSave}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
