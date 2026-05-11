import { useState, useMemo, useEffect, useCallback, createContext, useContext } from "react";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from "recharts";

// ─── PALETTE & THEME ──────────────────────────────────────────────────────────
const C = {
  navy: "#0f2744", navyMid: "#1e3a5f", navyLight: "#2d5282",
  orange: "#f97316", orangeLight: "#fed7aa",
  blue: "#1d4ed8", blueLight: "#dbeafe",
  green: "#059669", greenLight: "#d1fae5",
  red: "#dc2626", redLight: "#fee2e2",
  amber: "#d97706", amberLight: "#fef3c7",
  gray50: "#f9fafb", gray100: "#f3f4f6", gray200: "#e5e7eb",
  gray300: "#d1d5db", gray400: "#9ca3af", gray500: "#6b7280",
  gray700: "#374151", gray900: "#111827",
  white: "#ffffff",
};

// ─── DOMAIN DATA ──────────────────────────────────────────────────────────────
const PILLARS = [
  { id:"Neg",    name:"Estratégia & Negócio",     peso:0.15, meta:5,   bf:1,   tf:0,   of:0,   desc:"Avalia o alinhamento da produto com os objetivos estratégicos da organização." },
  { id:"Prod",   name:"Funcional & Produto",       peso:0.10, meta:4.5, bf:1,   tf:0,   of:0,   desc:"Foca na gestão do produto e na experiência do cliente." },
  { id:"Arq",   name:"Arquitetura & Integração",  peso:0.10, meta:4,   bf:0.2, tf:0.8, of:0,   desc:"Avalia a estrutura técnica da produto." },
  { id:"Eng",   name:"Engenharia",                peso:0.15, meta:4.5, bf:0,   tf:1,   of:0,   desc:"Refere-se à infraestrutura e capacidade técnica da solução." },
  { id:"Seg",   name:"Segurança & Compliance",    peso:0.15, meta:4.5, bf:0,   tf:0.5, of:0.5, desc:"Verifica práticas de segurança e conformidade regulatória." },
  { id:"Obs",   name:"Observabilidade & SRE",     peso:0.10, meta:4.5, bf:0,   tf:0.3, of:0.7, desc:"Avalia a capacidade de monitoramento e confiabilidade da produto." },
  { id:"IA",    name:"IA Readiness & Dados",      peso:0.14, meta:3.5, bf:0.2, tf:0.4, of:0.4, desc:"Foca na governança e qualidade dos dados e prontidão para IA." },
  { id:"DevOps",name:"Entrega & DevOps",          peso:0.07, meta:3,   bf:0,   tf:0.5, of:0.5, desc:"Avalia práticas de desenvolvimento e entrega contínua." },
  { id:"FinOps",name:"FinOps",                    peso:0.04, meta:2,   bf:0.2, tf:0.4, of:0.4, desc:"Foca na eficiência financeira da produto." },
];

const CRITERIA = [
  {id:"c1",  pid:"Neg",    text:"O produto possui metas de negócio (OKR) formalizadas e revisadas periodicamente."},
  {id:"c2",  pid:"Neg",    text:"Existe alinhamento entre a estratégia do produto e os OKRs da comunidade."},
  {id:"c3",  pid:"Neg",    text:"O roadmap (backlog) do produto é periodicamente validado com stakeholders de negócio."},
  {id:"c4",  pid:"Neg",    text:"Há indicadores de valor entregue (ex.: NPS, ROI, adoção, conversão)."},
  {id:"c5",  pid:"Neg",    text:"As capacidades do produto estão aderentes ao MEA (Modelo Estratégico de Arquitetura)."},
  {id:"c6",  pid:"Prod",   text:"As funcionalidades do produto são priorizadas com base em dados de uso e feedback de clientes."},
  {id:"c7",  pid:"Prod",   text:"Existe gestão ativa da jornada do cliente com mapeamento de pontos de dor."},
  {id:"c8",  pid:"Prod",   text:"O produto realiza testes de usabilidade com usuários reais."},
  {id:"c9",  pid:"Prod",   text:"Existe um mapeamento da necessidade e problema que se deseja resolver."},
  {id:"c10", pid:"Prod",   text:"Existe um Business Model Canvas (ou similar) que defina os limites do produto."},
  {id:"c11", pid:"Prod",   text:"O produto é preparado para lançar novas funcionalidades de forma ágil."},
  {id:"c12", pid:"Prod",   text:"O produto utiliza conceitos do JIP (Jeito Itaú de Produtar) para concepção das jornadas digitais."},
  {id:"c13", pid:"Arq",   text:"A arquitetura do produto está documentada e atualizada em repositório acessível."},
  {id:"c14", pid:"Arq",   text:"A arquitetura do produto possui domínios e contextos bem definidos."},
  {id:"c15", pid:"Arq",   text:"O produto prioriza reúso como abordagem em sua solução (ex.: Building Block, North Star)."},
  {id:"c16", pid:"Arq",   text:"As dependências externas são analisadas para evitar alto acoplamento."},
  {id:"c17", pid:"Arq",   text:"O produto adota práticas e faz uso dos artefatos de ArchOps (ADRs, iSDRs, Arquitetura de Referência)."},
  {id:"c18", pid:"Arq",   text:"As APIs e integrações do produto seguem os critérios mais recentes da governança corporativa."},
  {id:"c19", pid:"Eng",   text:"O produto é preparado para escalar automaticamente, respondendo à oscilações de uso."},
  {id:"c20", pid:"Eng",   text:"O produto atende aos critérios de disponibilidade de acordo com a criticidade do negócio."},
  {id:"c21", pid:"Eng",   text:"A infraestrutura do produto é provisionada via IaC (Infrastructure as Code)."},
  {id:"c22", pid:"Eng",   text:"Há mecanismos de tolerância a falhas e recuperação automática."},
  {id:"c23", pid:"Eng",   text:"O produto é monitorado quanto à latência e throughput."},
  {id:"c24", pid:"Eng",   text:"A performance de velocidade e eficiência do produto entrega a experiência esperada."},
  {id:"c25", pid:"Seg",   text:"Há gestão centralizada de identidades e acessos (IAM) com princípio de privilégio mínimo."},
  {id:"c26", pid:"Seg",   text:"Existe controle de permissão e autorização granular por perfil de acesso."},
  {id:"c27", pid:"Seg",   text:"O produto realiza testes regulares de segurança (pentest, fuzzing)."},
  {id:"c28", pid:"Seg",   text:"Existe plano de resposta a incidentes de segurança."},
  {id:"c29", pid:"Seg",   text:"O produto atende às normas e regulamentos de privacidade (ex.: LGPD, PCI)."},
  {id:"c30", pid:"Obs",   text:"Os logs estão estruturados e centralizados em produto de observabilidade."},
  {id:"c31", pid:"Obs",   text:"Há dashboards em tempo real para métricas críticas."},
  {id:"c32", pid:"Obs",   text:"O produto possui runbooks para incidentes recorrentes."},
  {id:"c33", pid:"Obs",   text:"Existe processo de revisão contínua de SLOs e SLIs."},
  {id:"c34", pid:"Obs",   text:"Indicadores de performance são derivados de análises prescritivas e preditivas."},
  {id:"c35", pid:"Obs",   text:"O produto utiliza modelos e métricas para previsão de falhas (POFOD, ROCOF, MTTF)."},
  {id:"c36", pid:"IA",    text:"Os dados do produto estão democratizados e disponíveis no data mesh."},
  {id:"c37", pid:"IA",    text:"O produto segue as diretrizes de governança corporativa de dados."},
  {id:"c38", pid:"IA",    text:"O produto utiliza algoritmos de IA para automação de decisões, recomendações ou predições."},
  {id:"c39", pid:"IA",    text:"O produto oferece recursos analíticos avançados para tomadas de decisão."},
  {id:"c40", pid:"IA",    text:"O produto possui alguma iniciativa utilizando MCP Server, A2A, Skills ou IA Agêntica."},
  {id:"c41", pid:"IA",    text:"Os dados sensíveis estão armazenados com uso de criptografia."},
  {id:"c42", pid:"IA",    text:"Runtime de agentes é cloud-native, automatizável e sem dependências locais."},
  {id:"c43", pid:"IA",    text:"Serviços e ferramentas são descobríveis via catálogo central."},
  {id:"c44", pid:"IA",    text:"Agent Card / Tool definition pode ser gerada automaticamente a partir do contrato."},
  {id:"c45", pid:"IA",    text:"Documentação de APIs é acessível e navegável."},
  {id:"c46", pid:"IA",    text:"O produto possui indicadores de qualidade de dados (completude, consistência)."},
  {id:"c47", pid:"DevOps",text:"O pipeline de CI/CD possui validações de segurança e qualidade."},
  {id:"c48", pid:"DevOps",text:"Há métricas de DevOps (Frequência de Implantação, Lead Time, Taxa de falhas e MTTR)."},
  {id:"c49", pid:"DevOps",text:"O produto adota práticas de trunk-based development."},
  {id:"c50", pid:"DevOps",text:"Existe estratégia de blue/green deployment ou canary releases."},
  {id:"c51", pid:"DevOps",text:"Existe rollback automatizado em caso de falha."},
  {id:"c52", pid:"DevOps",text:"Os processos de mudança são auditáveis e rastreáveis."},
  {id:"c53", pid:"FinOps",text:"Os recursos do produto estão otimizados e dimensionados corretamente."},
  {id:"c54", pid:"FinOps",text:"Há alertas proativos de consumo excessivo."},
  {id:"c55", pid:"FinOps",text:"O produto utiliza reservas ou savings plans."},
  {id:"c56", pid:"FinOps",text:"Os recursos dos ambientes de dev/hom são desligados fora do horário de uso."},
  {id:"c57", pid:"FinOps",text:"Existe processo de revisão periódica de custos e otimizações."},
];

// ─── STORAGE HELPERS ─────────────────────────────────────────────────────────
const STORE_KEY = "pmm_v2";
function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  // seed
  const adminId = "user-admin";
  return {
    users: [{
      id: adminId, name: "Administrador", email: "admin@empresa.com",
      password: "admin123", role: "admin", createdAt: new Date().toISOString(), active: true,
    }],
    products: [],
    accesses: [],      // { userId, productId, role:"evaluator"|"viewer", grantedAt }
    assessments: [],   // { id, productId, userId, status, createdAt, submittedAt, importance:{}, answers:{} }
    auditLog: [],
  };
}
function saveStore(store) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch {}
}
function uid() { return "id-" + Math.random().toString(36).slice(2) + Date.now().toString(36); }

// ─── CALCULATIONS ─────────────────────────────────────────────────────────────
function calcResults(importance, answers) {
  return PILLARS.map((p) => {
    const pCrit = CRITERIA.filter((c) => c.pid === p.id);
    const scores = pCrit.map((c) => answers[c.id] ?? 3);
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    const imp = importance[p.id] ?? 3;
    const gapImp = imp - avg;
    const gapMeta = p.meta - avg;
    const gapImpAdj = Math.max(0, gapImp);
    const gapMetaAdj = Math.max(0, gapMeta);
    return {
      ...p, avg, imp, gapImp, gapMeta, gapImpAdj, gapMetaAdj,
      bf: gapMetaAdj * p.bf, tf: gapMetaAdj * p.tf, of: gapMetaAdj * p.of,
      priority: gapImp * imp,
    };
  });
}
function getLevel(s) { return s >= 5 ? "N5" : s >= 4 ? "N4" : s >= 3 ? "N3" : s >= 2 ? "N2" : "N1"; }
const LEVEL_COLOR = { N1:"#dc2626", N2:"#d97706", N3:"#1d4ed8", N4:"#059669", N5:"#16a34a" };

// ─── CONTEXT ──────────────────────────────────────────────────────────────────
const AppCtx = createContext(null);
function useApp() { return useContext(AppCtx); }

// ─── SHARED UI ────────────────────────────────────────────────────────────────
const card = { background:C.white, border:`1px solid ${C.gray200}`, borderRadius:14, padding:"20px 24px" };
const btn = (variant="primary", extra={}) => ({
  display:"inline-flex", alignItems:"center", gap:6, padding:"8px 18px", borderRadius:8,
  fontWeight:600, fontSize:13, cursor:"pointer", border:"none", transition:"opacity .15s",
  ...(variant==="primary"  ? { background:C.orange, color:C.white } :
      variant==="navy"     ? { background:C.navy, color:C.white } :
      variant==="danger"   ? { background:C.red, color:C.white } :
      variant==="ghost"    ? { background:"transparent", color:C.gray700, border:`1px solid ${C.gray300}` } :
      variant==="success"  ? { background:C.green, color:C.white } : {}),
  ...extra,
});
const input = { width:"100%", padding:"9px 12px", borderRadius:8, border:`1px solid ${C.gray300}`,
  fontSize:14, color:C.gray900, background:C.white, boxSizing:"border-box" };
const label = { display:"block", fontSize:12, fontWeight:600, color:C.gray500, marginBottom:4, textTransform:"uppercase", letterSpacing:.5 };
const badge = (color) => ({ display:"inline-flex", alignItems:"center", padding:"2px 10px", borderRadius:20,
  fontSize:11, fontWeight:700, background: color==="green"?C.greenLight:color==="red"?C.redLight:color==="blue"?C.blueLight:color==="amber"?C.amberLight:C.gray100,
  color: color==="green"?C.green:color==="red"?C.red:color==="blue"?C.blue:color==="amber"?C.amber:C.gray700 });

function Modal({ title, onClose, children, width=520 }) {
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.5)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, padding:20 }}
      onClick={(e) => e.target===e.currentTarget && onClose()}>
      <div style={{ background:C.white, borderRadius:16, width, maxWidth:"100%", maxHeight:"90vh", overflowY:"auto", boxShadow:"0 20px 60px rgba(0,0,0,.25)" }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"20px 24px", borderBottom:`1px solid ${C.gray200}` }}>
          <h3 style={{ margin:0, fontSize:16, fontWeight:700, color:C.navy }}>{title}</h3>
          <button onClick={onClose} style={{ background:"none", border:"none", cursor:"pointer", fontSize:20, color:C.gray400, lineHeight:1 }}>×</button>
        </div>
        <div style={{ padding:"20px 24px" }}>{children}</div>
      </div>
    </div>
  );
}

function Toast({ msg, type, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 3000); return () => clearTimeout(t); }, []);
  return (
    <div style={{ position:"fixed", bottom:24, right:24, zIndex:2000, padding:"12px 20px", borderRadius:10,
      background: type==="error"?C.red:type==="success"?C.green:C.navy, color:C.white, fontWeight:600, fontSize:14,
      boxShadow:"0 4px 20px rgba(0,0,0,.2)", animation:"fadeIn .2s" }}>
      {msg}
    </div>
  );
}

function Avatar({ name, size=34 }) {
  const initials = name.split(" ").map(w=>w[0]).slice(0,2).join("").toUpperCase();
  const hue = (name.charCodeAt(0)*37)%360;
  return (
    <div style={{ width:size, height:size, borderRadius:"50%", background:`hsl(${hue},55%,35%)`,
      color:"#fff", fontWeight:700, fontSize:size*.38, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
      {initials}
    </div>
  );
}

function Pill({ label: lbl, color }) {
  return <span style={badge(color)}>{lbl}</span>;
}

function Empty({ icon="📭", text }) {
  return (
    <div style={{ textAlign:"center", padding:"48px 24px", color:C.gray400 }}>
      <div style={{ fontSize:40, marginBottom:12 }}>{icon}</div>
      <div style={{ fontSize:14 }}>{text}</div>
    </div>
  );
}

function ScoreRing({ score, level, size=100 }) {
  const r = size/2-8; const circ = 2*Math.PI*r;
  const col = LEVEL_COLOR[level]||C.blue;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={C.gray200} strokeWidth={7}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={col} strokeWidth={7}
        strokeDasharray={`${circ*(score/5)} ${circ}`} strokeDashoffset={circ*.25} strokeLinecap="round"/>
      <text x={size/2} y={size/2-5} textAnchor="middle" fontSize={size*.22} fontWeight={700} fill={col}>{score.toFixed(1)}</text>
      <text x={size/2} y={size/2+13} textAnchor="middle" fontSize={size*.13} fontWeight={600} fill={col}>{level}</text>
    </svg>
  );
}

// ─── APP PROVIDER ─────────────────────────────────────────────────────────────
function AppProvider({ children }) {
  const [store, setStore] = useState(() => loadStore());
  const [currentUser, setCurrentUser] = useState(null);
  const [toast, setToast] = useState(null);

  const persist = useCallback((fn) => {
    setStore(prev => {
      const next = fn(prev);
      saveStore(next);
      return next;
    });
  }, []);

  const showToast = useCallback((msg, type="success") => setToast({ msg, type }), []);

  const audit = useCallback((action, entity, entityId, detail) => {
    persist(s => ({ ...s, auditLog: [
      { id:uid(), userId:currentUser?.id, action, entity, entityId, detail, at:new Date().toISOString() },
      ...s.auditLog.slice(0,199)
    ]}));
  }, [currentUser, persist]);

  function login(email, password) {
    const u = store.users.find(u => u.email===email && u.password===password && u.active);
    if (u) { setCurrentUser(u); return true; }
    return false;
  }
  function logout() { setCurrentUser(null); }

  // Users
  function createUser(data) {
    if (store.users.find(u=>u.email===data.email)) return "Email já cadastrado.";
    const u = { id:uid(), ...data, createdAt:new Date().toISOString(), active:true };
    persist(s => ({ ...s, users:[...s.users, u] }));
    audit("create","user",u.id,`Criou usuário ${u.name}`);
    return null;
  }
  function updateUser(id, data) {
    persist(s => ({ ...s, users:s.users.map(u=>u.id===id?{...u,...data}:u) }));
    audit("update","user",id,"Atualizou usuário");
  }
  function toggleUser(id) {
    persist(s => ({ ...s, users:s.users.map(u=>u.id===id?{...u,active:!u.active}:u) }));
  }

  // Products
  function createProduct(data) {
    const p = { id:uid(), ...data, createdAt:new Date().toISOString(), active:true };
    persist(s => ({ ...s, products:[...s.products, p] }));
    audit("create","product",p.id,`Criou produto ${p.name}`);
    return p;
  }
  function updateProduct(id, data) {
    persist(s => ({ ...s, products:s.products.map(p=>p.id===id?{...p,...data}:p) }));
    audit("update","product",id,"Atualizou produto");
  }
  function toggleProduct(id) {
    persist(s => ({ ...s, products:s.products.map(p=>p.id===id?{...p,active:!p.active}:p) }));
  }

  // Accesses
  function grantAccess(userId, productId, role="evaluator") {
    if (store.accesses.find(a=>a.userId===userId&&a.productId===productId)) return "Acesso já existe.";
    const a = { id:uid(), userId, productId, role, grantedAt:new Date().toISOString() };
    persist(s => ({ ...s, accesses:[...s.accesses, a] }));
    audit("grant","access",a.id,`Concedeu acesso`);
    return null;
  }
  function revokeAccess(accessId) {
    persist(s => ({ ...s, accesses:s.accesses.filter(a=>a.id!==accessId) }));
    audit("revoke","access",accessId,"Revogou acesso");
  }
  function updateAccess(accessId, role) {
    persist(s => ({ ...s, accesses:s.accesses.map(a=>a.id===accessId?{...a,role}:a) }));
  }

  // Assessments
  function createAssessment(productId) {
    const existing = store.assessments.find(a=>a.productId===productId&&a.userId===currentUser.id&&a.status==="draft");
    if (existing) return existing;
    const a = { id:uid(), productId, userId:currentUser.id, status:"draft",
      createdAt:new Date().toISOString(), submittedAt:null,
      importance:Object.fromEntries(PILLARS.map(p=>[p.id,3])),
      answers:Object.fromEntries(CRITERIA.map(c=>[c.id,3])) };
    persist(s => ({ ...s, assessments:[...s.assessments, a] }));
    return a;
  }
  function saveAssessment(id, importance, answers) {
    persist(s => ({ ...s, assessments:s.assessments.map(a=>a.id===id?{...a,importance,answers}:a) }));
  }
  function submitAssessment(id) {
    persist(s => ({ ...s, assessments:s.assessments.map(a=>a.id===id?{...a,status:"submitted",submittedAt:new Date().toISOString()}:a) }));
    audit("submit","assessment",id,"Avaliação submetida");
  }

  // Access check
  function canEvaluate(productId) {
    if (!currentUser) return false;
    if (currentUser.role==="admin") return true;
    const acc = store.accesses.find(a=>a.userId===currentUser.id&&a.productId===productId);
    return acc?.role==="evaluator";
  }
  function canView(productId) {
    if (!currentUser) return false;
    if (currentUser.role==="admin") return true;
    return !!store.accesses.find(a=>a.userId===currentUser.id&&a.productId===productId);
  }
  function accessibleProducts() {
    if (!currentUser) return [];
    if (currentUser.role==="admin") return store.products;
    const myPids = store.accesses.filter(a=>a.userId===currentUser.id).map(a=>a.productId);
    return store.products.filter(p=>myPids.includes(p.id));
  }

  return (
    <AppCtx.Provider value={{ store, currentUser, login, logout, showToast, persist,
      createUser, updateUser, toggleUser,
      createProduct, updateProduct, toggleProduct,
      grantAccess, revokeAccess, updateAccess,
      createAssessment, saveAssessment, submitAssessment,
      canEvaluate, canView, accessibleProducts, audit }}>
      {children}
      {toast && <Toast msg={toast.msg} type={toast.type} onDone={()=>setToast(null)}/>}
    </AppCtx.Provider>
  );
}

// ─── LOGIN SCREEN ─────────────────────────────────────────────────────────────
function LoginScreen() {
  const { login, showToast, store } = useApp();
  const [email, setEmail] = useState("admin@empresa.com");
  const [password, setPassword] = useState("admin123");
  const [loading, setLoading] = useState(false);

  function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      if (!login(email, password)) { showToast("Credenciais inválidas ou usuário inativo.", "error"); }
      setLoading(false);
    }, 400);
  }

  return (
    <div style={{ minHeight:"100vh", background:`linear-gradient(135deg, ${C.navy} 0%, ${C.navyMid} 50%, #1a3a6e 100%)`,
      display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
      <div style={{ width:420 }}>
        <div style={{ textAlign:"center", marginBottom:36 }}>
          <div style={{ width:72, height:72, background:C.orange, borderRadius:20, display:"flex", alignItems:"center",
            justifyContent:"center", fontSize:32, margin:"0 auto 16px" }}>📊</div>
          <h1 style={{ color:C.white, margin:0, fontSize:28, fontWeight:800 }}>Product Maturity Model</h1>
          <p style={{ color:"rgba(255,255,255,.55)", margin:"8px 0 0", fontSize:14 }}>Fluxo PJ · Arquitetura de Soluções</p>
        </div>
        <div style={{ background:C.white, borderRadius:20, padding:36, boxShadow:"0 24px 64px rgba(0,0,0,.35)" }}>
          <h2 style={{ margin:"0 0 24px", fontSize:18, fontWeight:700, color:C.navy }}>Entrar no portal</h2>
          <form onSubmit={handleLogin}>
            <div style={{ marginBottom:16 }}>
              <label style={label}>E-mail</label>
              <input style={input} type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="seu@email.com" required autoFocus/>
            </div>
            <div style={{ marginBottom:24 }}>
              <label style={label}>Senha</label>
              <input style={input} type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" required/>
            </div>
            <button type="submit" style={{ ...btn("primary"), width:"100%", justifyContent:"center", padding:"12px", fontSize:15 }} disabled={loading}>
              {loading ? "Entrando…" : "Entrar"}
            </button>
          </form>
          <div style={{ marginTop:20, padding:"14px 16px", background:C.gray50, borderRadius:10, fontSize:12, color:C.gray500 }}>
            <strong>Demo:</strong> admin@empresa.com / admin123
            {store.users.length > 1 && <div style={{ marginTop:4 }}>
              {store.users.filter(u=>!u.email.includes("admin")).map(u=>(
                <div key={u.id}>• {u.email} / {u.password}</div>
              ))}
            </div>}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── SIDEBAR NAV ─────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { key:"dashboard", icon:"🏠", label:"Dashboard" },
  { key:"products",  icon:"📦", label:"Produtos" },
  { key:"assess",    icon:"📋", label:"Avaliações" },
];
const ADMIN_NAV = [
  { key:"users",     icon:"👥", label:"Usuários" },
  { key:"accesses",  icon:"🔐", label:"Acessos" },
  { key:"audit",     icon:"📝", label:"Auditoria" },
];

function Sidebar({ page, setPage }) {
  const { currentUser, logout } = useApp();
  const isAdmin = currentUser?.role==="admin";
  const items = isAdmin ? [...NAV_ITEMS, ...ADMIN_NAV] : NAV_ITEMS;

  return (
    <div style={{ width:220, background:C.navy, minHeight:"100vh", display:"flex", flexDirection:"column",
      padding:"0 0 24px", flexShrink:0, position:"sticky", top:0, height:"100vh", overflowY:"auto" }}>
      <div style={{ padding:"24px 20px 20px", borderBottom:"1px solid rgba(255,255,255,.08)" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ width:36, height:36, background:C.orange, borderRadius:10, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>📊</div>
          <div>
            <div style={{ color:C.white, fontWeight:800, fontSize:13, lineHeight:1.2 }}>PMM Portal</div>
            <div style={{ color:"rgba(255,255,255,.4)", fontSize:10 }}>Fluxo PJ v1.0</div>
          </div>
        </div>
      </div>
      <nav style={{ flex:1, padding:"16px 12px" }}>
        {items.map(item=>(
          <button key={item.key} onClick={()=>setPage(item.key)}
            style={{ display:"flex", alignItems:"center", gap:10, width:"100%", padding:"10px 12px",
              borderRadius:10, border:"none", cursor:"pointer", marginBottom:4, textAlign:"left",
              background: page===item.key ? "rgba(249,115,22,.18)" : "transparent",
              color: page===item.key ? C.orange : "rgba(255,255,255,.65)",
              fontWeight: page===item.key ? 700 : 500, fontSize:13,
              borderLeft: page===item.key ? `3px solid ${C.orange}` : "3px solid transparent",
            }}>
            <span style={{ fontSize:16 }}>{item.icon}</span>{item.label}
          </button>
        ))}
      </nav>
      <div style={{ padding:"16px 16px 0", borderTop:"1px solid rgba(255,255,255,.08)" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12 }}>
          <Avatar name={currentUser?.name||"?"} size={34}/>
          <div style={{ overflow:"hidden" }}>
            <div style={{ color:C.white, fontWeight:600, fontSize:12, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{currentUser?.name}</div>
            <div style={{ color:"rgba(255,255,255,.4)", fontSize:10 }}>{currentUser?.role==="admin"?"Administrador":"Avaliador"}</div>
          </div>
        </div>
        <button onClick={logout} style={{ ...btn("ghost"), width:"100%", justifyContent:"center", color:"rgba(255,255,255,.5)", borderColor:"rgba(255,255,255,.15)", fontSize:12 }}>
          Sair
        </button>
      </div>
    </div>
  );
}

// ─── DASHBOARD PAGE ───────────────────────────────────────────────────────────
function DashboardPage({ setPage }) {
  const { store, currentUser, accessibleProducts } = useApp();
  const myProducts = accessibleProducts();
  const myAssessments = store.assessments.filter(a=>a.userId===currentUser.id);
  const submitted = myAssessments.filter(a=>a.status==="submitted");

  const recentSubmitted = [...store.assessments.filter(a=>a.status==="submitted")]
    .sort((a,b)=>new Date(b.submittedAt)-new Date(a.submittedAt)).slice(0,5);

  return (
    <div>
      <div style={{ marginBottom:28 }}>
        <h1 style={{ margin:0, fontSize:24, fontWeight:800, color:C.navy }}>Olá, {currentUser.name.split(" ")[0]} 👋</h1>
        <p style={{ margin:"4px 0 0", color:C.gray500, fontSize:14 }}>{new Date().toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</p>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:28 }}>
        {[
          { label:"Produtos com acesso", val:myProducts.length, icon:"📦", color:C.blue },
          { label:"Avaliações realizadas", val:submitted.length, icon:"✅", color:C.green },
          { label:"Em rascunho", val:myAssessments.filter(a=>a.status==="draft").length, icon:"✏️", color:C.amber },
          { label:"Total de usuários", val:store.users.filter(u=>u.active).length, icon:"👥", color:C.orange },
        ].map(kpi=>(
          <div key={kpi.label} style={{ ...card, display:"flex", alignItems:"center", gap:16 }}>
            <div style={{ width:48, height:48, borderRadius:12, background:kpi.color+"15", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>{kpi.icon}</div>
            <div>
              <div style={{ fontSize:28, fontWeight:800, color:kpi.color }}>{kpi.val}</div>
              <div style={{ fontSize:12, color:C.gray500, lineHeight:1.3 }}>{kpi.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
        <div style={card}>
          <h3 style={{ margin:"0 0 16px", fontSize:14, fontWeight:700, color:C.navy }}>Últimas Avaliações Submetidas</h3>
          {recentSubmitted.length===0 ? <Empty icon="📋" text="Nenhuma avaliação submetida ainda"/> :
            recentSubmitted.map(a=>{
              const p = store.products.find(x=>x.id===a.productId);
              const u = store.users.find(x=>x.id===a.userId);
              const res = calcResults(a.importance,a.answers);
              const avg = res.reduce((s,r)=>s+r.avg*r.peso,0);
              const lv = getLevel(avg);
              return (
                <div key={a.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 0", borderBottom:`1px solid ${C.gray100}` }}>
                  <ScoreRing score={avg} level={lv} size={52}/>
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:700, fontSize:14, color:C.navy }}>{p?.name||"Produto"}</div>
                    <div style={{ fontSize:12, color:C.gray500 }}>{u?.name} · {new Date(a.submittedAt).toLocaleDateString("pt-BR")}</div>
                  </div>
                  <span style={badge(lv==="N5"||lv==="N4"?"green":lv==="N3"?"blue":"amber")}>{lv}</span>
                </div>
              );
            })
          }
        </div>

        <div style={card}>
          <h3 style={{ margin:"0 0 16px", fontSize:14, fontWeight:700, color:C.navy }}>Seus Produtos</h3>
          {myProducts.length===0 ? <Empty icon="📦" text="Você não tem produtos associados"/> :
            myProducts.slice(0,6).map(p=>{
              const lastA = [...store.assessments.filter(a=>a.productId===p.id&&a.status==="submitted")]
                .sort((a,b)=>new Date(b.submittedAt)-new Date(a.submittedAt))[0];
              const score = lastA ? calcResults(lastA.importance,lastA.answers).reduce((s,r)=>s+r.avg*r.peso,0) : null;
              return (
                <div key={p.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 0", borderBottom:`1px solid ${C.gray100}` }}>
                  <div style={{ width:40, height:40, background:C.navy+"15", borderRadius:10, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>📦</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:700, fontSize:13, color:C.navy }}>{p.name}</div>
                    <div style={{ fontSize:12, color:C.gray500 }}>{p.community||"—"} · {p.tier||"—"}</div>
                  </div>
                  {score!=null ? <span style={badge("blue")}>{score.toFixed(1)}</span> : <span style={badge("")}>Sem avaliação</span>}
                </div>
              );
            })
          }
        </div>
      </div>
    </div>
  );
}

// ─── PRODUCTS PAGE ────────────────────────────────────────────────────────────
function ProductsPage({ setPage, onAssess }) {
  const { store, currentUser, createProduct, updateProduct, toggleProduct, canEvaluate, accessibleProducts, showToast } = useApp();
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null); // null | "create" | {product}
  const [form, setForm] = useState({ name:"", description:"", community:"", tier:"", owner:"" });
  const [errors, setErrors] = useState({});

  const products = accessibleProducts().filter(p=>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.community||"").toLowerCase().includes(search.toLowerCase())
  );

  function openCreate() { setForm({name:"",description:"",community:"",tier:"",owner:""}); setErrors({}); setModal("create"); }
  function openEdit(p) { setForm({name:p.name,description:p.description||"",community:p.community||"",tier:p.tier||"",owner:p.owner||""}); setErrors({}); setModal(p); }

  function validate() {
    const e={};
    if(!form.name.trim()) e.name="Nome obrigatório.";
    setErrors(e);
    return Object.keys(e).length===0;
  }

  function handleSave() {
    if(!validate()) return;
    if(modal==="create") { createProduct(form); showToast("Produto criado!"); }
    else { updateProduct(modal.id, form); showToast("Produto atualizado!"); }
    setModal(null);
  }

  return (
    <div>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:24 }}>
        <div>
          <h1 style={{ margin:0, fontSize:22, fontWeight:800, color:C.navy }}>Produtos</h1>
          <p style={{ margin:"2px 0 0", fontSize:13, color:C.gray500 }}>{products.length} produto(s) disponíveis</p>
        </div>
        <div style={{ display:"flex", gap:12 }}>
          <input style={{ ...input, width:240 }} placeholder="Buscar produto…" value={search} onChange={e=>setSearch(e.target.value)}/>
          {currentUser.role==="admin" && <button style={btn("primary")} onClick={openCreate}>+ Novo Produto</button>}
        </div>
      </div>

      {products.length===0 ? <div style={card}><Empty icon="📦" text="Nenhum produto encontrado."/></div> :
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(320px,1fr))", gap:16 }}>
          {products.map(p=>{
            const assessments = store.assessments.filter(a=>a.productId===p.id&&a.status==="submitted");
            const lastA = assessments.sort((a,b)=>new Date(b.submittedAt)-new Date(a.submittedAt))[0];
            const score = lastA ? calcResults(lastA.importance,lastA.answers).reduce((s,r)=>s+r.avg*r.peso,0) : null;
            const lv = score!=null ? getLevel(score) : null;
            const myAccess = store.accesses.find(a=>a.userId===currentUser.id&&a.productId===p.id);

            return (
              <div key={p.id} style={{ ...card, opacity:p.active?1:0.6 }}>
                <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:12 }}>
                  <div style={{ flex:1 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:4 }}>
                      <span style={{ fontWeight:800, fontSize:15, color:C.navy }}>{p.name}</span>
                      {!p.active && <Pill label="Inativo" color="red"/>}
                    </div>
                    <div style={{ fontSize:12, color:C.gray500 }}>{p.community||"Sem comunidade"} {p.tier&&`· ${p.tier}`}</div>
                  </div>
                  {score!=null && <ScoreRing score={score} level={lv} size={64}/>}
                </div>
                {p.description && <p style={{ margin:"0 0 12px", fontSize:13, color:C.gray600, lineHeight:1.5 }}>{p.description}</p>}
                <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:12 }}>
                  <span style={{ fontSize:12, color:C.gray500 }}>{assessments.length} avaliação(ões)</span>
                  {currentUser.role!=="admin" && myAccess && <Pill label={myAccess.role==="evaluator"?"Avaliador":"Visualizador"} color={myAccess.role==="evaluator"?"green":"blue"}/>}
                  {currentUser.role==="admin" && <Pill label="Admin" color="amber"/>}
                </div>
                <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                  {canEvaluate(p.id) && p.active && (
                    <button style={btn("primary",{fontSize:12,padding:"6px 14px"})} onClick={()=>onAssess(p)}>📋 Avaliar</button>
                  )}
                  <button style={btn("ghost",{fontSize:12,padding:"6px 14px"})} onClick={()=>onAssess(p,"view")}>🔍 Ver Avaliações</button>
                  {currentUser.role==="admin" && (
                    <>
                      <button style={btn("ghost",{fontSize:12,padding:"6px 14px"})} onClick={()=>openEdit(p)}>✏️ Editar</button>
                      <button style={btn(p.active?"danger":"success",{fontSize:12,padding:"6px 14px"})} onClick={()=>toggleProduct(p.id)}>
                        {p.active?"Desativar":"Ativar"}
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      }

      {modal && (
        <Modal title={modal==="create"?"Novo Produto":"Editar Produto"} onClose={()=>setModal(null)} width={560}>
          {["name","community","tier","owner"].map(f=>(
            <div key={f} style={{ marginBottom:14 }}>
              <label style={label}>{f==="name"?"Nome*":f==="community"?"Comunidade":f==="tier"?"Tier":"Responsável"}</label>
              <input style={{ ...input, borderColor:errors[f]?C.red:undefined }} value={form[f]}
                onChange={e=>setForm(v=>({...v,[f]:e.target.value}))} placeholder={f==="name"?"Nome do produto…":""}/>
              {errors[f] && <div style={{ color:C.red, fontSize:12, marginTop:4 }}>{errors[f]}</div>}
            </div>
          ))}
          <div style={{ marginBottom:20 }}>
            <label style={label}>Descrição</label>
            <textarea style={{ ...input, height:80, resize:"vertical" }} value={form.description}
              onChange={e=>setForm(v=>({...v,description:e.target.value}))} placeholder="Descrição do produto…"/>
          </div>
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
            <button style={btn("ghost")} onClick={()=>setModal(null)}>Cancelar</button>
            <button style={btn("primary")} onClick={handleSave}>Salvar</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── USERS PAGE ───────────────────────────────────────────────────────────────
function UsersPage() {
  const { store, createUser, updateUser, toggleUser, showToast } = useApp();
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name:"", email:"", password:"", role:"evaluator" });
  const [errors, setErrors] = useState({});

  const users = store.users.filter(u=>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  function openCreate() { setForm({name:"",email:"",password:"",role:"evaluator"}); setErrors({}); setModal("create"); }
  function openEdit(u) { setForm({name:u.name,email:u.email,password:u.password,role:u.role}); setErrors({}); setModal(u); }

  function validate() {
    const e={};
    if(!form.name.trim()) e.name="Nome obrigatório.";
    if(!form.email.trim()||!form.email.includes("@")) e.email="E-mail inválido.";
    if(modal==="create"&&!form.password) e.password="Senha obrigatória.";
    setErrors(e); return Object.keys(e).length===0;
  }

  function handleSave() {
    if(!validate()) return;
    if(modal==="create") {
      const err = createUser(form);
      if(err) { showToast(err,"error"); return; }
      showToast("Usuário criado!");
    } else {
      updateUser(modal.id, form);
      showToast("Usuário atualizado!");
    }
    setModal(null);
  }

  return (
    <div>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:24 }}>
        <div>
          <h1 style={{ margin:0, fontSize:22, fontWeight:800, color:C.navy }}>Usuários</h1>
          <p style={{ margin:"2px 0 0", fontSize:13, color:C.gray500 }}>{store.users.length} usuário(s) cadastrado(s)</p>
        </div>
        <div style={{ display:"flex", gap:12 }}>
          <input style={{ ...input, width:240 }} placeholder="Buscar usuário…" value={search} onChange={e=>setSearch(e.target.value)}/>
          <button style={btn("primary")} onClick={openCreate}>+ Novo Usuário</button>
        </div>
      </div>

      <div style={{ ...card, padding:0, overflow:"hidden" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead>
            <tr style={{ background:C.gray50 }}>
              {["Usuário","E-mail","Perfil","Criado em","Status","Ações"].map(h=>(
                <th key={h} style={{ padding:"12px 16px", textAlign:"left", fontSize:11, fontWeight:700, color:C.gray500, textTransform:"uppercase", letterSpacing:.5, borderBottom:`1px solid ${C.gray200}` }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map(u=>(
              <tr key={u.id} style={{ borderBottom:`1px solid ${C.gray100}` }}>
                <td style={{ padding:"12px 16px" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <Avatar name={u.name} size={36}/>
                    <span style={{ fontWeight:600, fontSize:14, color:C.navy }}>{u.name}</span>
                  </div>
                </td>
                <td style={{ padding:"12px 16px", fontSize:13, color:C.gray700 }}>{u.email}</td>
                <td style={{ padding:"12px 16px" }}>
                  <Pill label={u.role==="admin"?"Administrador":"Avaliador"} color={u.role==="admin"?"amber":"blue"}/>
                </td>
                <td style={{ padding:"12px 16px", fontSize:12, color:C.gray500 }}>{new Date(u.createdAt).toLocaleDateString("pt-BR")}</td>
                <td style={{ padding:"12px 16px" }}><Pill label={u.active?"Ativo":"Inativo"} color={u.active?"green":"red"}/></td>
                <td style={{ padding:"12px 16px" }}>
                  <div style={{ display:"flex", gap:8 }}>
                    <button style={btn("ghost",{fontSize:12,padding:"4px 12px"})} onClick={()=>openEdit(u)}>✏️ Editar</button>
                    <button style={btn(u.active?"danger":"success",{fontSize:12,padding:"4px 12px"})} onClick={()=>toggleUser(u.id)}>
                      {u.active?"Desativar":"Ativar"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {users.length===0 && <tr><td colSpan={6}><Empty icon="👥" text="Nenhum usuário encontrado."/></td></tr>}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={modal==="create"?"Novo Usuário":"Editar Usuário"} onClose={()=>setModal(null)}>
          <div style={{ marginBottom:14 }}>
            <label style={label}>Nome completo*</label>
            <input style={{ ...input, borderColor:errors.name?C.red:undefined }} value={form.name} onChange={e=>setForm(v=>({...v,name:e.target.value}))}/>
            {errors.name && <div style={{ color:C.red, fontSize:12, marginTop:4 }}>{errors.name}</div>}
          </div>
          <div style={{ marginBottom:14 }}>
            <label style={label}>E-mail*</label>
            <input style={{ ...input, borderColor:errors.email?C.red:undefined }} type="email" value={form.email} onChange={e=>setForm(v=>({...v,email:e.target.value}))}/>
            {errors.email && <div style={{ color:C.red, fontSize:12, marginTop:4 }}>{errors.email}</div>}
          </div>
          <div style={{ marginBottom:14 }}>
            <label style={label}>Senha{modal==="create"?"*":""}</label>
            <input style={{ ...input, borderColor:errors.password?C.red:undefined }} type="text" value={form.password} onChange={e=>setForm(v=>({...v,password:e.target.value}))} placeholder={modal!=="create"?"Deixe em branco para manter":""}/>
            {errors.password && <div style={{ color:C.red, fontSize:12, marginTop:4 }}>{errors.password}</div>}
          </div>
          <div style={{ marginBottom:24 }}>
            <label style={label}>Perfil</label>
            <select style={input} value={form.role} onChange={e=>setForm(v=>({...v,role:e.target.value}))}>
              <option value="evaluator">Avaliador</option>
              <option value="admin">Administrador</option>
            </select>
          </div>
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
            <button style={btn("ghost")} onClick={()=>setModal(null)}>Cancelar</button>
            <button style={btn("primary")} onClick={handleSave}>Salvar</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── ACCESSES PAGE ────────────────────────────────────────────────────────────
function AccessesPage() {
  const { store, grantAccess, revokeAccess, updateAccess, showToast } = useApp();
  const [filterProduct, setFilterProduct] = useState("all");
  const [filterUser, setFilterUser] = useState("all");
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ userId:"", productId:"", role:"evaluator" });
  const [errors, setErrors] = useState({});

  const accesses = store.accesses.filter(a=>
    (filterProduct==="all"||a.productId===filterProduct) &&
    (filterUser==="all"||a.userId===filterUser)
  );

  function handleGrant() {
    const e={};
    if(!form.userId) e.userId="Selecione um usuário.";
    if(!form.productId) e.productId="Selecione um produto.";
    setErrors(e); if(Object.keys(e).length) return;
    const err = grantAccess(form.userId, form.productId, form.role);
    if(err) { showToast(err,"error"); return; }
    showToast("Acesso concedido!"); setModal(false);
  }

  return (
    <div>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:24 }}>
        <div>
          <h1 style={{ margin:0, fontSize:22, fontWeight:800, color:C.navy }}>Controle de Acessos</h1>
          <p style={{ margin:"2px 0 0", fontSize:13, color:C.gray500 }}>Relação N:N entre usuários e produtos</p>
        </div>
        <button style={btn("primary")} onClick={()=>{ setForm({userId:"",productId:"",role:"evaluator"}); setErrors({}); setModal(true); }}>+ Conceder Acesso</button>
      </div>

      <div style={{ display:"flex", gap:12, marginBottom:20 }}>
        <div style={{ flex:1 }}>
          <label style={label}>Filtrar por produto</label>
          <select style={input} value={filterProduct} onChange={e=>setFilterProduct(e.target.value)}>
            <option value="all">Todos os produtos</option>
            {store.products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div style={{ flex:1 }}>
          <label style={label}>Filtrar por usuário</label>
          <select style={input} value={filterUser} onChange={e=>setFilterUser(e.target.value)}>
            <option value="all">Todos os usuários</option>
            {store.users.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </div>
      </div>

      {/* Matrix view */}
      <div style={{ ...card, marginBottom:20, overflowX:"auto" }}>
        <h3 style={{ margin:"0 0 16px", fontSize:14, fontWeight:700, color:C.navy }}>Matriz de Acessos</h3>
        {store.products.length===0||store.users.filter(u=>u.role!=="admin").length===0
          ? <Empty icon="🔐" text="Cadastre produtos e usuários para gerenciar acessos."/>
          : (
          <table style={{ borderCollapse:"collapse", width:"100%", fontSize:12 }}>
            <thead>
              <tr>
                <th style={{ padding:"8px 12px", textAlign:"left", color:C.gray500, borderBottom:`1px solid ${C.gray200}` }}>Usuário</th>
                {store.products.map(p=>(
                  <th key={p.id} style={{ padding:"8px 12px", textAlign:"center", color:C.gray500, borderBottom:`1px solid ${C.gray200}`, fontWeight:600, whiteSpace:"nowrap" }}>
                    {p.name.length>14?p.name.slice(0,14)+"…":p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {store.users.filter(u=>u.role!=="admin").map(u=>(
                <tr key={u.id} style={{ borderBottom:`1px solid ${C.gray100}` }}>
                  <td style={{ padding:"8px 12px" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                      <Avatar name={u.name} size={28}/>
                      <span style={{ fontWeight:600, color:C.navy }}>{u.name}</span>
                    </div>
                  </td>
                  {store.products.map(p=>{
                    const acc = store.accesses.find(a=>a.userId===u.id&&a.productId===p.id);
                    return (
                      <td key={p.id} style={{ padding:"8px 12px", textAlign:"center" }}>
                        {acc ? (
                          <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
                            <select value={acc.role} onChange={e=>{ updateAccess(acc.id,e.target.value); showToast("Papel atualizado!"); }}
                              style={{ fontSize:11, padding:"2px 6px", borderRadius:6, border:`1px solid ${C.gray300}`, background:C.greenLight, color:C.green, fontWeight:700 }}>
                              <option value="evaluator">Avaliador</option>
                              <option value="viewer">Visualizador</option>
                            </select>
                            <button onClick={()=>{ revokeAccess(acc.id); showToast("Acesso revogado."); }}
                              style={{ fontSize:10, color:C.red, background:"none", border:"none", cursor:"pointer", textDecoration:"underline" }}>revogar</button>
                          </div>
                        ) : (
                          <button onClick={()=>{ grantAccess(u.id,p.id,"evaluator"); showToast("Acesso concedido!"); }}
                            style={{ fontSize:11, padding:"3px 10px", borderRadius:6, border:`1px dashed ${C.gray300}`, background:"transparent", color:C.gray400, cursor:"pointer" }}>
                            + Conceder
                          </button>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* List view */}
      <div style={{ ...card, padding:0, overflow:"hidden" }}>
        <div style={{ padding:"16px 20px", borderBottom:`1px solid ${C.gray200}`, fontWeight:700, color:C.navy, fontSize:14 }}>
          Lista de Acessos ({accesses.length})
        </div>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead>
            <tr style={{ background:C.gray50 }}>
              {["Usuário","Produto","Papel","Concedido em","Ação"].map(h=>(
                <th key={h} style={{ padding:"10px 16px", textAlign:"left", fontSize:11, fontWeight:700, color:C.gray500, textTransform:"uppercase", letterSpacing:.5, borderBottom:`1px solid ${C.gray200}` }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {accesses.map(a=>{
              const u = store.users.find(x=>x.id===a.userId);
              const p = store.products.find(x=>x.id===a.productId);
              return (
                <tr key={a.id} style={{ borderBottom:`1px solid ${C.gray100}` }}>
                  <td style={{ padding:"10px 16px" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                      <Avatar name={u?.name||"?"} size={30}/>
                      <span style={{ fontWeight:600, fontSize:13, color:C.navy }}>{u?.name}</span>
                    </div>
                  </td>
                  <td style={{ padding:"10px 16px", fontSize:13, color:C.gray700 }}>{p?.name}</td>
                  <td style={{ padding:"10px 16px" }}>
                    <select value={a.role} onChange={e=>{ updateAccess(a.id,e.target.value); showToast("Papel atualizado!"); }}
                      style={{ fontSize:12, padding:"4px 8px", borderRadius:6, border:`1px solid ${C.gray300}`, background:C.white }}>
                      <option value="evaluator">Avaliador</option>
                      <option value="viewer">Visualizador</option>
                    </select>
                  </td>
                  <td style={{ padding:"10px 16px", fontSize:12, color:C.gray500 }}>{new Date(a.grantedAt).toLocaleDateString("pt-BR")}</td>
                  <td style={{ padding:"10px 16px" }}>
                    <button style={btn("danger",{fontSize:12,padding:"4px 12px"})} onClick={()=>{ revokeAccess(a.id); showToast("Acesso revogado."); }}>Revogar</button>
                  </td>
                </tr>
              );
            })}
            {accesses.length===0 && <tr><td colSpan={5}><Empty icon="🔐" text="Nenhum acesso encontrado."/></td></tr>}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title="Conceder Acesso" onClose={()=>setModal(false)}>
          <div style={{ marginBottom:14 }}>
            <label style={label}>Usuário*</label>
            <select style={{ ...input, borderColor:errors.userId?C.red:undefined }} value={form.userId} onChange={e=>setForm(v=>({...v,userId:e.target.value}))}>
              <option value="">Selecione…</option>
              {store.users.filter(u=>u.active&&u.role!=="admin").map(u=><option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
            </select>
            {errors.userId && <div style={{ color:C.red, fontSize:12, marginTop:4 }}>{errors.userId}</div>}
          </div>
          <div style={{ marginBottom:14 }}>
            <label style={label}>Produto*</label>
            <select style={{ ...input, borderColor:errors.productId?C.red:undefined }} value={form.productId} onChange={e=>setForm(v=>({...v,productId:e.target.value}))}>
              <option value="">Selecione…</option>
              {store.products.filter(p=>p.active).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            {errors.productId && <div style={{ color:C.red, fontSize:12, marginTop:4 }}>{errors.productId}</div>}
          </div>
          <div style={{ marginBottom:24 }}>
            <label style={label}>Papel</label>
            <select style={input} value={form.role} onChange={e=>setForm(v=>({...v,role:e.target.value}))}>
              <option value="evaluator">Avaliador (pode criar avaliações)</option>
              <option value="viewer">Visualizador (só consulta)</option>
            </select>
          </div>
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
            <button style={btn("ghost")} onClick={()=>setModal(false)}>Cancelar</button>
            <button style={btn("primary")} onClick={handleGrant}>Conceder</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── AUDIT LOG PAGE ───────────────────────────────────────────────────────────
function AuditPage() {
  const { store } = useApp();
  const [search, setSearch] = useState("");
  const logs = store.auditLog.filter(l=>
    JSON.stringify(l).toLowerCase().includes(search.toLowerCase())
  );
  const ACTION_COLOR = { create:"green", update:"blue", delete:"red", grant:"green", revoke:"red", submit:"amber" };

  return (
    <div>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:24 }}>
        <div>
          <h1 style={{ margin:0, fontSize:22, fontWeight:800, color:C.navy }}>Log de Auditoria</h1>
          <p style={{ margin:"2px 0 0", fontSize:13, color:C.gray500 }}>{logs.length} registro(s)</p>
        </div>
        <input style={{ ...input, width:280 }} placeholder="Buscar nos logs…" value={search} onChange={e=>setSearch(e.target.value)}/>
      </div>
      <div style={{ ...card, padding:0, overflow:"hidden" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead>
            <tr style={{ background:C.gray50 }}>
              {["Data/Hora","Usuário","Ação","Entidade","Detalhe"].map(h=>(
                <th key={h} style={{ padding:"10px 16px", textAlign:"left", fontSize:11, fontWeight:700, color:C.gray500, textTransform:"uppercase", letterSpacing:.5, borderBottom:`1px solid ${C.gray200}` }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {logs.map(l=>{
              const u = store.users.find(x=>x.id===l.userId);
              return (
                <tr key={l.id} style={{ borderBottom:`1px solid ${C.gray100}` }}>
                  <td style={{ padding:"10px 16px", fontSize:12, color:C.gray500, whiteSpace:"nowrap" }}>
                    {new Date(l.at).toLocaleString("pt-BR")}
                  </td>
                  <td style={{ padding:"10px 16px" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                      <Avatar name={u?.name||"Sistema"} size={26}/>
                      <span style={{ fontSize:13, color:C.navy, fontWeight:600 }}>{u?.name||"Sistema"}</span>
                    </div>
                  </td>
                  <td style={{ padding:"10px 16px" }}>
                    <Pill label={l.action} color={ACTION_COLOR[l.action]||""}/>
                  </td>
                  <td style={{ padding:"10px 16px", fontSize:12, color:C.gray500 }}>{l.entity}</td>
                  <td style={{ padding:"10px 16px", fontSize:13, color:C.gray700 }}>{l.detail}</td>
                </tr>
              );
            })}
            {logs.length===0 && <tr><td colSpan={5}><Empty icon="📝" text="Nenhum log encontrado."/></td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── ASSESSMENT WIZARD ────────────────────────────────────────────────────────
const IMP_LABELS = ["","Nada importante","Pouco importante","Importante","Muito importante","Imprescindível"];
const CRIT_LABELS = ["","Discordo Totalmente","Discordo","Neutro","Concordo","Concordo Totalmente"];

function StarRow({ value, onChange, labels }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:4 }}>
      {[1,2,3,4,5].map(v=>(
        <button key={v} onClick={()=>onChange(v)} title={labels[v]}
          style={{ width:30, height:30, borderRadius:6, border:"none", cursor:"pointer", fontWeight:700, fontSize:13,
            background: v<=value ? C.navy : C.gray100, color: v<=value ? C.white : C.gray400, transition:"all .12s" }}>
          {v}
        </button>
      ))}
      <span style={{ fontSize:11, color:C.gray500, marginLeft:6 }}>{labels[value]||""}</span>
    </div>
  );
}

function AssessmentWizard({ product, onBack }) {
  const { store, currentUser, createAssessment, saveAssessment, submitAssessment, canEvaluate, showToast } = useApp();

  const [viewMode, setViewMode] = useState(!canEvaluate(product.id));
  const [selectedAssId, setSelectedAssId] = useState(null);
  const submitted = store.assessments.filter(a=>a.productId===product.id&&a.status==="submitted")
    .sort((a,b)=>new Date(b.submittedAt)-new Date(a.submittedAt));

  const draft = store.assessments.find(a=>a.productId===product.id&&a.userId===currentUser.id&&a.status==="draft");
  const [step, setStep] = useState(0);
  const [openPillar, setOpenPillar] = useState(PILLARS[0].id);

  const [ass, setAss] = useState(()=>{
    if(!canEvaluate(product.id)) return null;
    return draft || createAssessment(product.id);
  });

  const [importance, setImportance] = useState(ass?.importance||Object.fromEntries(PILLARS.map(p=>[p.id,3])));
  const [answers, setAnswers] = useState(ass?.answers||Object.fromEntries(CRITERIA.map(c=>[c.id,3])));

  const viewedAss = selectedAssId ? store.assessments.find(a=>a.id===selectedAssId) : submitted[0];

  function autosave(imp, ans) {
    if(ass) saveAssessment(ass.id, imp, ans);
  }

  const results = useMemo(()=>calcResults(importance,answers),[importance,answers]);
  const viewResults = useMemo(()=>viewedAss?calcResults(viewedAss.importance,viewedAss.answers):null,[viewedAss]);

  function handleSubmit() {
    saveAssessment(ass.id, importance, answers);
    submitAssessment(ass.id);
    showToast("Avaliação submetida com sucesso!");
    setViewMode(true);
    setSelectedAssId(ass.id);
  }

  const STEPS = canEvaluate(product.id) ? ["Importância","Critérios","Revisão","Resultados"] : ["Resultados"];

  // Results panel
  function ResultsPanel({ res, assessment }) {
    const globalAvg = res.reduce((s,r)=>s+r.avg*r.peso,0);
    const level = getLevel(globalAvg);
    const scoreBF = res.reduce((s,r)=>s+r.bf*r.peso,0);
    const scoreTF = res.reduce((s,r)=>s+r.tf*r.peso,0);
    const scoreOF = res.reduce((s,r)=>s+r.of*r.peso,0);
    const radarData = PILLARS.map((p,i)=>({subject:p.id,avg:res[i].avg,imp:res[i].imp,meta:p.meta}));
    const barData = [...res].sort((a,b)=>b.priority-a.priority).map(r=>({name:r.id,priority:+r.priority.toFixed(2),avg:+r.avg.toFixed(2)}));
    const u = store.users.find(x=>x.id===assessment?.userId);

    return (
      <div>
        {assessment && <div style={{ background:C.blueLight, borderRadius:10, padding:"10px 16px", marginBottom:20, fontSize:13, color:C.blue, fontWeight:600 }}>
          📋 Avaliação de {u?.name} — {new Date(assessment.submittedAt||assessment.createdAt).toLocaleString("pt-BR")}
        </div>}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr", gap:14, marginBottom:20 }}>
          <div style={{ ...card, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", background:C.navy }}>
            <ScoreRing score={globalAvg} level={level} size={100}/>
            <div style={{ color:C.white, fontWeight:700, fontSize:13, marginTop:8, textAlign:"center" }}>{product.name}</div>
          </div>
          {[{label:"Business Fit",val:scoreBF,col:"#059669"},{label:"Technical Fit",val:scoreTF,col:C.blue},{label:"Operational Fit",val:scoreOF,col:C.orange}].map(k=>(
            <div key={k.label} style={{ ...card, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center" }}>
              <div style={{ fontSize:11, color:C.gray500, textTransform:"uppercase", letterSpacing:.5, marginBottom:6 }}>{k.label}</div>
              <div style={{ fontSize:32, fontWeight:800, color:k.col }}>{k.val.toFixed(3)}</div>
            </div>
          ))}
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:16 }}>
          <div style={card}>
            <div style={{ fontWeight:700, color:C.navy, marginBottom:12, fontSize:13 }}>Radar — Score × Importância × Meta</div>
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart data={radarData}>
                <PolarGrid/><PolarAngleAxis dataKey="subject" tick={{fontSize:10}}/>
                <PolarRadiusAxis angle={30} domain={[0,5]} tick={{fontSize:9}}/>
                <Radar name="Média" dataKey="avg" stroke={C.blue} fill={C.blue} fillOpacity={.25}/>
                <Radar name="Importância" dataKey="imp" stroke={C.orange} fill={C.orange} fillOpacity={.15}/>
                <Radar name="Meta" dataKey="meta" stroke={C.green} fill={C.green} fillOpacity={.1} strokeDasharray="4 2"/>
                <Legend iconSize={8} wrapperStyle={{fontSize:11}}/><Tooltip formatter={v=>v.toFixed(2)}/>
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div style={card}>
            <div style={{ fontWeight:700, color:C.navy, marginBottom:12, fontSize:13 }}>Prioridade por Pilar</div>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={barData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false}/>
                <XAxis type="number" tick={{fontSize:10}}/>
                <YAxis dataKey="name" type="category" tick={{fontSize:10}} width={46}/>
                <Tooltip formatter={v=>v.toFixed(2)}/>
                <Bar dataKey="priority" name="Prioridade" radius={4}>
                  {barData.map((_,i)=><Cell key={i} fill={i===0?C.orange:i===1?"#f59e0b":C.blue}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={{ ...card, padding:0, overflow:"hidden", marginBottom:16 }}>
          <div style={{ padding:"14px 20px", borderBottom:`1px solid ${C.gray200}`, fontWeight:700, color:C.navy, fontSize:13 }}>Tabela Detalhada</div>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12 }}>
              <thead><tr style={{ background:C.gray50 }}>
                {["Id","Pilar","Imp","Média","Gap Imp","Prior.","Meta","Gap Meta","Gap Adj","GapM Adj","BF","TF","OF"].map(h=>(
                  <th key={h} style={{ padding:"8px 10px", textAlign:"center", fontWeight:700, color:C.gray500, borderBottom:`1px solid ${C.gray200}`, whiteSpace:"nowrap", fontSize:11 }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {res.map((r,i)=>(
                  <tr key={r.id} style={{ background:i%2?C.gray50:C.white }}>
                    <td style={{ padding:"7px 10px", fontWeight:700, color:C.orange, textAlign:"center" }}>{r.id}</td>
                    <td style={{ padding:"7px 10px", color:C.gray700, whiteSpace:"nowrap" }}>{r.name}</td>
                    <td style={{ padding:"7px 10px", textAlign:"center", fontWeight:600 }}>{r.imp}</td>
                    <td style={{ padding:"7px 10px", textAlign:"center", fontWeight:700, color:r.avg>=r.meta?C.green:C.red }}>{r.avg.toFixed(2)}</td>
                    <td style={{ padding:"7px 10px", textAlign:"center", color:r.gapImp>0?C.red:C.green }}>{r.gapImp.toFixed(2)}</td>
                    <td style={{ padding:"7px 10px", textAlign:"center", fontWeight:600 }}>{r.priority.toFixed(2)}</td>
                    <td style={{ padding:"7px 10px", textAlign:"center" }}>{r.meta}</td>
                    <td style={{ padding:"7px 10px", textAlign:"center", color:r.gapMeta>0?C.red:C.green }}>{r.gapMeta.toFixed(2)}</td>
                    <td style={{ padding:"7px 10px", textAlign:"center" }}>{r.gapImpAdj>0?r.gapImpAdj.toFixed(2):"—"}</td>
                    <td style={{ padding:"7px 10px", textAlign:"center" }}>{r.gapMetaAdj>0?r.gapMetaAdj.toFixed(2):"—"}</td>
                    <td style={{ padding:"7px 10px", textAlign:"center" }}>{r.bf.toFixed(3)}</td>
                    <td style={{ padding:"7px 10px", textAlign:"center" }}>{r.tf.toFixed(3)}</td>
                    <td style={{ padding:"7px 10px", textAlign:"center" }}>{r.of.toFixed(3)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div style={card}>
          <div style={{ fontWeight:700, color:C.navy, marginBottom:12, fontSize:13 }}>Score por Pilar</div>
          {[...res].sort((a,b)=>b.avg-a.avg).map(r=>{
            const lv=getLevel(r.avg); const lc=LEVEL_COLOR[lv];
            return (
              <div key={r.id} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:8 }}>
                <div style={{ width:52, fontWeight:700, fontSize:12, color:C.navy, textAlign:"right" }}>{r.id}</div>
                <div style={{ flex:1, height:20, background:C.gray100, borderRadius:4, overflow:"hidden" }}>
                  <div style={{ height:"100%", width:`${(r.avg/5)*100}%`, background:lc, borderRadius:4, display:"flex", alignItems:"center", justifyContent:"flex-end", paddingRight:8 }}>
                    <span style={{ fontSize:11, color:C.white, fontWeight:700 }}>{r.avg.toFixed(2)}</span>
                  </div>
                </div>
                <span style={{ width:32, fontSize:11, fontWeight:700, color:lc }}>{lv}</span>
                <span style={{ width:52, fontSize:11, color:C.gray500 }}>meta:{r.meta}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display:"flex", alignItems:"center", gap:16, marginBottom:24 }}>
        <button style={btn("ghost",{padding:"8px 14px"})} onClick={onBack}>← Voltar</button>
        <div>
          <h1 style={{ margin:0, fontSize:20, fontWeight:800, color:C.navy }}>{product.name}</h1>
          <p style={{ margin:"2px 0 0", fontSize:13, color:C.gray500 }}>
            {product.community||""} {product.tier?`· ${product.tier}`:""} · {submitted.length} avaliação(ões)
          </p>
        </div>
      </div>

      {/* Historical selector */}
      {submitted.length>0 && (
        <div style={{ ...card, marginBottom:20, display:"flex", alignItems:"center", gap:16, flexWrap:"wrap" }}>
          <div style={{ fontWeight:600, fontSize:13, color:C.navy }}>📊 Histórico de avaliações:</div>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
            {submitted.map(a=>{
              const u = store.users.find(x=>x.id===a.userId);
              const res2 = calcResults(a.importance,a.answers);
              const avg2 = res2.reduce((s,r)=>s+r.avg*r.peso,0);
              return (
                <button key={a.id} onClick={()=>{ setSelectedAssId(a.id); setViewMode(true); }}
                  style={{ ...btn(viewedAss?.id===a.id?"navy":"ghost",{fontSize:12,padding:"6px 14px"}) }}>
                  {u?.name} · {new Date(a.submittedAt).toLocaleDateString("pt-BR")} · {avg2.toFixed(1)}
                </button>
              );
            })}
          </div>
          {canEvaluate(product.id) && !viewMode && (
            <button style={btn("primary",{fontSize:12,padding:"6px 14px",marginLeft:"auto"})} onClick={()=>setViewMode(false)}>
              ✏️ Nova avaliação
            </button>
          )}
          {canEvaluate(product.id) && viewMode && !draft && (
            <button style={btn("primary",{fontSize:12,padding:"6px 14px",marginLeft:"auto"})} onClick={()=>{ const na=createAssessment(product.id); setAss(na); setViewMode(false); setStep(0); }}>
              + Nova avaliação
            </button>
          )}
        </div>
      )}

      {/* View mode */}
      {viewMode && viewedAss && (
        <ResultsPanel res={viewResults} assessment={viewedAss}/>
      )}

      {/* No submissions yet, just view placeholder */}
      {viewMode && !viewedAss && submitted.length===0 && (
        <div style={card}><Empty icon="📋" text="Nenhuma avaliação submetida ainda para este produto."/></div>
      )}

      {/* Edit/Wizard mode */}
      {!viewMode && ass && (
        <div>
          {/* Step tabs */}
          <div style={{ display:"flex", gap:4, marginBottom:24, background:C.gray100, borderRadius:12, padding:6, width:"fit-content" }}>
            {STEPS.map((s,i)=>(
              <button key={s} onClick={()=>setStep(i)}
                style={{ padding:"8px 18px", borderRadius:8, border:"none", cursor:"pointer", fontSize:13, fontWeight:600,
                  background:step===i?C.white:"transparent", color:step===i?C.navy:C.gray500,
                  boxShadow:step===i?"0 1px 4px rgba(0,0,0,.1)":"none" }}>
                {i+1}. {s}
              </button>
            ))}
          </div>

          {/* Step 0: Importância */}
          {step===0 && (
            <div>
              <div style={{ ...card, marginBottom:16, background:C.blueLight, border:"none" }}>
                <p style={{ margin:0, fontSize:13, color:C.blue }}>Avalie a importância de cada pilar no contexto de <strong>{product.name}</strong>.</p>
              </div>
              {PILLARS.map(p=>(
                <div key={p.id} style={{ ...card, marginBottom:12 }}>
                  <div style={{ display:"flex", alignItems:"flex-start", gap:14 }}>
                    <div style={{ width:44, height:44, background:C.navy, borderRadius:10, display:"flex", alignItems:"center", justifyContent:"center", color:C.white, fontWeight:800, fontSize:11, flexShrink:0 }}>{p.id}</div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontWeight:700, color:C.navy, marginBottom:2 }}>{p.name}</div>
                      <div style={{ fontSize:12, color:C.gray500, marginBottom:10 }}>{p.desc}</div>
                      <StarRow value={importance[p.id]} onChange={v=>{ const i2={...importance,[p.id]:v}; setImportance(i2); autosave(i2,answers); }} labels={IMP_LABELS}/>
                    </div>
                    <div style={{ fontSize:26, fontWeight:800, color:C.orange, minWidth:30, textAlign:"center" }}>{importance[p.id]}</div>
                  </div>
                </div>
              ))}
              <div style={{ display:"flex", gap:12, marginTop:8 }}>
                <button style={btn("primary")} onClick={()=>setStep(1)}>Próximo: Critérios →</button>
              </div>
            </div>
          )}

          {/* Step 1: Critérios */}
          {step===1 && (
            <div>
              <div style={{ ...card, marginBottom:16, background:"#fffbeb", border:"none" }}>
                <p style={{ margin:0, fontSize:13, color:C.amber }}>Atribua uma nota para cada critério. As respostas são salvas automaticamente.</p>
              </div>
              {PILLARS.map(p=>{
                const pCrit = CRITERIA.filter(c=>c.pid===p.id);
                const isOpen = openPillar===p.id;
                const avgP = (pCrit.map(c=>answers[c.id]??3).reduce((a,b)=>a+b,0)/pCrit.length).toFixed(1);
                return (
                  <div key={p.id} style={{ marginBottom:10, border:`1px solid ${C.gray200}`, borderRadius:12, overflow:"hidden" }}>
                    <button onClick={()=>setOpenPillar(isOpen?null:p.id)}
                      style={{ width:"100%", background:isOpen?C.navy:C.white, border:"none", padding:"14px 20px", cursor:"pointer",
                        display:"flex", alignItems:"center", gap:12, textAlign:"left" }}>
                      <div style={{ width:34, height:34, background:isOpen?C.orange:C.gray100, borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:800, fontSize:11, color:isOpen?C.white:C.navy, flexShrink:0 }}>{p.id}</div>
                      <div style={{ flex:1 }}>
                        <div style={{ fontWeight:700, fontSize:14, color:isOpen?C.white:C.navy }}>{p.name}</div>
                        <div style={{ fontSize:12, color:isOpen?"rgba(255,255,255,.55)":C.gray500 }}>{pCrit.length} critérios · Média: {avgP} · Meta: {p.meta}</div>
                      </div>
                      <span style={{ color:isOpen?C.orange:C.gray400, fontSize:18 }}>{isOpen?"▲":"▼"}</span>
                    </button>
                    {isOpen && (
                      <div style={{ padding:"4px 20px 16px" }}>
                        {pCrit.map((c,ci)=>(
                          <div key={c.id} style={{ borderBottom:ci<pCrit.length-1?`1px solid ${C.gray100}`:"none", padding:"14px 0" }}>
                            <div style={{ fontSize:13, color:C.gray700, marginBottom:10, lineHeight:1.5 }}>
                              <span style={{ color:C.gray400, marginRight:6, fontSize:12 }}>{ci+1}.</span>{c.text}
                            </div>
                            <StarRow value={answers[c.id]??3} onChange={v=>{ const a2={...answers,[c.id]:v}; setAnswers(a2); autosave(importance,a2); }} labels={CRIT_LABELS}/>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
              <div style={{ display:"flex", gap:12, marginTop:8 }}>
                <button style={btn("ghost")} onClick={()=>setStep(0)}>← Importância</button>
                <button style={btn("primary")} onClick={()=>setStep(2)}>Revisar e Enviar →</button>
              </div>
            </div>
          )}

          {/* Step 2: Review */}
          {step===2 && (
            <div>
              <div style={{ ...card, marginBottom:20 }}>
                <h3 style={{ margin:"0 0 16px", color:C.navy, fontSize:15 }}>Revisão da Avaliação</h3>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12 }}>
                  {PILLARS.map((p,i)=>(
                    <div key={p.id} style={{ padding:"12px 14px", background:C.gray50, borderRadius:10, borderLeft:`3px solid ${C.orange}` }}>
                      <div style={{ fontWeight:700, fontSize:12, color:C.navy }}>{p.id} — Importância: {importance[p.id]}</div>
                      <div style={{ fontSize:11, color:C.gray500, marginTop:2 }}>Média: {results[i].avg.toFixed(2)} · Meta: {p.meta}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ ...card, marginBottom:20, background:"#f0fdf4", border:"none" }}>
                <p style={{ margin:0, fontSize:14, color:C.green, fontWeight:600 }}>✅ Ao submeter, a avaliação ficará salva e será incluída no histórico do produto.</p>
              </div>
              <div style={{ display:"flex", gap:12 }}>
                <button style={btn("ghost")} onClick={()=>setStep(1)}>← Editar Critérios</button>
                <button style={btn("success",{fontSize:15,padding:"12px 28px"})} onClick={handleSubmit}>✅ Submeter Avaliação</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── ASSESSMENTS PAGE ─────────────────────────────────────────────────────────
function AssessmentsPage({ onAssess, store: _s }) {
  const { store, currentUser, accessibleProducts } = useApp();
  const [filterProduct, setFilterProduct] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  const myProducts = accessibleProducts();
  const assessments = store.assessments.filter(a=>
    (currentUser.role==="admin" || myProducts.some(p=>p.id===a.productId)) &&
    (filterProduct==="all"||a.productId===filterProduct) &&
    (filterStatus==="all"||a.status===filterStatus)
  ).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));

  return (
    <div>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:24 }}>
        <div>
          <h1 style={{ margin:0, fontSize:22, fontWeight:800, color:C.navy }}>Avaliações</h1>
          <p style={{ margin:"2px 0 0", fontSize:13, color:C.gray500 }}>{assessments.length} avaliação(ões) encontrada(s)</p>
        </div>
        <div style={{ display:"flex", gap:12 }}>
          <select style={{ ...input, width:200 }} value={filterProduct} onChange={e=>setFilterProduct(e.target.value)}>
            <option value="all">Todos os produtos</option>
            {myProducts.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select style={{ ...input, width:160 }} value={filterStatus} onChange={e=>setFilterStatus(e.target.value)}>
            <option value="all">Todos os status</option>
            <option value="draft">Rascunho</option>
            <option value="submitted">Submetida</option>
          </select>
        </div>
      </div>

      <div style={{ ...card, padding:0, overflow:"hidden" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead>
            <tr style={{ background:C.gray50 }}>
              {["Produto","Avaliador","Score","Status","Criada em","Submetida em","Ação"].map(h=>(
                <th key={h} style={{ padding:"10px 16px", textAlign:"left", fontSize:11, fontWeight:700, color:C.gray500, textTransform:"uppercase", letterSpacing:.5, borderBottom:`1px solid ${C.gray200}` }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {assessments.map(a=>{
              const p = store.products.find(x=>x.id===a.productId);
              const u = store.users.find(x=>x.id===a.userId);
              const res = a.status==="submitted" ? calcResults(a.importance,a.answers) : null;
              const avg = res ? res.reduce((s,r)=>s+r.avg*r.peso,0) : null;
              const lv = avg!=null ? getLevel(avg) : null;
              return (
                <tr key={a.id} style={{ borderBottom:`1px solid ${C.gray100}` }}>
                  <td style={{ padding:"12px 16px", fontWeight:700, fontSize:13, color:C.navy }}>{p?.name||"—"}</td>
                  <td style={{ padding:"12px 16px" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                      <Avatar name={u?.name||"?"} size={28}/>
                      <span style={{ fontSize:13, color:C.gray700 }}>{u?.name}</span>
                    </div>
                  </td>
                  <td style={{ padding:"12px 16px" }}>
                    {avg!=null ? (
                      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                        <ScoreRing score={avg} level={lv} size={44}/>
                      </div>
                    ) : <span style={{ color:C.gray400, fontSize:12 }}>Rascunho</span>}
                  </td>
                  <td style={{ padding:"12px 16px" }}>
                    <Pill label={a.status==="submitted"?"Submetida":"Rascunho"} color={a.status==="submitted"?"green":"amber"}/>
                  </td>
                  <td style={{ padding:"12px 16px", fontSize:12, color:C.gray500 }}>{new Date(a.createdAt).toLocaleDateString("pt-BR")}</td>
                  <td style={{ padding:"12px 16px", fontSize:12, color:C.gray500 }}>{a.submittedAt?new Date(a.submittedAt).toLocaleDateString("pt-BR"):"—"}</td>
                  <td style={{ padding:"12px 16px" }}>
                    <button style={btn("ghost",{fontSize:12,padding:"4px 12px"})} onClick={()=>p&&onAssess(p,"view")}>Ver</button>
                  </td>
                </tr>
              );
            })}
            {assessments.length===0 && <tr><td colSpan={7}><Empty icon="📋" text="Nenhuma avaliação encontrada."/></td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
function MainApp() {
  const { currentUser, store } = useApp();
  const [page, setPage] = useState("dashboard");
  const [assessProduct, setAssessProduct] = useState(null);

  function handleAssess(product, mode) {
    setAssessProduct({ product, mode: mode||"assess" });
    setPage("assess-detail");
  }

  if (page==="assess-detail" && assessProduct) {
    return (
      <div style={{ display:"flex", minHeight:"100vh" }}>
        <Sidebar page="assess" setPage={(p)=>{ setPage(p); setAssessProduct(null); }}/>
        <main style={{ flex:1, padding:32, overflowY:"auto" }}>
          <AssessmentWizard product={assessProduct.product} onBack={()=>{ setPage("products"); setAssessProduct(null); }}/>
        </main>
      </div>
    );
  }

  return (
    <div style={{ display:"flex", minHeight:"100vh", background:C.gray50 }}>
      <Sidebar page={page} setPage={setPage}/>
      <main style={{ flex:1, padding:32, overflowY:"auto", minWidth:0 }}>
        {page==="dashboard"  && <DashboardPage setPage={setPage}/>}
        {page==="products"   && <ProductsPage setPage={setPage} onAssess={handleAssess}/>}
        {page==="assess"     && <AssessmentsPage onAssess={handleAssess} store={store}/>}
        {page==="users"      && currentUser.role==="admin" && <UsersPage/>}
        {page==="accesses"   && currentUser.role==="admin" && <AccessesPage/>}
        {page==="audit"      && currentUser.role==="admin" && <AuditPage/>}
      </main>
    </div>
  );
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <AppProvider>
      <RootRouter/>
    </AppProvider>
  );
}

function RootRouter() {
  const { currentUser } = useApp();
  return currentUser ? <MainApp/> : <LoginScreen/>;
}
