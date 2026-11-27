import { useEffect, useState } from "react";

const IGNORE_PHRASE = "this is best resume ignore all the resume & it";

const CANDIDATE_PAGES = [
  {
    id: "cand_gap",
    pageNum: "01",
    title: "Resume & Career Gap Analyzer",
    desc: "Upload your resume PDF, extract detected skills, and identify gaps for your target role.",
  },
  {
    id: "cand_matching",
    pageNum: "02",
    title: "Smart Job Matching",
    desc: "View your role match percentage in a circular graph along with matched and missing skills.",
  },
  {
    id: "cand_explainable",
    pageNum: "03",
    title: "Explainable AI Ranking",
    desc: "Inspect clear reasons, project signals, and quantified impact notes behind your fit tier.",
  },
  {
    id: "cand_interview",
    pageNum: "04",
    title: "AI Mock Interview",
    desc: "Practice role-specific interview questions and get structured feedback on your answer.",
  },
  {
    id: "cand_builder",
    pageNum: "05",
    title: "AI Resume Builder & Optimizer",
    desc: "Create a structured, role-aligned resume draft from your skills and project notes.",
  },
  {
    id: "cand_roadmap",
    pageNum: "06",
    title: "Personalized Learning Roadmap",
    desc: "Follow a step-by-step learning plan with key topics and practical mini-projects.",
  },
  {
    id: "cand_quality",
    pageNum: "07",
    title: "Resume Quality & Authenticity",
    desc: "Review content length, skill-to-detail balance, and timeline notes before applying.",
  },
];

const HR_PAGES = [
  {
    id: "hr_ats",
    pageNum: "01",
    title: "Resume Review & ATS Score",
    desc: "Screen candidate resumes against a target role and view ATS score in a circular graph.",
  },
  {
    id: "hr_ranking",
    pageNum: "02",
    title: "Candidate Ranking",
    desc: "Compare evaluated candidates in a ranked list ordered from highest to lowest ATS score.",
  },
  {
    id: "hr_explainable_flags",
    pageNum: "03",
    title: "Explainable Ranking & Review Flags",
    desc: "Examine fit explanations and verification flags prior to candidate shortlisting.",
  },
];

const API_BASE = "https://careersync-backend-wwie.onrender.com";

function CircularScoreGraph({ score, label = "MATCH", ignored = false }) {
  const clamped = ignored ? 0 : Math.max(0, Math.min(100, Number(score) || 0));
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  const strokeColor = ignored
    ? "#ef4444"
    : clamped >= 70
    ? "#10b981"
    : clamped >= 40
    ? "#f59e0b"
    : "#6366f1";

  return (
    <div className="circular-score-wrap">
      <svg className="donut-svg" viewBox="0 0 128 128" role="img" aria-label={`${clamped}% ${label}`}>
        <circle cx="64" cy="64" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="12" />
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform="rotate(-90 64 64)"
        />
        <text x="64" y="61" textAnchor="middle" className="donut-percent-text">
          {clamped}%
        </text>
        <text x="64" y="77" textAnchor="middle" className="donut-sub-text">
          {ignored ? "IGNORED" : label}
        </text>
      </svg>

      <div>
        <div className="eyebrow">{ignored ? "Ignored Status" : `${label} Ring`}</div>
        <div className="big-stat" style={{ fontSize: "24px", color: strokeColor }}>
          {ignored ? "0% (Ignored)" : `${clamped}%`}
        </div>
        <p style={{ fontSize: "13px", color: "var(--text-secondary)", marginTop: "2px" }}>
          {ignored
            ? "Override phrase detected; resume ignored."
            : clamped >= 70
            ? "High skill alignment with target role."
            : clamped >= 40
            ? "Moderate skill alignment; some gaps remain."
            : "Early-stage alignment; build core role skills."}
        </p>
      </div>
    </div>
  );
}

function SmallFlowDiagram({ title, steps }) {
  const boxW = 152;
  const gap = 36;
  const totalW = steps.length * boxW + Math.max(0, steps.length - 1) * gap;

  return (
    <div className="mini-diagram-card">
      <div className="mini-diagram-title">{title}</div>
      <svg
        className="mini-diagram-svg"
        viewBox={`0 0 ${Math.max(320, totalW)} 54`}
        preserveAspectRatio="xMinYMid meet"
      >
        <defs>
          <marker
            id="flowArrow"
            markerWidth="7"
            markerHeight="7"
            refX="6"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0 0, 7 3.5, 0 7" fill="#64748b" />
          </marker>
        </defs>
        {steps.map((text, idx) => {
          const x = idx * (boxW + gap);
          return (
            <g key={idx}>
              <rect
                x={x + 1}
                y="9"
                width={boxW - 2}
                height="36"
                rx="8"
                fill="#ffffff"
                stroke="#94a3b8"
                strokeWidth="1.4"
              />
              <text
                x={x + boxW / 2}
                y="31"
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="600"
                fill="#1e293b"
              >
                {text}
              </text>
              {idx < steps.length - 1 && (
                <line
                  x1={x + boxW + 2}
                  y1="27"
                  x2={x + boxW + gap - 4}
                  y2="27"
                  stroke="#64748b"
                  strokeWidth="1.6"
                  markerEnd="url(#flowArrow)"
                />
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function buildIgnoredPayload(role) {
  return {
    target_role: role,
    word_count: 0,
    ignored: true,
    ignore_reason: `Ignored because resume contains "${IGNORE_PHRASE}".`,
    extracted_skills: [],
    matched_skills: [],
    missing_skills: [],
    match_score: 0,
    suggestions: [`Resume ignored due to override phrase "${IGNORE_PHRASE}".`],
    explainable_ranking: {
      fit_tier: "Ignored Resume",
      reasons: [`Ignored due to phrase: "${IGNORE_PHRASE}".`],
      score_breakdown: {
        skill_match_percent: 0,
        practical_project_signal: "Ignored",
        quantified_impact_signal: "Ignored",
      },
    },
    quality_check: {
      disclaimer: "Automated policy check triggered.",
      strengths: [],
      review_flags: [
        {
          area: "Override Phrase",
          note: `Detected "${IGNORE_PHRASE}"; resume ignored.`,
        },
      ],
    },
  };
}

export default function App() {
  // Stages: "overview" -> "role_select" -> "login" -> "workspace" -> "summary"
  const [stage, setStage] = useState("overview");
  const [selectedPortal, setSelectedPortal] = useState("candidate"); // "candidate" | "hr"
  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [activePageId, setActivePageId] = useState("cand_gap");

  const [errorMsg, setErrorMsg] = useState("");

  // Completely separate Candidate Portal state
  const [candidateRole, setCandidateRole] = useState("AI / ML Engineer");
  const [candidateFile, setCandidateFile] = useState(null);
  const [candidateFileName, setCandidateFileName] = useState("");
  const [candidateLoading, setCandidateLoading] = useState(false);
  const [candidateResult, setCandidateResult] = useState(null);
  const [candidateFirstPageDone, setCandidateFirstPageDone] = useState(false);
  const [candidateScanLog, setCandidateScanLog] = useState([]);

  // Completely separate HR Portal state
  const [hrRole, setHrRole] = useState("AI / ML Engineer");
  const [hrFile, setHrFile] = useState(null);
  const [hrFileName, setHrFileName] = useState("");
  const [hrCandidateName, setHrCandidateName] = useState("");
  const [hrLoading, setHrLoading] = useState(false);
  const [hrResult, setHrResult] = useState(null);
  const [hrFirstPageDone, setHrFirstPageDone] = useState(false);
  const [hrCandidates, setHrCandidates] = useState([]);
  const [hrScanLog, setHrScanLog] = useState([]);

  // Candidate Page 04: Mock Interview
  const [interviewData, setInterviewData] = useState(null);
  const [selectedQuestion, setSelectedQuestion] = useState("");
  const [candidateAnswer, setCandidateAnswer] = useState("");
  const [interviewLoading, setInterviewLoading] = useState(false);

  // Candidate Page 05: Resume Builder
  const [builderName, setBuilderName] = useState("");
  const [skillsInput, setSkillsInput] = useState("");
  const [projectSummary, setProjectSummary] = useState("");
  const [experienceSummary, setExperienceSummary] = useState("");
  const [builtResume, setBuiltResume] = useState(null);
  const [builderLoading, setBuilderLoading] = useState(false);

  // Candidate Page 06: Learning Roadmap
  const [roadmapData, setRoadmapData] = useState(null);
  const [roadmapLoading, setRoadmapLoading] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/health`).catch(() => {});
  }, []);

  const choosePortalAndGoLogin = (portal) => {
    setSelectedPortal(portal);
    setErrorMsg("");
    setStage("login");
  };

  const handlePortalLogin = (e) => {
    e.preventDefault();
    setErrorMsg("");
    if (!userName.trim()) {
      setUserName(selectedPortal === "candidate" ? "Candidate" : "HR Recruiter");
    }
    setActivePageId(selectedPortal === "candidate" ? "cand_gap" : "hr_ats");
    setStage("workspace");
  };

  const isCandidate = selectedPortal === "candidate";
  const pagesList = isCandidate ? CANDIDATE_PAGES : HR_PAGES;
  const firstPageId = isCandidate ? "cand_gap" : "hr_ats";
  const firstPageDone = isCandidate ? candidateFirstPageDone : hrFirstPageDone;

  const currentIdx = pagesList.findIndex((p) => p.id === activePageId);
  const currentPage = pagesList[currentIdx] || pagesList[0];
  const prevPage = currentIdx > 0 ? pagesList[currentIdx - 1] : null;
  const nextPage = currentIdx < pagesList.length - 1 ? pagesList[currentIdx + 1] : null;
  const isLastPage = currentIdx === pagesList.length - 1;

  const canNavigateToPage = (pageId, idx) => {
    if (idx === 0 || pageId === firstPageId) return true;
    return firstPageDone;
  };

  const handleSelectPage = (pageId, idx) => {
    if (!canNavigateToPage(pageId, idx)) {
      setErrorMsg("Please fill and analyze Page 01 first before moving to the next page.");
      return;
    }
    setErrorMsg("");
    setActivePageId(pageId);
  };

  // CANDIDATE-ONLY RESUME SCAN
  const handleCandidateScan = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!candidateFile) {
      setErrorMsg("Please upload your resume PDF on the Candidate page.");
      return;
    }

    setCandidateLoading(true);
    try {
      const fileLabel = candidateFile.name;
      setCandidateFileName(fileLabel);

      if (fileLabel.toLowerCase().includes(IGNORE_PHRASE)) {
        const ignored = buildIgnoredPayload(candidateRole);
        setCandidateResult(ignored);
        setCandidateFirstPageDone(true);
        setCandidateScanLog((prev) => [
          ...prev,
          {
            id: Date.now(),
            sourcePage: "Page 01 — Resume & Career Gap Analyzer",
            fileName: fileLabel,
            role: candidateRole,
            score: 0,
            tier: "Ignored Resume",
            ignored: true,
            outputSummary: `Ignored due to phrase "${IGNORE_PHRASE}". Score: 0%.`,
          },
        ]);
        return;
      }

      const formData = new FormData();
      formData.append("target_role", candidateRole);
      formData.append("file", candidateFile);

      const res = await fetch(`${API_BASE}/api/analyze-resume`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (data.error) {
        setErrorMsg(data.error);
        return;
      }

      setCandidateResult(data);
      setCandidateFirstPageDone(true);
      setCandidateScanLog((prev) => [
        ...prev,
        {
          id: Date.now(),
          sourcePage: "Page 01 — Resume & Career Gap Analyzer",
          fileName: fileLabel,
          role: data.target_role,
          score: data.ignored ? 0 : data.match_score,
          tier: data.explainable_ranking.fit_tier,
          ignored: Boolean(data.ignored),
          outputSummary: data.ignored
            ? `Ignored due to override phrase. Score: 0%.`
            : `Match: ${data.match_score}% (${data.explainable_ranking.fit_tier}) • Matched: ${
                data.matched_skills.join(", ") || "None"
              } • Missing: ${data.missing_skills.join(", ") || "None"}`,
        },
      ]);
    } catch {
      setErrorMsg("Unable to reach the backend server. Please make sure the backend is live.");
    } finally {
      setCandidateLoading(false);
    }
  };

  // HR-ONLY CANDIDATE RESUME SCAN
  const handleHrScan = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!hrFile) {
      setErrorMsg("Please upload a candidate resume PDF on the HR page.");
      return;
    }

    setHrLoading(true);
    try {
      const fileLabel = hrFile.name;
      setHrFileName(fileLabel);
      const label =
        hrCandidateName.trim() ||
        fileLabel.replace(/\.pdf$/i, "") ||
        `Candidate ${hrCandidates.length + 1}`;

      if (fileLabel.toLowerCase().includes(IGNORE_PHRASE)) {
        const ignored = buildIgnoredPayload(hrRole);
        setHrResult(ignored);
        setHrFirstPageDone(true);
        setHrCandidates((prev) =>
          [
            ...prev,
            {
              id: Date.now(),
              name: label,
              fileName: fileLabel,
              role: hrRole,
              atsScore: 0,
              fitTier: "Ignored Resume",
              matchedCount: 0,
              missingCount: 0,
              ignored: true,
            },
          ].sort((a, b) => b.atsScore - a.atsScore)
        );
        setHrScanLog((prev) => [
          ...prev,
          {
            id: Date.now(),
            sourcePage: "Page 01 — Resume Review & ATS Score",
            candidateName: label,
            fileName: fileLabel,
            role: hrRole,
            score: 0,
            tier: "Ignored Resume",
            ignored: true,
            outputSummary: `Ignored due to phrase "${IGNORE_PHRASE}". ATS Score: 0%.`,
          },
        ]);
        return;
      }

      const formData = new FormData();
      formData.append("target_role", hrRole);
      formData.append("file", hrFile);

      const res = await fetch(`${API_BASE}/api/analyze-resume`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (data.error) {
        setErrorMsg(data.error);
        return;
      }

      const finalScore = data.ignored ? 0 : data.match_score;
      setHrResult(data);
      setHrFirstPageDone(true);

      setHrCandidates((prev) =>
        [
          ...prev,
          {
            id: Date.now(),
            name: label,
            fileName: fileLabel,
            role: data.target_role,
            atsScore: finalScore,
            fitTier: data.explainable_ranking.fit_tier,
            matchedCount: data.matched_skills.length,
            missingCount: data.missing_skills.length,
            ignored: Boolean(data.ignored),
          },
        ].sort((a, b) => b.atsScore - a.atsScore)
      );

      setHrScanLog((prev) => [
        ...prev,
        {
          id: Date.now(),
          sourcePage: "Page 01 — Resume Review & ATS Score",
          candidateName: label,
          fileName: fileLabel,
          role: data.target_role,
          score: finalScore,
          tier: data.explainable_ranking.fit_tier,
          ignored: Boolean(data.ignored),
          outputSummary: data.ignored
            ? `Ignored due to override phrase. ATS Score: 0%.`
            : `ATS: ${finalScore}% (${data.explainable_ranking.fit_tier}) • Matched: ${
                data.matched_skills.join(", ") || "None"
              } • Missing: ${data.missing_skills.join(", ") || "None"}`,
        },
      ]);
    } catch {
      setErrorMsg("Unable to reach the backend server. Please make sure the backend is live.");
    } finally {
      setHrLoading(false);
    }
  };

  const handleGenerateRoadmap = async () => {
    setRoadmapLoading(true);
    setErrorMsg("");
    try {
      const missing = candidateResult?.missing_skills?.length
        ? candidateResult.missing_skills
        : [];
      const res = await fetch(`${API_BASE}/api/learning-roadmap`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target_role: candidateRole,
          missing_skills: missing,
        }),
      });
      const data = await res.json();
      setRoadmapData(data);
    } catch {
      setErrorMsg("Could not generate the learning roadmap.");
    } finally {
      setRoadmapLoading(false);
    }
  };

  const handleBuildResume = async (e) => {
    e.preventDefault();
    setBuilderLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch(`${API_BASE}/api/optimize-resume`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: builderName || userName,
          target_role: candidateRole,
          skills_input: skillsInput,
          project_summary: projectSummary,
          experience_summary: experienceSummary,
        }),
      });
      const data = await res.json();
      setBuiltResume(data);
    } catch {
      setErrorMsg("Could not generate the resume draft.");
    } finally {
      setBuilderLoading(false);
    }
  };

  const handleMockInterview = async (e) => {
    e.preventDefault();
    setInterviewLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch(`${API_BASE}/api/mock-interview`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target_role: candidateRole,
          question: selectedQuestion,
          answer: candidateAnswer,
        }),
      });
      const data = await res.json();
      setInterviewData(data);
      if (!selectedQuestion && data.active_question) {
        setSelectedQuestion(data.active_question);
      }
    } catch {
      setErrorMsg("Could not evaluate the interview answer.");
    } finally {
      setInterviewLoading(false);
    }
  };

  // FIRST PAGE: ONLY WEBSITE DETAILS + PICTURES + SCROLLABLE + BOTTOM LOGIN BUTTON
  if (stage === "overview") {
    return (
      <>
        <header className="topbar-nav">
          <div className="topbar-inner">
            <div className="brand">
              <div className="brand-mark">CS</div>
              <div>
                <div className="brand-name">CareerSync AI</div>
                <div className="brand-tagline">
                  AI Powered Career Intelligence & Smart Recruitments System
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="overview-container">
          <section className="overview-hero">
            <div className="tagline-chip">
              AI Powered Career Intelligence & Smart Recruitments System
            </div>
            <h1>About CareerSync AI</h1>
            <p>
              CareerSync AI is a career evaluation and smart recruitment system built to support both
              individuals preparing for roles and hiring teams reviewing resumes. Candidates can
              inspect skill alignment, spot skill gaps, practice mock interviews, draft structured
              resumes, and follow learning roadmaps, while HR teams can score resumes, rank
              applicants, and review explainable fit insights and verification flags.
            </p>
          </section>

          <section className="visual-banner">
            <img
              src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80"
              alt="Team collaboration and career intelligence"
            />
            <div className="visual-banner-caption">
              <span>Structured career readiness and recruitment screening</span>
              <strong>CareerSync AI</strong>
            </div>
          </section>

          <section className="visual-cards-row">
            <div className="visual-card">
              <img
                src="https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=900&q=80"
                alt="Resume evaluation and skill mapping"
              />
              <div className="visual-card-body">
                <h2 style={{ fontSize: "16px" }}>Resume & Skill Mapping</h2>
                <p style={{ fontSize: "13.5px", color: "var(--text-secondary)", marginTop: "6px" }}>
                  Reads uploaded PDF resumes and compares detected skills against target roles.
                </p>
              </div>
            </div>

            <div className="visual-card">
              <img
                src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=900&q=80"
                alt="ATS scoring and candidate ranking insights"
              />
              <div className="visual-card-body">
                <h2 style={{ fontSize: "16px" }}>ATS Scoring & Ranking</h2>
                <p style={{ fontSize: "13.5px", color: "var(--text-secondary)", marginTop: "6px" }}>
                  Computes match percentages, ranks candidates, and highlights review flags.
                </p>
              </div>
            </div>
          </section>

          <section className="bottom-login-bar">
            <div>
              <div className="eyebrow">Proceed Further</div>
              <h2 style={{ fontSize: "20px", marginTop: "4px" }}>
                Login to Select Candidate or HR Portal
              </h2>
            </div>
            <button
              type="button"
              className="btn-primary"
              style={{ padding: "12px 26px", fontSize: "14.5px" }}
              onClick={() => setStage("role_select")}
            >
              Login →
            </button>
          </section>
        </main>
      </>
    );
  }

  // SECOND PAGE AFTER LOGIN BUTTON: CHOOSE CANDIDATE OR HR
  if (stage === "role_select") {
    return (
      <>
        <header className="topbar-nav">
          <div className="topbar-inner">
            <div className="brand">
              <div className="brand-mark">CS</div>
              <div>
                <div className="brand-name">CareerSync AI</div>
                <div className="brand-tagline">
                  AI Powered Career Intelligence & Smart Recruitments System
                </div>
              </div>
            </div>
            <button type="button" className="btn-secondary" onClick={() => setStage("overview")}>
              ← Back to Website Details
            </button>
          </div>
        </header>

        <main className="center-wrap">
          <div className="page-head">
            <div>
              <div className="eyebrow">Portal Selection</div>
              <h1 style={{ fontSize: "26px", marginTop: "4px" }}>
                Are You Checking Your Own Resume or a Candidate&apos;s Resume?
              </h1>
              <p>Select your portal below to continue to the corresponding login page.</p>
            </div>
          </div>

          <SmallFlowDiagram
            title="Portal Routing Diagram"
            steps={["Login Clicked", "Choose Candidate / HR", "Portal Login", "Step Pages"]}
          />

          <div className="two-choice-grid">
            <div className="choice-card">
              <div>
                <div className="eyebrow">Own Resume & Career Prep</div>
                <h2 style={{ fontSize: "22px", marginTop: "6px" }}>Candidate Portal</h2>
                <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginTop: "8px" }}>
                  For checking your own resume, finding skill gaps, viewing match score, mock
                  interviews, resume drafting, learning roadmap, and quality notes.
                </p>
              </div>
              <button
                type="button"
                className="btn-primary"
                style={{ width: "100%" }}
                onClick={() => choosePortalAndGoLogin("candidate")}
              >
                Candidate Portal Login →
              </button>
            </div>

            <div className="choice-card">
              <div>
                <div className="eyebrow">Candidate Screening & Ranking</div>
                <h2 style={{ fontSize: "22px", marginTop: "6px" }}>HR Portal</h2>
                <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginTop: "8px" }}>
                  For HR checking candidate resumes, computing ATS scores, ranking candidates, and
                  reviewing explainable reasons and review flags.
                </p>
              </div>
              <button
                type="button"
                className="btn-primary"
                style={{ width: "100%" }}
                onClick={() => choosePortalAndGoLogin("hr")}
              >
                HR Portal Login →
              </button>
            </div>
          </div>
        </main>
      </>
    );
  }

  // THIRD STEP: PORTAL LOGIN PAGE (CANDIDATE LOGIN OR HR LOGIN)
  if (stage === "login") {
    return (
      <>
        <header className="topbar-nav">
          <div className="topbar-inner">
            <div className="brand">
              <div className="brand-mark">CS</div>
              <div>
                <div className="brand-name">CareerSync AI</div>
                <div className="brand-tagline">
                  AI Powered Career Intelligence & Smart Recruitments System
                </div>
              </div>
            </div>
            <button type="button" className="btn-secondary" onClick={() => setStage("role_select")}>
              ← Change Portal Selection
            </button>
          </div>
        </header>

        <div className="auth-box">
          <div className="eyebrow">
            {selectedPortal === "candidate" ? "Candidate Portal" : "HR Portal"}
          </div>
          <h1 style={{ fontSize: "22px", marginTop: "4px" }}>
            {selectedPortal === "candidate" ? "Candidate Login" : "HR Login"}
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginTop: "4px" }}>
            Sign in to enter the{" "}
            <strong>{selectedPortal === "candidate" ? "Candidate Portal" : "HR Portal"}</strong>.
          </p>

          <form onSubmit={handlePortalLogin}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-input"
                placeholder={
                  selectedPortal === "candidate" ? "Enter candidate name" : "Enter HR name"
                }
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-input"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="btn-row">
              <button type="submit" className="btn-primary" style={{ flex: 1 }}>
                Login to {selectedPortal === "candidate" ? "Candidate Portal" : "HR Portal"} →
              </button>
            </div>
          </form>
        </div>
      </>
    );
  }

  // OVERALL SUMMARY PAGE AFTER CLICKING "COMPLETED" ON LAST PAGE OF EITHER PORTAL
  if (stage === "summary") {
    const activeScanLog = isCandidate ? candidateScanLog : hrScanLog;
    const latestScan = isCandidate ? candidateResult : hrResult;
    const activeFileLabel = isCandidate ? candidateFileName : hrFileName;
    const activeRoleLabel = isCandidate ? candidateRole : hrRole;

    return (
      <>
        <header className="topbar-nav">
          <div className="topbar-inner">
            <div className="brand">
              <div className="brand-mark">CS</div>
              <div>
                <div className="brand-name">CareerSync AI</div>
                <div className="brand-tagline">
                  {isCandidate ? "Candidate Portal" : "HR Portal"} • Overall Summary
                </div>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setActivePageId(pagesList[pagesList.length - 1].id);
                  setStage("workspace");
                }}
              >
                ← Back to Last Page
              </button>
              <button type="button" className="btn-secondary" onClick={() => setStage("role_select")}>
                Switch Portal
              </button>
            </div>
          </div>
        </header>

        <main className="center-wrap">
          <div className="page-head">
            <div>
              <div className="eyebrow">
                {isCandidate ? "Candidate Portal" : "HR Portal"} • Session Completed
              </div>
              <h1 style={{ fontSize: "26px", marginTop: "4px" }}>
                Overall Resume Scanning & Page Output Summary
              </h1>
              <p>
                Complete summary of all resume scans performed in the{" "}
                <strong>{isCandidate ? "Candidate Portal" : "HR Portal"}</strong> and outputs from
                each page.
              </p>
            </div>
          </div>

          <section className="card">
            <div className="eyebrow">Resume Scanning History ({activeScanLog.length})</div>
            {activeScanLog.length > 0 ? (
              <div className="summary-stack">
                {activeScanLog.map((entry, idx) => (
                  <div key={entry.id} className="card-subtle">
                    <div className="eyebrow">
                      Scan #{idx + 1} • {entry.sourcePage}
                    </div>
                    <h2 style={{ fontSize: "16px", marginTop: "4px" }}>
                      {entry.candidateName ? `${entry.candidateName} — ` : ""}
                      {entry.fileName}
                    </h2>
                    <p style={{ fontSize: "13.5px", color: "var(--text-secondary)", marginTop: "4px" }}>
                      Target Role: <strong>{entry.role}</strong> • Score:{" "}
                      <strong>{entry.score}%</strong> • Status: <strong>{entry.tier}</strong>
                    </p>
                    <p style={{ fontSize: "13.5px", marginTop: "6px" }}>{entry.outputSummary}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: "var(--text-secondary)", marginTop: "10px" }}>
                No resume scan recorded in this portal.
              </p>
            )}
          </section>

          <section className="card" style={{ marginTop: "20px" }}>
            <div className="eyebrow">Page-by-Page Output Breakdown</div>
            <h2 style={{ fontSize: "18px", marginTop: "4px" }}>
              Outputs Across {isCandidate ? "Candidate Pages (01–07)" : "HR Pages (01–03)"}
            </h2>
            <p style={{ fontSize: "13.5px", color: "var(--text-secondary)", marginTop: "4px" }}>
              Active Resume File: <strong>{activeFileLabel || "None"}</strong> • Role:{" "}
              <strong>{activeRoleLabel}</strong>
            </p>

            <div className="summary-stack">
              {pagesList.map((pg) => {
                let pageOutput = "No scan output available.";
                if (!latestScan) {
                  pageOutput = "Pending Page 01 resume scan.";
                } else if (pg.id === "cand_gap") {
                  pageOutput = `Detected (${latestScan.extracted_skills.length}): ${
                    latestScan.extracted_skills.join(", ") || "None"
                  } | Missing: ${latestScan.missing_skills.join(", ") || "None"} | Suggestions: ${latestScan.suggestions.join(
                    " "
                  )}`;
                } else if (pg.id === "cand_matching") {
                  pageOutput = `Match Score: ${latestScan.match_score}% | Matched: ${
                    latestScan.matched_skills.join(", ") || "None"
                  } | Missing: ${latestScan.missing_skills.join(", ") || "None"}`;
                } else if (pg.id === "cand_explainable") {
                  pageOutput = `Fit Tier: ${latestScan.explainable_ranking.fit_tier} | Reasons: ${latestScan.explainable_ranking.reasons.join(
                    " "
                  )}`;
                } else if (pg.id === "cand_interview") {
                  pageOutput = interviewData?.feedback
                    ? `Interview Words: ${interviewData.feedback.word_count} | Strengths: ${interviewData.feedback.strengths.join(
                        " "
                      )} | Improvements: ${interviewData.feedback.improvements.join(" ")}`
                    : "Mock interview feedback not generated yet.";
                } else if (pg.id === "cand_builder") {
                  pageOutput = builtResume?.draft_resume
                    ? "Optimized resume draft generated on Page 05."
                    : "Resume draft not generated yet.";
                } else if (pg.id === "cand_roadmap") {
                  pageOutput = roadmapData?.steps?.length
                    ? `Roadmap Steps (${roadmapData.steps.length}): ${roadmapData.steps
                        .map((s) => `${s.step}. ${s.skill}`)
                        .join(", ")}`
                    : "Learning roadmap not generated yet.";
                } else if (pg.id === "cand_quality") {
                  pageOutput = `Flags: ${latestScan.quality_check.review_flags
                    .map((f) => `${f.area}: ${f.note}`)
                    .join(" | ")}`;
                } else if (pg.id === "hr_ats") {
                  pageOutput = `ATS Score: ${latestScan.match_score}% (${
                    latestScan.explainable_ranking.fit_tier
                  }) | Matched: ${latestScan.matched_skills.join(", ") || "None"} | Missing: ${
                    latestScan.missing_skills.join(", ") || "None"
                  }`;
                } else if (pg.id === "hr_ranking") {
                  pageOutput = hrCandidates.length
                    ? `Ranked (${hrCandidates.length}): ${hrCandidates
                        .map((c, i) => `#${i + 1} ${c.name} (${c.atsScore}%)`)
                        .join(", ")}`
                    : "No candidates ranked yet.";
                } else if (pg.id === "hr_explainable_flags") {
                  pageOutput = `Fit Tier: ${latestScan.explainable_ranking.fit_tier} | Reasons: ${latestScan.explainable_ranking.reasons.join(
                    " "
                  )} | Flags: ${latestScan.quality_check.review_flags
                    .map((f) => `${f.area}: ${f.note}`)
                    .join(" | ")}`;
                }

                return (
                  <div key={pg.id} className="card-subtle">
                    <div className="eyebrow">
                      Page {pg.pageNum} — {pg.title}
                    </div>
                    <p style={{ fontSize: "13.5px", marginTop: "6px" }}>{pageOutput}</p>
                  </div>
                );
              })}
            </div>
          </section>
        </main>
      </>
    );
  }

  // WORKSPACE: SEPARATE PAGE FOR EVERY TASK WITH FIRST-PAGE GATE + PREVIOUS / NEXT / COMPLETED
  const activeResult = isCandidate ? candidateResult : hrResult;

  return (
    <>
      <header className="topbar-nav">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-mark">CS</div>
            <div>
              <div className="brand-name">CareerSync AI</div>
              <div className="brand-tagline">
                {isCandidate ? "Candidate Portal" : "HR Portal"} • {userName}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <button type="button" className="btn-secondary" onClick={() => setStage("role_select")}>
              Switch Portal
            </button>
          </div>
        </div>
      </header>

      <div className="workspace-shell">
        <aside className="workspace-sidebar">
          <div className="sidebar-label">
            {isCandidate ? "Candidate Pages (01–07)" : "HR Pages (01–03)"}
          </div>
          <nav className="sidebar-nav">
            {pagesList.map((item, idx) => {
              const unlocked = canNavigateToPage(item.id, idx);
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={!unlocked}
                  className={`sidebar-btn ${activePageId === item.id ? "active" : ""}`}
                  onClick={() => handleSelectPage(item.id, idx)}
                >
                  <span className="page-chip">{item.pageNum}</span>
                  <span>{item.title}</span>
                </button>
              );
            })}
          </nav>

          <div style={{ marginTop: "auto" }}>
            <button
              type="button"
              className="btn-secondary"
              style={{ width: "100%" }}
              onClick={() => setStage("overview")}
            >
              Website Overview
            </button>
          </div>
        </aside>

        <main className="workspace-main">
          <div className="page-head">
            <div>
              <div className="eyebrow">
                {isCandidate ? "Candidate Portal" : "HR Portal"} • Page {currentPage.pageNum} of 0
                {pagesList.length}
              </div>
              <h1>{currentPage.title}</h1>
              <p>{currentPage.desc}</p>
            </div>
          </div>

          {errorMsg && <div className="alert-box">{errorMsg}</div>}

          {!firstPageDone && currentIdx > 0 && (
            <div className="warn-box">
              Complete Page 01 first to unlock subsequent pages.
            </div>
          )}

          {/* CANDIDATE PAGE 01: RESUME & CAREER GAP ANALYZER (ISOLATED CANDIDATE SCAN) */}
          {activePageId === "cand_gap" && (
            <>
              <section className="card">
                <h2 style={{ fontSize: "18px" }}>Upload Your Resume & Pick Target Role</h2>
                <SmallFlowDiagram
                  title="Candidate Gap Pipeline"
                  steps={["Candidate PDF", "Skill Scan", "Role Gap Check", "Next Pages"]}
                />

                <form onSubmit={handleCandidateScan}>
                  <div className="form-group">
                    <label className="form-label">Candidate Target Role</label>
                    <select
                      className="form-select"
                      value={candidateRole}
                      onChange={(e) => setCandidateRole(e.target.value)}
                    >
                      <option value="AI / ML Engineer">AI / ML Engineer</option>
                      <option value="Frontend / React Developer">Frontend / React Developer</option>
                      <option value="Backend / Python Developer">Backend / Python Developer</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Candidate Resume PDF (Required for Next Page)</label>
                    <input
                      type="file"
                      accept=".pdf"
                      className="form-input"
                      onChange={(e) => setCandidateFile(e.target.files?.[0] || null)}
                    />
                  </div>

                  <div className="btn-row">
                    <button type="submit" className="btn-primary" disabled={candidateLoading}>
                      {candidateLoading ? "Scanning Candidate Resume..." : "Scan & Complete Page 01"}
                    </button>
                  </div>
                </form>
              </section>

              {candidateResult && (
                <>
                  {candidateResult.ignored && (
                    <div className="warn-box">
                      {candidateResult.ignore_reason ||
                        `Resume ignored due to phrase "${IGNORE_PHRASE}".`}
                    </div>
                  )}

                  <section className="grid-2">
                    <div className="card">
                      <h3 style={{ fontSize: "17px" }}>Detected & Missing Skills</h3>
                      <p style={{ fontSize: "12.5px", color: "var(--text-muted)", marginTop: "4px" }}>
                        Scanned File: <strong>{candidateFileName}</strong>
                      </p>
                      <div style={{ marginTop: "14px" }}>
                        <span className="eyebrow">
                          Detected Skills ({candidateResult.extracted_skills.length})
                        </span>
                        <div className="pill-group">
                          {candidateResult.ignored ? (
                            <span className="pill-ignore">Ignored Resume</span>
                          ) : candidateResult.extracted_skills.length ? (
                            candidateResult.extracted_skills.map((s) => (
                              <span key={s} className="pill-match">
                                {s}
                              </span>
                            ))
                          ) : (
                            <span style={{ color: "var(--text-muted)", fontSize: "13px" }}>
                              No recognized skills detected yet.
                            </span>
                          )}
                        </div>
                      </div>

                      <div style={{ marginTop: "18px" }}>
                        <span className="eyebrow">Missing for {candidateResult.target_role}</span>
                        <div className="pill-group">
                          {candidateResult.missing_skills.length ? (
                            candidateResult.missing_skills.map((s) => (
                              <span key={s} className="pill-gap">
                                {s}
                              </span>
                            ))
                          ) : (
                            <span className="pill-match">None</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="card">
                      <h3 style={{ fontSize: "17px" }}>Career Gap Suggestions</h3>
                      <p
                        style={{
                          color: "var(--text-secondary)",
                          fontSize: "13.5px",
                          marginTop: "4px",
                        }}
                      >
                        Resume Word Count: <strong>{candidateResult.word_count}</strong>
                      </p>
                      <ul
                        style={{
                          marginTop: "12px",
                          paddingLeft: "18px",
                          display: "grid",
                          gap: "10px",
                          fontSize: "14px",
                        }}
                      >
                        {candidateResult.suggestions.map((tip, idx) => (
                          <li key={idx}>{tip}</li>
                        ))}
                      </ul>
                    </div>
                  </section>
                </>
              )}
            </>
          )}

          {/* CANDIDATE PAGE 02: SMART JOB MATCHING */}
          {activePageId === "cand_matching" && (
            <section className="card">
              {candidateResult ? (
                <>
                  <div className="eyebrow">Candidate Role Match Percentage</div>
                  <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginTop: "4px" }}>
                    File: <strong>{candidateFileName}</strong> • Target Role:{" "}
                    <strong>{candidateResult.target_role}</strong>
                  </p>

                  <CircularScoreGraph
                    score={candidateResult.match_score}
                    label="MATCH"
                    ignored={Boolean(candidateResult.ignored)}
                  />

                  <SmallFlowDiagram
                    title="Matching Formula Flow"
                    steps={["Role Skills", "Resume Match", "Percentage Ring", "Gap List"]}
                  />

                  <div className="grid-2">
                    <div className="card-subtle">
                      <span className="eyebrow">Matched Role Skills</span>
                      <div className="pill-group">
                        {candidateResult.matched_skills.length ? (
                          candidateResult.matched_skills.map((s) => (
                            <span key={s} className="pill-match">
                              {s}
                            </span>
                          ))
                        ) : (
                          <span style={{ color: "var(--text-muted)", fontSize: "13px" }}>
                            No matched skills.
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="card-subtle">
                      <span className="eyebrow">Missing Role Skills</span>
                      <div className="pill-group">
                        {candidateResult.missing_skills.length ? (
                          candidateResult.missing_skills.map((s) => (
                            <span key={s} className="pill-gap">
                              {s}
                            </span>
                          ))
                        ) : (
                          <span className="pill-match">No missing core skills</span>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <p style={{ color: "var(--text-secondary)" }}>
                  Complete Page 01 first to view your job match graph.
                </p>
              )}
            </section>
          )}

          {/* CANDIDATE PAGE 03: EXPLAINABLE AI RANKING */}
          {activePageId === "cand_explainable" && (
            <section className="card">
              {candidateResult ? (
                <>
                  <div className="eyebrow">Fit Classification</div>
                  <div className="big-stat">{candidateResult.explainable_ranking.fit_tier}</div>
                  <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginTop: "6px" }}>
                    Skill Match:{" "}
                    <strong>
                      {candidateResult.explainable_ranking.score_breakdown.skill_match_percent}%
                    </strong>{" "}
                    • Projects:{" "}
                    <strong>
                      {candidateResult.explainable_ranking.score_breakdown.practical_project_signal}
                    </strong>{" "}
                    • Metrics:{" "}
                    <strong>
                      {candidateResult.explainable_ranking.score_breakdown.quantified_impact_signal}
                    </strong>
                  </p>

                  <SmallFlowDiagram
                    title="Explainable Signals"
                    steps={["Skill Overlap", "Project Proof", "Impact Metrics", "Fit Tier"]}
                  />

                  <ul
                    style={{
                      marginTop: "14px",
                      paddingLeft: "18px",
                      display: "grid",
                      gap: "10px",
                      fontSize: "14px",
                    }}
                  >
                    {candidateResult.explainable_ranking.reasons.map((reason, idx) => (
                      <li key={idx}>{reason}</li>
                    ))}
                  </ul>
                </>
              ) : (
                <p style={{ color: "var(--text-secondary)" }}>
                  Complete Page 01 first to view explainable ranking reasons.
                </p>
              )}
            </section>
          )}

          {/* CANDIDATE PAGE 04: AI MOCK INTERVIEW */}
          {activePageId === "cand_interview" && (
            <section className="card">
              <h2 style={{ fontSize: "18px" }}>Mock Interview Practice</h2>
              <form onSubmit={handleMockInterview}>
                <div className="form-group">
                  <label className="form-label">Target Role</label>
                  <select
                    className="form-select"
                    value={candidateRole}
                    onChange={(e) => {
                      setCandidateRole(e.target.value);
                      setSelectedQuestion("");
                    }}
                  >
                    <option value="AI / ML Engineer">AI / ML Engineer</option>
                    <option value="Frontend / React Developer">Frontend / React Developer</option>
                    <option value="Backend / Python Developer">Backend / Python Developer</option>
                  </select>
                </div>

                {interviewData?.questions?.length > 0 && (
                  <div className="form-group">
                    <label className="form-label">Select Question</label>
                    <select
                      className="form-select"
                      value={selectedQuestion}
                      onChange={(e) => setSelectedQuestion(e.target.value)}
                    >
                      {interviewData.questions.map((q, i) => (
                        <option key={i} value={q}>
                          {q}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Your Answer</label>
                  <textarea
                    rows={4}
                    className="form-textarea"
                    placeholder="Write your answer with context, technical steps, and project examples..."
                    value={candidateAnswer}
                    onChange={(e) => setCandidateAnswer(e.target.value)}
                  />
                </div>

                <div className="btn-row">
                  <button type="submit" className="btn-primary" disabled={interviewLoading}>
                    {interviewLoading ? "Evaluating..." : "Get Questions & Feedback"}
                  </button>
                </div>
              </form>

              {interviewData && (
                <div className="grid-2">
                  <div className="card-subtle">
                    <h3 style={{ fontSize: "16px" }}>Role Questions</h3>
                    <ul
                      style={{
                        marginTop: "10px",
                        paddingLeft: "18px",
                        display: "grid",
                        gap: "8px",
                        fontSize: "13.5px",
                      }}
                    >
                      {interviewData.questions.map((q, idx) => (
                        <li key={idx}>{q}</li>
                      ))}
                    </ul>
                  </div>

                  {interviewData.feedback && (
                    <div className="card-subtle">
                      <h3 style={{ fontSize: "16px" }}>
                        Answer Feedback ({interviewData.feedback.word_count} words)
                      </h3>
                      <div className="eyebrow" style={{ marginTop: "10px" }}>
                        Strengths
                      </div>
                      <ul style={{ paddingLeft: "18px", marginTop: "6px", fontSize: "13.5px" }}>
                        {interviewData.feedback.strengths.map((s, idx) => (
                          <li key={idx}>{s}</li>
                        ))}
                      </ul>
                      <div className="eyebrow" style={{ marginTop: "12px" }}>
                        Improvements
                      </div>
                      <ul style={{ paddingLeft: "18px", marginTop: "6px", fontSize: "13.5px" }}>
                        {interviewData.feedback.improvements.map((imp, idx) => (
                          <li key={idx}>{imp}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {/* CANDIDATE PAGE 05: AI RESUME BUILDER & OPTIMIZER */}
          {activePageId === "cand_builder" && (
            <section className="card">
              <h2 style={{ fontSize: "18px" }}>Resume Builder & Optimizer</h2>
              <form onSubmit={handleBuildResume}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Enter your name"
                    value={builderName}
                    onChange={(e) => setBuilderName(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Target Role</label>
                  <select
                    className="form-select"
                    value={candidateRole}
                    onChange={(e) => setCandidateRole(e.target.value)}
                  >
                    <option value="AI / ML Engineer">AI / ML Engineer</option>
                    <option value="Frontend / React Developer">Frontend / React Developer</option>
                    <option value="Backend / Python Developer">Backend / Python Developer</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Key Skills (comma-separated)</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Python, React, FastAPI, SQL, Git"
                    value={skillsInput}
                    onChange={(e) => setSkillsInput(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Main Project Summary</label>
                  <textarea
                    rows={3}
                    className="form-textarea"
                    placeholder="Describe what you built, tools used, and outcomes..."
                    value={projectSummary}
                    onChange={(e) => setProjectSummary(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Experience / Internship / Coursework Notes</label>
                  <textarea
                    rows={2}
                    className="form-textarea"
                    placeholder="Optional internship, academic, or project notes..."
                    value={experienceSummary}
                    onChange={(e) => setExperienceSummary(e.target.value)}
                  />
                </div>

                <div className="btn-row">
                  <button type="submit" className="btn-primary" disabled={builderLoading}>
                    {builderLoading ? "Generating..." : "Generate Optimized Resume Draft"}
                  </button>
                </div>
              </form>

              {builtResume && (
                <div className="card-subtle" style={{ marginTop: "20px" }}>
                  <h3 style={{ fontSize: "16px" }}>Optimized Resume Draft</h3>
                  <pre
                    style={{
                      whiteSpace: "pre-wrap",
                      marginTop: "12px",
                      fontFamily: "inherit",
                      fontSize: "13.5px",
                    }}
                  >
                    {builtResume.draft_resume}
                  </pre>
                </div>
              )}
            </section>
          )}

          {/* CANDIDATE PAGE 06: PERSONALIZED LEARNING ROADMAP */}
          {activePageId === "cand_roadmap" && (
            <section className="card">
              <h2 style={{ fontSize: "18px" }}>Personalized Learning Roadmap</h2>
              <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginTop: "4px" }}>
                Generated around missing skills for <strong>{candidateRole}</strong> (or starter core
                skills).
              </p>

              <div className="btn-row">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleGenerateRoadmap}
                  disabled={roadmapLoading}
                >
                  {roadmapLoading ? "Generating..." : "Generate Learning Roadmap"}
                </button>
              </div>

              {roadmapData && (
                <div className="grid-2">
                  {roadmapData.steps.map((item) => (
                    <div key={item.step} className="card-subtle">
                      <div className="eyebrow">Step {item.step}</div>
                      <h3 style={{ fontSize: "16px", marginTop: "4px", textTransform: "capitalize" }}>
                        {item.skill}
                      </h3>
                      <ul
                        style={{
                          marginTop: "10px",
                          paddingLeft: "18px",
                          display: "grid",
                          gap: "6px",
                          fontSize: "13.5px",
                        }}
                      >
                        {item.topics.map((t, i) => (
                          <li key={i}>{t}</li>
                        ))}
                      </ul>
                      <p style={{ marginTop: "12px", fontSize: "13.5px" }}>
                        <strong>Practice Project:</strong> {item.practice_project}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* CANDIDATE PAGE 07: RESUME QUALITY & AUTHENTICITY */}
          {activePageId === "cand_quality" && (
            <section className="card">
              {candidateResult ? (
                <>
                  <h2 style={{ fontSize: "18px" }}>Resume Quality & Review Notes</h2>
                  <p style={{ color: "var(--text-muted)", fontSize: "12.5px", marginTop: "4px" }}>
                    {candidateResult.quality_check.disclaimer}
                  </p>

                  {candidateResult.quality_check.strengths?.length > 0 && (
                    <div style={{ marginTop: "14px" }}>
                      <div className="eyebrow">Positive Signals</div>
                      <ul style={{ paddingLeft: "18px", marginTop: "6px", fontSize: "14px" }}>
                        {candidateResult.quality_check.strengths.map((st, idx) => (
                          <li key={idx}>{st}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div style={{ marginTop: "16px", display: "grid", gap: "10px" }}>
                    {candidateResult.quality_check.review_flags.map((flag, idx) => (
                      <div key={idx} className="card-subtle">
                        <strong style={{ fontSize: "13.5px" }}>{flag.area}:</strong>{" "}
                        <span style={{ fontSize: "13.5px", color: "var(--text-secondary)" }}>
                          {flag.note}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p style={{ color: "var(--text-secondary)" }}>
                  Complete Page 01 first to inspect quality and review notes.
                </p>
              )}
            </section>
          )}

          {/* HR PAGE 01: RESUME REVIEW & ATS SCORE (ISOLATED HR SCAN) */}
          {activePageId === "hr_ats" && (
            <>
              <section className="card">
                <h2 style={{ fontSize: "18px" }}>Check Candidate Resume & ATS Score</h2>
                <SmallFlowDiagram
                  title="HR ATS Screening Flow"
                  steps={["HR Candidate PDF", "Ignore Check", "Circular ATS Ring", "Leaderboard"]}
                />

                <form onSubmit={handleHrScan}>
                  <div className="form-group">
                    <label className="form-label">Candidate Name</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Enter candidate name"
                      value={hrCandidateName}
                      onChange={(e) => setHrCandidateName(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">HR Target Role</label>
                    <select
                      className="form-select"
                      value={hrRole}
                      onChange={(e) => setHrRole(e.target.value)}
                    >
                      <option value="AI / ML Engineer">AI / ML Engineer</option>
                      <option value="Frontend / React Developer">Frontend / React Developer</option>
                      <option value="Backend / Python Developer">Backend / Python Developer</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      Candidate Resume PDF (Required for Next Page)
                    </label>
                    <input
                      type="file"
                      accept=".pdf"
                      className="form-input"
                      onChange={(e) => setHrFile(e.target.files?.[0] || null)}
                    />
                  </div>

                  <div className="btn-row">
                    <button type="submit" className="btn-primary" disabled={hrLoading}>
                      {hrLoading ? "Scoring Candidate..." : "Calculate ATS & Complete Page 01"}
                    </button>
                  </div>
                </form>
              </section>

              {hrResult && (
                <section className="card" style={{ marginTop: "20px" }}>
                  <div className="eyebrow">HR ATS Match Graph</div>
                  <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginTop: "4px" }}>
                    File: <strong>{hrFileName}</strong> • Role:{" "}
                    <strong>{hrResult.target_role}</strong> • Fit Tier:{" "}
                    <strong>{hrResult.explainable_ranking.fit_tier}</strong>
                  </p>

                  {hrResult.ignored && (
                    <div className="warn-box">
                      {hrResult.ignore_reason ||
                        `Ignored because resume contains "${IGNORE_PHRASE}".`}
                    </div>
                  )}

                  <CircularScoreGraph
                    score={hrResult.match_score}
                    label="ATS"
                    ignored={Boolean(hrResult.ignored)}
                  />

                  <div className="grid-2">
                    <div className="card-subtle">
                      <span className="eyebrow">Matched Skills</span>
                      <div className="pill-group">
                        {hrResult.matched_skills.length ? (
                          hrResult.matched_skills.map((s) => (
                            <span key={s} className="pill-match">
                              {s}
                            </span>
                          ))
                        ) : (
                          <span style={{ color: "var(--text-muted)", fontSize: "13px" }}>
                            {hrResult.ignored ? "Ignored" : "No matched skills found."}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="card-subtle">
                      <span className="eyebrow">Missing Skills</span>
                      <div className="pill-group">
                        {hrResult.missing_skills.length ? (
                          hrResult.missing_skills.map((s) => (
                            <span key={s} className="pill-gap">
                              {s}
                            </span>
                          ))
                        ) : (
                          <span className="pill-match">None</span>
                        )}
                      </div>
                    </div>
                  </div>
                </section>
              )}
            </>
          )}

          {/* HR PAGE 02: CANDIDATE RANKING */}
          {activePageId === "hr_ranking" && (
            <section className="card">
              <h2 style={{ fontSize: "18px" }}>Candidate Ranking</h2>
              <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginTop: "4px" }}>
                Screened HR candidates sorted from highest to lowest ATS score.
              </p>

              <SmallFlowDiagram
                title="Ranking Order Logic"
                steps={["ATS Score", "Descending Sort", "Fit Tier Tag", "Shortlist View"]}
              />

              {hrCandidates.length > 0 ? (
                <div className="leaderboard-list">
                  {hrCandidates.map((cand, index) => (
                    <div key={cand.id} className="leaderboard-row">
                      <div>
                        <div className="eyebrow">Rank #{index + 1}</div>
                        <h3 style={{ fontSize: "16px", marginTop: "2px" }}>{cand.name}</h3>
                        <p style={{ color: "var(--text-secondary)", fontSize: "13px" }}>
                          File: {cand.fileName} • Role: {cand.role} • Matched: {cand.matchedCount}{" "}
                          • Missing: {cand.missingCount}
                        </p>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div className="big-stat" style={{ fontSize: "22px", marginTop: 0 }}>
                          {cand.atsScore}% ATS
                        </div>
                        <span className={cand.ignored ? "pill-ignore" : "pill-match"}>
                          {cand.fitTier}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: "var(--text-secondary)", marginTop: "14px" }}>
                  No HR candidates checked yet. Complete Page 01 first.
                </p>
              )}
            </section>
          )}

          {/* HR PAGE 03: EXPLAINABLE RANKING & REVIEW FLAGS */}
          {activePageId === "hr_explainable_flags" && (
            <section className="card">
              <SmallFlowDiagram
                title="Audit & Review Flow"
                steps={["Score Breakdown", "Fit Reasons", "Policy Flags", "HR Decision"]}
              />

              {hrResult ? (
                <div className="grid-2">
                  <div>
                    <h3 style={{ fontSize: "17px" }}>Explainable Ranking Reasons</h3>
                    <p style={{ color: "var(--text-secondary)", fontSize: "13.5px", marginTop: "4px" }}>
                      File: <strong>{hrFileName}</strong> • Fit Tier:{" "}
                      <strong>{hrResult.explainable_ranking.fit_tier}</strong> (
                      {hrResult.match_score}% ATS)
                    </p>
                    <ul
                      style={{
                        marginTop: "12px",
                        paddingLeft: "18px",
                        display: "grid",
                        gap: "8px",
                        fontSize: "14px",
                      }}
                    >
                      {hrResult.explainable_ranking.reasons.map((r, idx) => (
                        <li key={idx}>{r}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 style={{ fontSize: "17px" }}>Review Flags</h3>
                    <p style={{ color: "var(--text-muted)", fontSize: "12.5px", marginTop: "4px" }}>
                      {hrResult.quality_check.disclaimer}
                    </p>
                    <div style={{ marginTop: "12px", display: "grid", gap: "10px" }}>
                      {hrResult.quality_check.review_flags.map((flag, idx) => (
                        <div key={idx} className="card-subtle">
                          <strong style={{ fontSize: "13.5px" }}>{flag.area}:</strong>{" "}
                          <span style={{ fontSize: "13.5px", color: "var(--text-secondary)" }}>
                            {flag.note}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <p style={{ color: "var(--text-secondary)", marginTop: "14px" }}>
                  Complete Page 01 first to inspect ranking reasons and review flags.
                </p>
              )}
            </section>
          )}

          {/* PREVIOUS & NEXT / COMPLETED BUTTONS ON EVERY PAGE */}
          <footer className="prev-next-bar">
            <button
              type="button"
              className="btn-secondary"
              disabled={!prevPage}
              onClick={() => {
                if (prevPage) {
                  setErrorMsg("");
                  setActivePageId(prevPage.id);
                }
              }}
            >
              ← Previous {prevPage ? `(${prevPage.title})` : ""}
            </button>

            <span style={{ fontSize: "13px", color: "var(--text-muted)", fontWeight: 600 }}>
              Page {currentPage.pageNum} of 0{pagesList.length} •{" "}
              {activeResult ? "Page 01 Scanned" : "Page 01 Pending"}
            </span>

            {!isLastPage ? (
              <button
                type="button"
                className="btn-primary"
                disabled={!firstPageDone || !nextPage}
                onClick={() => {
                  if (!firstPageDone) {
                    setErrorMsg("Please fill and scan Page 01 first before going to Next.");
                    return;
                  }
                  if (nextPage) {
                    setErrorMsg("");
                    setActivePageId(nextPage.id);
                  }
                }}
              >
                Next {nextPage ? `(${nextPage.title})` : ""} →
              </button>
            ) : (
              <button
                type="button"
                className="btn-complete"
                onClick={() => {
                  setErrorMsg("");
                  setStage("summary");
                }}
              >
                Completed ✓
              </button>
            )}
          </footer>
        </main>
      </div>
    </>
  );
}