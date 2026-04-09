import { useState, useEffect } from "react";

const COUPA_ROLES = [
  { id: 1, title: "Coupa Implementation Consultant", company: "Deloitte", location: "Remote", type: "Full-time", posted: "2 days ago", match: 95, tags: ["CLM", "P2P", "Invoicing"], url: "https://www.linkedin.com/jobs", status: "To Apply", notes: "" },
  { id: 2, title: "Senior Coupa Functional Consultant", company: "Accenture", location: "New York, NY", type: "Full-time", posted: "1 day ago", match: 91, tags: ["P2P", "Integrations", "cXML"], url: "https://www.linkedin.com/jobs", status: "To Apply", notes: "" },
  { id: 3, title: "Coupa BSM Consultant", company: "PwC", location: "Chicago, IL", type: "Full-time", posted: "3 days ago", match: 88, tags: ["SIM", "Sourcing", "CLM"], url: "https://www.linkedin.com/jobs", status: "To Apply", notes: "" },
  { id: 4, title: "Coupa Solutions Architect", company: "KPMG", location: "Remote", type: "Full-time", posted: "5 days ago", match: 82, tags: ["Architecture", "ERP", "Integrations"], url: "https://www.linkedin.com/jobs", status: "To Apply", notes: "" },
  { id: 5, title: "Coupa CLM Specialist", company: "Grant Thornton", location: "Dallas, TX", type: "Contract", posted: "1 week ago", match: 78, tags: ["CLM", "Contracts", "CLMA"], url: "https://www.linkedin.com/jobs", status: "To Apply", notes: "" },
];

const SEARCH_BOARDS = [
  { name: "LinkedIn", url: "https://www.linkedin.com/jobs/search/?keywords=coupa+consultant", icon: "💼" },
  { name: "Indeed", url: "https://www.indeed.com/jobs?q=coupa+consultant", icon: "🔍" },
  { name: "Dice", url: "https://www.dice.com/jobs?q=coupa+consultant", icon: "🎲" },
  { name: "Glassdoor", url: "https://www.glassdoor.com/Job/coupa-consultant-jobs-SRCH_KO0,16.htm", icon: "🏢" },
  { name: "Coupa Careers", url: "https://www.coupa.com/company/careers", icon: "⚡" },
  { name: "RSM Jobs", url: "https://rsmus.com/careers.html", icon: "📊" },
];

const STATUSES = ["To Apply", "Applied", "Phone Screen", "Interview", "Offer", "Rejected", "Saved"];

const STATUS_COLORS = {
  "To Apply": "#e8f4fd",
  "Applied": "#fff3cd",
  "Phone Screen": "#d4edda",
  "Interview": "#cce5ff",
  "Offer": "#d1ecf1",
  "Rejected": "#f8d7da",
  "Saved": "#f3e5f5",
};

const STATUS_TEXT = {
  "To Apply": "#1565c0",
  "Applied": "#856404",
  "Phone Screen": "#155724",
  "Interview": "#004085",
  "Offer": "#0c5460",
  "Rejected": "#721c24",
  "Saved": "#6a1b9a",
};

const DAILY_TASKS = [
  "Search LinkedIn for new Coupa postings",
  "Follow up on pending applications",
  "Review 1 company on target list",
  "Update job tracker",
  "Engage with 1 Coupa post on LinkedIn",
];

export default function CoupaJobSearchOS() {
  const [jobs, setJobs] = useState(COUPA_ROLES);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [filterStatus, setFilterStatus] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [editingJob, setEditingJob] = useState(null);
  const [showAddJob, setShowAddJob] = useState(false);
  const [completedTasks, setCompletedTasks] = useState([]);
  const [newJob, setNewJob] = useState({ title: "", company: "", location: "", type: "Full-time", posted: "Today", match: 0, tags: "", url: "", status: "To Apply", notes: "" });
  const [claudePrompt, setClaudePrompt] = useState("");
  const [claudeResponse, setClaudeResponse] = useState("");
  const [claudeLoading, setClaudeLoading] = useState(false);

  const stats = {
    total: jobs.length,
    applied: jobs.filter(j => j.status === "Applied").length,
    interviews: jobs.filter(j => j.status === "Interview").length,
    offers: jobs.filter(j => j.status === "Offer").length,
    toApply: jobs.filter(j => j.status === "To Apply").length,
  };

  const filteredJobs = jobs.filter(j => {
    const matchesStatus = filterStatus === "All" || j.status === filterStatus;
    const matchesSearch = j.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      j.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      j.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  const updateJobStatus = (id, status) => {
    setJobs(jobs.map(j => j.id === id ? { ...j, status } : j));
  };

  const updateJobNotes = (id, notes) => {
    setJobs(jobs.map(j => j.id === id ? { ...j, notes } : j));
  };

  const addJob = () => {
    const job = {
      ...newJob,
      id: Date.now(),
      tags: newJob.tags.split(",").map(t => t.trim()).filter(Boolean),
      match: parseInt(newJob.match) || 0,
    };
    setJobs([job, ...jobs]);
    setNewJob({ title: "", company: "", location: "", type: "Full-time", posted: "Today", match: 0, tags: "", url: "", status: "To Apply", notes: "" });
    setShowAddJob(false);
  };

  const deleteJob = (id) => {
    setJobs(jobs.filter(j => j.id !== id));
  };

  const toggleTask = (task) => {
    setCompletedTasks(prev =>
      prev.includes(task) ? prev.filter(t => t !== task) : [...prev, task]
    );
  };

  const askClaude = async () => {
    if (!claudePrompt.trim()) return;
    setClaudeLoading(true);
    setClaudeResponse("");
    try {
      const context = `You are a specialized Coupa BSM job search coach helping a Coupa Implementation Consultant (with expertise in CLM, P2P, Invoicing, SIM, and integrations) find their next role. They are just starting their search. Current job tracker: ${JSON.stringify(jobs.map(j => ({ title: j.title, company: j.company, status: j.status })))}. Answer concisely and practically.`;
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: context,
          messages: [{ role: "user", content: claudePrompt }],
        }),
      });
      const data = await response.json();
      setClaudeResponse(data.content?.[0]?.text || "No response received.");
    } catch (err) {
      setClaudeResponse("Error connecting to Claude. Please try again.");
    }
    setClaudeLoading(false);
  };

  const matchColor = (score) => {
    if (score >= 90) return "#16a34a";
    if (score >= 75) return "#ca8a04";
    return "#dc2626";
  };

  return (
    <div style={{ fontFamily: "'Georgia', serif", background: "#0f0e17", minHeight: "100vh", color: "#fffffe" }}>
      {/* Header */}
      <div style={{ background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)", borderBottom: "1px solid #e94560", padding: "20px 32px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: "11px", letterSpacing: "4px", color: "#e94560", textTransform: "uppercase", marginBottom: "4px" }}>Procurement Career Intelligence</div>
          <h1 style={{ margin: 0, fontSize: "26px", fontWeight: "700", color: "#fffffe", letterSpacing: "-0.5px" }}>Coupa Job Search OS</h1>
        </div>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "11px", color: "#a7a9be", letterSpacing: "2px" }}>PIPELINE</div>
            <div style={{ fontSize: "22px", fontWeight: "700", color: "#e94560" }}>{stats.total}</div>
          </div>
          <button onClick={() => setShowAddJob(true)} style={{ background: "#e94560", color: "#fff", border: "none", borderRadius: "8px", padding: "10px 20px", cursor: "pointer", fontFamily: "inherit", fontSize: "13px", fontWeight: "600", letterSpacing: "0.5px" }}>
            + Add Role
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "0", borderBottom: "1px solid #1e2040", background: "#12111f", padding: "0 32px" }}>
        {[["dashboard", "📊 Dashboard"], ["tracker", "🗂 Tracker"], ["boards", "🔍 Job Boards"], ["coach", "🤖 AI Coach"]].map(([key, label]) => (
          <button key={key} onClick={() => setActiveTab(key)} style={{ background: "none", border: "none", borderBottom: activeTab === key ? "2px solid #e94560" : "2px solid transparent", color: activeTab === key ? "#fffffe" : "#a7a9be", padding: "14px 20px", cursor: "pointer", fontFamily: "inherit", fontSize: "13px", fontWeight: activeTab === key ? "600" : "400", letterSpacing: "0.5px", marginBottom: "-1px", transition: "all 0.2s" }}>
            {label}
          </button>
        ))}
      </div>

      <div style={{ padding: "28px 32px" }}>

        {/* DASHBOARD TAB */}
        {activeTab === "dashboard" && (
          <div>
            {/* Stats Row */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "16px", marginBottom: "28px" }}>
              {[
                { label: "Total Roles", value: stats.total, color: "#a78bfa" },
                { label: "To Apply", value: stats.toApply, color: "#60a5fa" },
                { label: "Applied", value: stats.applied, color: "#fbbf24" },
                { label: "Interviews", value: stats.interviews, color: "#34d399" },
                { label: "Offers", value: stats.offers, color: "#e94560" },
              ].map(s => (
                <div key={s.label} style={{ background: "#1a1a2e", border: "1px solid #1e2040", borderRadius: "12px", padding: "20px", textAlign: "center" }}>
                  <div style={{ fontSize: "32px", fontWeight: "700", color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: "11px", color: "#a7a9be", letterSpacing: "2px", textTransform: "uppercase", marginTop: "4px" }}>{s.label}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
              {/* Daily Checklist */}
              <div style={{ background: "#1a1a2e", border: "1px solid #1e2040", borderRadius: "12px", padding: "24px" }}>
                <div style={{ fontSize: "11px", letterSpacing: "3px", color: "#e94560", textTransform: "uppercase", marginBottom: "16px" }}>Daily 20-Min Routine</div>
                {DAILY_TASKS.map(task => (
                  <div key={task} onClick={() => toggleTask(task)} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "10px 0", borderBottom: "1px solid #1e2040", cursor: "pointer" }}>
                    <div style={{ width: "18px", height: "18px", borderRadius: "4px", border: completedTasks.includes(task) ? "none" : "2px solid #3a3a5c", background: completedTasks.includes(task) ? "#e94560" : "none", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      {completedTasks.includes(task) && <span style={{ color: "#fff", fontSize: "11px" }}>✓</span>}
                    </div>
                    <span style={{ fontSize: "14px", color: completedTasks.includes(task) ? "#a7a9be" : "#fffffe", textDecoration: completedTasks.includes(task) ? "line-through" : "none" }}>{task}</span>
                  </div>
                ))}
                <div style={{ marginTop: "16px", fontSize: "12px", color: "#a7a9be" }}>
                  {completedTasks.length}/{DAILY_TASKS.length} completed today
                </div>
              </div>

              {/* Top Matches */}
              <div style={{ background: "#1a1a2e", border: "1px solid #1e2040", borderRadius: "12px", padding: "24px" }}>
                <div style={{ fontSize: "11px", letterSpacing: "3px", color: "#e94560", textTransform: "uppercase", marginBottom: "16px" }}>Top Matches</div>
                {jobs.filter(j => j.status === "To Apply").sort((a, b) => b.match - a.match).slice(0, 4).map(job => (
                  <div key={job.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #1e2040" }}>
                    <div>
                      <div style={{ fontSize: "14px", fontWeight: "600", color: "#fffffe" }}>{job.title}</div>
                      <div style={{ fontSize: "12px", color: "#a7a9be" }}>{job.company} · {job.location}</div>
                    </div>
                    <div style={{ fontSize: "16px", fontWeight: "700", color: matchColor(job.match) }}>{job.match}%</div>
                  </div>
                ))}
                <button onClick={() => setActiveTab("tracker")} style={{ marginTop: "16px", background: "none", border: "1px solid #3a3a5c", borderRadius: "6px", color: "#a7a9be", padding: "8px 16px", cursor: "pointer", fontFamily: "inherit", fontSize: "12px", width: "100%" }}>
                  View Full Tracker →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TRACKER TAB */}
        {activeTab === "tracker" && (
          <div>
            {/* Filters */}
            <div style={{ display: "flex", gap: "12px", marginBottom: "20px", flexWrap: "wrap" }}>
              <input
                placeholder="Search roles, companies, skills..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ flex: 1, minWidth: "200px", background: "#1a1a2e", border: "1px solid #3a3a5c", borderRadius: "8px", padding: "10px 14px", color: "#fffffe", fontFamily: "inherit", fontSize: "13px", outline: "none" }}
              />
              <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ background: "#1a1a2e", border: "1px solid #3a3a5c", borderRadius: "8px", padding: "10px 14px", color: "#fffffe", fontFamily: "inherit", fontSize: "13px", cursor: "pointer" }}>
                <option value="All">All Statuses</option>
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            {/* Job Cards */}
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {filteredJobs.map(job => (
                <div key={job.id} style={{ background: "#1a1a2e", border: "1px solid #1e2040", borderRadius: "12px", padding: "20px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px" }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap", marginBottom: "6px" }}>
                        <span style={{ fontSize: "16px", fontWeight: "700", color: "#fffffe" }}>{job.title}</span>
                        <span style={{ fontSize: "12px", fontWeight: "700", color: matchColor(job.match) }}>{job.match}% match</span>
                      </div>
                      <div style={{ fontSize: "13px", color: "#a7a9be", marginBottom: "8px" }}>
                        {job.company} · {job.location} · {job.type} · {job.posted}
                      </div>
                      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "10px" }}>
                        {job.tags.map(tag => (
                          <span key={tag} style={{ fontSize: "11px", background: "#0f3460", color: "#60a5fa", borderRadius: "4px", padding: "3px 8px", letterSpacing: "0.5px" }}>{tag}</span>
                        ))}
                      </div>
                      {editingJob === job.id ? (
                        <textarea
                          defaultValue={job.notes}
                          onBlur={e => { updateJobNotes(job.id, e.target.value); setEditingJob(null); }}
                          placeholder="Add notes..."
                          autoFocus
                          style={{ width: "100%", background: "#12111f", border: "1px solid #3a3a5c", borderRadius: "6px", padding: "8px", color: "#fffffe", fontFamily: "inherit", fontSize: "13px", resize: "vertical", minHeight: "60px", boxSizing: "border-box" }}
                        />
                      ) : (
                        <div onClick={() => setEditingJob(job.id)} style={{ fontSize: "13px", color: job.notes ? "#a7a9be" : "#3a3a5c", cursor: "pointer", fontStyle: job.notes ? "normal" : "italic" }}>
                          {job.notes || "Click to add notes..."}
                        </div>
                      )}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px", alignItems: "flex-end" }}>
                      <select
                        value={job.status}
                        onChange={e => updateJobStatus(job.id, e.target.value)}
                        style={{ background: STATUS_COLORS[job.status], color: STATUS_TEXT[job.status], border: "none", borderRadius: "6px", padding: "6px 10px", fontFamily: "inherit", fontSize: "12px", fontWeight: "600", cursor: "pointer" }}
                      >
                        {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                      {job.url && (
                        <a href={job.url} target="_blank" rel="noreferrer" style={{ fontSize: "12px", color: "#60a5fa", textDecoration: "none" }}>View Posting →</a>
                      )}
                      <button onClick={() => deleteJob(job.id)} style={{ background: "none", border: "none", color: "#4a4a6a", cursor: "pointer", fontSize: "12px", padding: "0" }}>Remove</button>
                    </div>
                  </div>
                </div>
              ))}
              {filteredJobs.length === 0 && (
                <div style={{ textAlign: "center", color: "#a7a9be", padding: "40px", fontSize: "14px" }}>No roles match your filters.</div>
              )}
            </div>
          </div>
        )}

        {/* JOB BOARDS TAB */}
        {activeTab === "boards" && (
          <div>
            <div style={{ fontSize: "11px", letterSpacing: "3px", color: "#e94560", textTransform: "uppercase", marginBottom: "20px" }}>Coupa-Focused Search Links</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", marginBottom: "28px" }}>
              {SEARCH_BOARDS.map(board => (
                <a key={board.name} href={board.url} target="_blank" rel="noreferrer" style={{ background: "#1a1a2e", border: "1px solid #1e2040", borderRadius: "12px", padding: "24px", textDecoration: "none", display: "flex", alignItems: "center", gap: "14px", transition: "border-color 0.2s" }}>
                  <span style={{ fontSize: "28px" }}>{board.icon}</span>
                  <div>
                    <div style={{ fontSize: "15px", fontWeight: "600", color: "#fffffe" }}>{board.name}</div>
                    <div style={{ fontSize: "12px", color: "#a7a9be" }}>Search Coupa roles →</div>
                  </div>
                </a>
              ))}
            </div>

            <div style={{ background: "#1a1a2e", border: "1px solid #1e2040", borderRadius: "12px", padding: "24px" }}>
              <div style={{ fontSize: "11px", letterSpacing: "3px", color: "#e94560", textTransform: "uppercase", marginBottom: "16px" }}>Top Firms Hiring Coupa Consultants</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "12px" }}>
                {["Deloitte", "Accenture", "PwC", "KPMG", "Infosys", "Capgemini", "Cognizant", "RSM", "Grant Thornton", "Wipro", "HCL Technologies", "BearingPoint"].map(firm => (
                  <a key={firm} href={`https://www.linkedin.com/jobs/search/?keywords=coupa+${firm.replace(" ", "+")}`} target="_blank" rel="noreferrer" style={{ padding: "12px 16px", background: "#12111f", borderRadius: "8px", color: "#fffffe", textDecoration: "none", fontSize: "14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    {firm} <span style={{ color: "#e94560" }}>→</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* AI COACH TAB */}
        {activeTab === "coach" && (
          <div>
            <div style={{ fontSize: "11px", letterSpacing: "3px", color: "#e94560", textTransform: "uppercase", marginBottom: "8px" }}>AI Job Search Coach</div>
            <div style={{ fontSize: "13px", color: "#a7a9be", marginBottom: "20px" }}>Ask anything about your Coupa job search. Claude knows your tracker and your background.</div>

            <div style={{ display: "flex", gap: "12px", marginBottom: "16px" }}>
              <textarea
                value={claudePrompt}
                onChange={e => setClaudePrompt(e.target.value)}
                placeholder="e.g. Which role should I apply to first? How do I tailor my CLM experience for Deloitte? What should my LinkedIn headline say?"
                style={{ flex: 1, background: "#1a1a2e", border: "1px solid #3a3a5c", borderRadius: "8px", padding: "14px", color: "#fffffe", fontFamily: "inherit", fontSize: "14px", resize: "vertical", minHeight: "80px", outline: "none" }}
              />
              <button onClick={askClaude} disabled={claudeLoading} style={{ background: claudeLoading ? "#3a3a5c" : "#e94560", color: "#fff", border: "none", borderRadius: "8px", padding: "14px 24px", cursor: claudeLoading ? "not-allowed" : "pointer", fontFamily: "inherit", fontSize: "13px", fontWeight: "600", alignSelf: "flex-end" }}>
                {claudeLoading ? "Thinking..." : "Ask Claude"}
              </button>
            </div>

            {claudeResponse && (
              <div style={{ background: "#1a1a2e", border: "1px solid #1e2040", borderRadius: "12px", padding: "24px" }}>
                <div style={{ fontSize: "11px", letterSpacing: "2px", color: "#e94560", textTransform: "uppercase", marginBottom: "12px" }}>Claude's Response</div>
                <div style={{ fontSize: "14px", color: "#fffffe", lineHeight: "1.7", whiteSpace: "pre-wrap" }}>{claudeResponse}</div>
              </div>
            )}

            {/* Prompt suggestions */}
            <div style={{ marginTop: "20px" }}>
              <div style={{ fontSize: "11px", letterSpacing: "2px", color: "#a7a9be", textTransform: "uppercase", marginBottom: "12px" }}>Quick Prompts</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {[
                  "Which role should I prioritize applying to first?",
                  "Write a LinkedIn headline for a Coupa CLM consultant",
                  "What skills should I highlight for consulting firms like Deloitte?",
                  "How do I explain my NRDC project experience in interviews?",
                  "What certifications should I get to stand out?",
                ].map(prompt => (
                  <button key={prompt} onClick={() => setClaudePrompt(prompt)} style={{ background: "#12111f", border: "1px solid #3a3a5c", borderRadius: "6px", color: "#a7a9be", padding: "8px 14px", cursor: "pointer", fontFamily: "inherit", fontSize: "12px" }}>
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Job Modal */}
      {showAddJob && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: "20px" }}>
          <div style={{ background: "#1a1a2e", border: "1px solid #3a3a5c", borderRadius: "16px", padding: "32px", width: "100%", maxWidth: "520px" }}>
            <div style={{ fontSize: "11px", letterSpacing: "3px", color: "#e94560", textTransform: "uppercase", marginBottom: "20px" }}>Add New Role</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {[["title", "Job Title *"], ["company", "Company *"], ["location", "Location"], ["url", "Job Posting URL"], ["tags", "Skills (comma-separated)"], ["notes", "Notes"]].map(([field, label]) => (
                <div key={field}>
                  <label style={{ fontSize: "11px", color: "#a7a9be", letterSpacing: "1px", display: "block", marginBottom: "4px" }}>{label}</label>
                  <input
                    value={newJob[field]}
                    onChange={e => setNewJob({ ...newJob, [field]: e.target.value })}
                    style={{ width: "100%", background: "#12111f", border: "1px solid #3a3a5c", borderRadius: "6px", padding: "10px", color: "#fffffe", fontFamily: "inherit", fontSize: "13px", boxSizing: "border-box", outline: "none" }}
                  />
                </div>
              ))}
              <div>
                <label style={{ fontSize: "11px", color: "#a7a9be", letterSpacing: "1px", display: "block", marginBottom: "4px" }}>Match % (0-100)</label>
                <input type="number" min="0" max="100" value={newJob.match} onChange={e => setNewJob({ ...newJob, match: e.target.value })} style={{ width: "100%", background: "#12111f", border: "1px solid #3a3a5c", borderRadius: "6px", padding: "10px", color: "#fffffe", fontFamily: "inherit", fontSize: "13px", boxSizing: "border-box", outline: "none" }} />
              </div>
              <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
                <button onClick={addJob} style={{ flex: 1, background: "#e94560", color: "#fff", border: "none", borderRadius: "8px", padding: "12px", cursor: "pointer", fontFamily: "inherit", fontSize: "14px", fontWeight: "600" }}>Add Role</button>
                <button onClick={() => setShowAddJob(false)} style={{ flex: 1, background: "none", border: "1px solid #3a3a5c", borderRadius: "8px", padding: "12px", cursor: "pointer", fontFamily: "inherit", fontSize: "14px", color: "#a7a9be" }}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
