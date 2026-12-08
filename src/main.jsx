import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Area, AreaChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowUpRight, BarChart3, BriefcaseBusiness, Calculator, Check, ChevronDown, Clipboard, Download, Gem, HeartPulse, Info, Moon, PiggyBank, Plus, RefreshCw, ShieldCheck, Sparkles, Sun, WalletCards, X } from 'lucide-react';
import './styles.css';

export const RULE = { living: 50, emergency: 10, health: 5, investments: 25, fun: 10 };
export const COLORS = { living: '#72809a', emergency: '#44b7a5', health: '#73b7d8', investments: '#28be83', fun: '#9579e8' };
export const INVESTMENTS = [
  { key: 'index', label: 'Index / Flexi-cap funds', portfolio: 42, income: 10.5, color: '#28be83' },
  { key: 'mid', label: 'Mid-cap / Small-cap funds', portfolio: 12, income: 3, color: '#48cfa1' },
  { key: 'stocks', label: 'Direct stocks', portfolio: 6, income: 1.5, color: '#80e3bd' },
  { key: 'bonds', label: 'AAA-rated bonds', portfolio: 30, income: 7.5, color: '#6d94b3' },
  { key: 'gold', label: 'Gold / Gold ETFs', portfolio: 10, income: 2.5, color: '#d8aa4b' },
];
const quickIncome = [25000, 30000, 50000, 75000, 100000, 200000];
export const CURRENCIES = {
  INR: { code: 'INR', name: 'Indian Rupee', symbol: '₹', rate: 1, locale: 'en-IN' },
  USD: { code: 'USD', name: 'US Dollar', symbol: '$', rate: 0.012, locale: 'en-US' },
  EUR: { code: 'EUR', name: 'Euro', symbol: '€', rate: 0.011, locale: 'de-DE' },
  GBP: { code: 'GBP', name: 'British Pound', symbol: '£', rate: 0.0095, locale: 'en-GB' },
  AED: { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ', rate: 0.044, locale: 'en-AE' },
};
const defaultState = { income: 30000, currency: 'INR', currentFund: 0, coverage: 6, postEmergency: false, redirectHealth: 0, years: 20, corpus: 0, equityReturn: 12, bondReturn: 7, goldReturn: 8, increment: 8, inflation: 6, useInflation: false, theme: 'dark' };
let activeCurrency = 'INR';
const DISPLAY_CURRENCY = {
  INR: { symbol: '\u20b9', rate: 1, locale: 'en-IN' },
  USD: { symbol: '$', rate: 0.012, locale: 'en-US' },
  EUR: { symbol: '\u20ac', rate: 0.011, locale: 'de-DE' },
  GBP: { symbol: '\u00a3', rate: 0.0095, locale: 'en-GB' },
  AED: { symbol: '\u062f.\u0625', rate: 0.044, locale: 'en-AE' },
};
const displayMoney = (value, currency = 'INR') => {
  const config = DISPLAY_CURRENCY[currency] || DISPLAY_CURRENCY.INR;
  const amount = Math.round((Number(value) || 0) * config.rate);
  if (currency === 'INR') {
    if (amount >= 10000000) return `${config.symbol}${(amount / 10000000).toLocaleString('en-IN', { maximumFractionDigits: 2 })} Cr`;
    if (amount >= 100000) return `${config.symbol}${(amount / 100000).toLocaleString('en-IN', { maximumFractionDigits: 2 })} Lakh`;
    return `${config.symbol}${amount.toLocaleString('en-IN')}`;
  }
  const abs = Math.abs(amount);
  if (abs >= 1000000000) return `${config.symbol}${(amount / 1000000000).toLocaleString(config.locale, { maximumFractionDigits: 2 })}B`;
  if (abs >= 1000000) return `${config.symbol}${(amount / 1000000).toLocaleString(config.locale, { maximumFractionDigits: 2 })}M`;
  if (abs >= 1000) return `${config.symbol}${(amount / 1000).toLocaleString(config.locale, { maximumFractionDigits: 1 })}K`;
  return `${config.symbol}${amount.toLocaleString(config.locale)}`;
};
const formatCurrencyAmount = (value, currency = 'INR') => {
  const config = DISPLAY_CURRENCY[currency] || DISPLAY_CURRENCY.INR;
  const amount = Math.round(Number(value) || 0);
  if (currency === 'INR') {
    if (amount >= 10000000) return `${config.symbol}${(amount / 10000000).toLocaleString('en-IN', { maximumFractionDigits: 2 })} Cr`;
    if (amount >= 100000) return `${config.symbol}${(amount / 100000).toLocaleString('en-IN', { maximumFractionDigits: 2 })} Lakh`;
    return `${config.symbol}${amount.toLocaleString('en-IN')}`;
  }
  const abs = Math.abs(amount);
  if (abs >= 1000000000) return `${config.symbol}${(amount / 1000000000).toLocaleString(config.locale, { maximumFractionDigits: 2 })}B`;
  if (abs >= 1000000) return `${config.symbol}${(amount / 1000000).toLocaleString(config.locale, { maximumFractionDigits: 2 })}M`;
  if (abs >= 1000) return `${config.symbol}${(amount / 1000).toLocaleString(config.locale, { maximumFractionDigits: 1 })}K`;
  return `${config.symbol}${amount.toLocaleString(config.locale)}`;
};

const money = (value) => `₹${Math.round(Number(value) || 0).toLocaleString('en-IN')}`;
const pct = (value) => `${Number(value).toFixed(value % 1 ? 1 : 0)}%`;
const clamp = (n, min, max) => { const value = Number(n); return Math.min(max, Math.max(min, Number.isFinite(value) ? value : min)); };
const formatDate = (date) => date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });

function calculate(state) {
  const income = Math.max(0, Number(state.income) || 0);
  const living = income * RULE.living / 100;
  const baseHealth = income * RULE.health / 100;
  const fun = income * RULE.fun / 100;
  const coverage = clamp(state.coverage, 1, 24);
  const essential = living + baseHealth;
  const target = essential * coverage;
  const currentFund = Math.max(0, Number(state.currentFund) || 0);
  const done = target > 0 && currentFund >= target;
  const postEmergency = Boolean(state.postEmergency && done);
  const emergency = postEmergency ? 0 : income * RULE.emergency / 100;
  const health = income * (RULE.health + (postEmergency ? Number(state.redirectHealth) || 0 : 0)) / 100;
  const investments = income * (RULE.investments + (postEmergency ? 10 - (Number(state.redirectHealth) || 0) : 0)) / 100;
  const remaining = Math.max(0, target - (Number(state.currentFund) || 0));
  const contribution = postEmergency ? 0 : income * RULE.emergency / 100;
  const months = remaining === 0 ? 0 : contribution > 0 ? Math.ceil(remaining / contribution) : null;
  const baseIndex = income * 10.5 / 100;
  const index = baseIndex + (postEmergency ? income * (10 - (Number(state.redirectHealth) || 0)) / 100 : 0);
  const allocation = [
    { name: 'Living expenses', key: 'living', value: living, percent: RULE.living, color: COLORS.living },
    { name: 'Emergency fund', key: 'emergency', value: emergency, percent: postEmergency ? 0 : RULE.emergency, color: COLORS.emergency },
    { name: 'Health insurance', key: 'health', value: health, percent: RULE.health + (postEmergency ? Number(state.redirectHealth) || 0 : 0), color: COLORS.health },
    { name: 'Investments', key: 'investments', value: investments, percent: RULE.investments + (postEmergency ? 10 - (Number(state.redirectHealth) || 0) : 0), color: COLORS.investments },
    { name: 'Fun & entertainment', key: 'fun', value: fun, percent: RULE.fun, color: COLORS.fun },
  ].filter((item) => item.percent > 0);
  const table = INVESTMENTS.map((item) => ({ ...item, monthly: investments * item.income / 25, annual: investments * item.income / 25 * 12 }));
  table[0].monthly += index - table[0].monthly;
  table[0].annual = table[0].monthly * 12;
  return { income, living, emergency, health, investments, fun, essential, target, remaining, contribution, months, done, allocation, table, index, completion: target ? Math.min(100, (Number(state.currentFund) || 0) / target * 100) : 0 };
}

function Card({ children, className = '' }) { return <section className={`card ${className}`}>{children}</section>; }
function SectionTitle({ eyebrow, title, icon: Icon, action }) { return <div className="section-title"><div><div className="eyebrow">{Icon && <Icon size={14} />}{eyebrow}</div><h2>{title}</h2></div>{action}</div>; }
function StatCard({ label, value, percent, icon: Icon, accent = 'green', help }) { return <div className={`stat-card ${accent}`}><div className="stat-top"><span>{label}</span><span className="icon-box"><Icon size={17} /></span></div><div className="stat-value">{value}</div><div className="stat-meta">{percent && <span>{percent}</span>}<span>{help}</span></div></div>; }
function Hint({ children }) { return <span className="hint" title={children}><Info size={13} /></span>; }
function ManagedInflationControl({ state, update }) {
  return <Card className="inflation-settings"><div className="inflation-header"><div><div className="eyebrow">Optional purchasing-power view</div><h2>Apply inflation adjustment?</h2><p>Keep this off for a nominal projection. Turn it on to include purchasing-power impact.</p></div><label className="toggle-line"><span className={`toggle ${state.useInflation ? 'on' : ''}`} onClick={() => update('useInflation', !state.useInflation)}><i /></span><span>{state.useInflation ? 'Included' : 'Not included'}</span></label></div>{state.useInflation && <div className="inflation-controls"><label>Annual inflation %<input type="number" min="0" max="100" step="0.1" value={state.inflation} onChange={(e) => update('inflation', Math.max(0, Number(e.target.value)))} /></label><div className="inflation-source"><small>Enter your own annual inflation assumption for the selected currency.</small></div></div>}</Card>;
}

function AllocationChart({ data, income, currency }) {
  return <div className="chart-wrap allocation-chart"><div className="donut"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={data} dataKey="value" nameKey="name" innerRadius="68%" outerRadius="92%" paddingAngle={3} stroke="none">{data.map((entry) => <Cell key={entry.key} fill={entry.color} />)}</Pie><Tooltip formatter={(v) => formatCurrencyAmount(v, currency)} contentStyle={{ background: '#192321', border: '1px solid #30443e', borderRadius: 10 }} /></PieChart></ResponsiveContainer><div className="donut-center"><span>Monthly income</span><strong>{money(income)}</strong></div></div><div className="legend-list">{data.map((item) => <div className="legend-row" key={item.key}><div><i style={{ background: item.color }} />{item.name}</div><strong>{pct(item.percent)} <span>{money(item.value)}</span></strong></div>)}</div></div>;
}
function InvestmentChart({ calc }) {
  const data = [{ name: 'Equity market', value: 60, color: '#28be83' }, { name: 'AAA-rated bonds', value: 30, color: '#6d94b3' }, { name: 'Gold / Gold ETFs', value: 10, color: '#d8aa4b' }];
  return <div className="chart-wrap investment-chart"><div className="donut small"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={data} dataKey="value" innerRadius="62%" outerRadius="90%" paddingAngle={3} stroke="none">{data.map((entry) => <Cell key={entry.name} fill={entry.color} />)}</Pie><Tooltip formatter={(v) => `${v}%`} contentStyle={{ background: '#192321', border: '1px solid #30443e', borderRadius: 10 }} /></PieChart></ResponsiveContainer><div className="donut-center"><span>of income</span><strong>{pct((calc.investments / calc.income || 0) * 100)}</strong></div></div><div className="legend-list compact">{data.map((item) => <div className="legend-row" key={item.name}><div><i style={{ background: item.color }} />{item.name}</div><strong>{item.value}%</strong></div>)}<div className="strategy-note"><Sparkles size={15} /> 60:30:10 strategy</div></div></div>;
}

function ProjectionCard({ state, update, projection, chartPoints }) {
  return <Card className="projection-card-new"><SectionTitle eyebrow="Look ahead" title="Long-term wealth projection" icon={ArrowUpRight} action={<span className="muted-label">Illustrative assumptions · not advice</span>} /><div className="projection-grid"><div className="projection-fields"><label>Investment duration <span>{state.years} years</span><input type="range" min="1" max="40" value={state.years} onChange={(e) => update('years', Number(e.target.value))} /></label><label>Existing corpus<input type="number" min="0" value={state.corpus} onChange={(e) => update('corpus', Math.max(0, Number(e.target.value)))} /></label><div className="mini-fields"><label>Equity return %<input type="number" value={state.equityReturn} onChange={(e) => update('equityReturn', Number(e.target.value))} /></label><label>Bond return %<input type="number" value={state.bondReturn} onChange={(e) => update('bondReturn', Number(e.target.value))} /></label><label>Gold return %<input type="number" value={state.goldReturn} onChange={(e) => update('goldReturn', Number(e.target.value))} /></label><label>Annual increment %<input type="number" value={state.increment} onChange={(e) => update('increment', Number(e.target.value))} /></label></div></div><div className="projection-chart"><div className="projection-summary"><div><span>Total capital invested</span><strong>{formatCurrencyAmount(projection.invested, state.currency)}</strong></div><div><span>Nominal final value</span><strong className="green-text">{formatCurrencyAmount(projection.final, state.currency)}</strong></div>{state.useInflation && <div><span>Value in today&apos;s money</span><strong>{formatCurrencyAmount(projection.real, state.currency)}</strong></div>}</div><ResponsiveContainer width="100%" height={220}><AreaChart data={chartPoints}><defs><linearGradient id="growth-clean" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#28be83" stopOpacity=".35" /><stop offset="100%" stopColor="#28be83" stopOpacity="0" /></linearGradient></defs><XAxis dataKey="year" tick={{ fill: '#8da19a', fontSize: 11 }} tickLine={false} axisLine={false} /><YAxis tickFormatter={(v) => formatCurrencyAmount(v, state.currency)} tick={{ fill: '#8da19a', fontSize: 11 }} tickLine={false} axisLine={false} width={62} /><Tooltip formatter={(v) => formatCurrencyAmount(v, state.currency)} contentStyle={{ background: '#192321', border: '1px solid #30443e', borderRadius: 10 }} /><Area type="monotone" dataKey="value" stroke="#28be83" strokeWidth={2.5} fill="url(#growth-clean)" /></AreaChart></ResponsiveContainer></div></div></Card>;
}

function App() {
  const [state, setState] = useState(() => { try { const saved = JSON.parse(localStorage.getItem('fac-state') || '{}'); return { ...defaultState, ...saved, coverage: Number(saved.coverage) >= 1 ? Number(saved.coverage) : defaultState.coverage, postEmergency: Boolean(saved.postEmergency) }; } catch { return defaultState; } });
  const [view, setView] = useState('monthly');
  const [equityOpen, setEquityOpen] = useState(false);
  const [toast, setToast] = useState('');
  const calc = useMemo(() => calculate(state), [state]);
  useEffect(() => { if (state.postEmergency && !calc.done) setState((current) => ({ ...current, postEmergency: false })); }, [state.postEmergency, calc.done]);
  useEffect(() => { localStorage.setItem('fac-state', JSON.stringify(state)); document.documentElement.dataset.theme = state.theme; }, [state]);
  useEffect(() => {
    const walker = document.createTreeWalker(document.querySelector('.app-shell'), NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      if (!node.parentElement.closest('input, textarea, script, style') && /₹[\d,]+/.test(node.nodeValue)) {
        node.nodeValue = node.nodeValue.replace(/₹([\d,]+)/g, (_, raw) => formatCurrencyAmount(Number(raw.replace(/,/g, '')), state.currency));
      }
    });
    document.querySelectorAll('.projection-chart .recharts-yAxis .recharts-text').forEach((node) => {
      const match = node.textContent.match(/₹([\d.]+)L/);
      if (match) node.textContent = formatCurrencyAmount(Number(match[1]) * 100000, state.currency);
    });
  }, [state.currency, calc]);
  const update = (key, value) => setState((s) => ({ ...s, [key]: key === 'postEmergency' && !calc.done ? false : value }));
  const showToast = (message) => { setToast(message); window.setTimeout(() => setToast(''), 2200); };
  const reset = () => { setState(defaultState); showToast('Calculator reset'); };
  const exportCsv = () => { const rows = [['Financial Allocation Calculator'], ['Category', 'Percentage', 'Monthly allocation', 'Annual allocation'], ...calc.allocation.map((a) => [a.name, `${a.percent}%`, money(a.value), money(a.value * 12)])]; const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'financial-allocation.csv'; a.click(); URL.revokeObjectURL(url); showToast('CSV exported'); };
  const copySummary = async () => { await navigator.clipboard?.writeText(`Financial Allocation Plan\nMonthly income: ${money(calc.income)}\nLiving: ${money(calc.living)}\nEmergency fund: ${money(calc.emergency)}\nHealth insurance: ${money(calc.health)}\nInvestments: ${money(calc.investments)}\nFun: ${money(calc.fun)}`); showToast('Summary copied'); };
  const projection = useMemo(() => { let portfolio = Number(state.corpus) || 0; let invested = 0; const points = [{ year: 0, value: portfolio }]; const equity = Number(state.equityReturn) / 100 / 12, bond = Number(state.bondReturn) / 100 / 12, gold = Number(state.goldReturn) / 100 / 12; for (let year = 1; year <= Number(state.years); year++) { for (let month = 0; month < 12; month++) { const inc = calc.income * Math.pow(1 + Number(state.increment) / 100, year - 1); const monthly = calc.investments * Math.pow(1 + Number(state.increment) / 100, year - 1); invested += monthly; portfolio = portfolio * (1 + equity * .6 + bond * .3 + gold * .1) + monthly; } points.push({ year, value: portfolio }); } return { points, invested, final: portfolio, real: portfolio / Math.pow(1 + Number(state.inflation) / 100, Number(state.years)) }; }, [state, calc.investments, calc.income]);
  const chartPoints = useMemo(() => projection.points.map((point) => ({ ...point, value: state.useInflation ? point.value / Math.pow(1 + Number(state.inflation) / 100, point.year) : point.value })), [projection.points, state.useInflation, state.inflation]);
  return <div className="app-shell"><ManagedInflationControl state={state} update={update} />
    <header className="topbar"><div className="brand"><div className="brand-mark"><BarChart3 size={19} /></div><div><strong>wealth<span>frame</span></strong><small>Financial allocation calculator</small></div></div><div className="top-actions"><button className="icon-button" title="Toggle theme" onClick={() => update('theme', state.theme === 'dark' ? 'light' : 'dark')}>{state.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button><button className="button subtle" onClick={reset}><RefreshCw size={15} /> Reset</button><button className="button primary" onClick={exportCsv}><Download size={15} /> Export plan</button></div></header>
    <main className="container"><div className="hero"><div><p className="eyebrow green"><Sparkles size={14} /> Your personal money operating system</p><h1>Make every rupee<br /><em>work harder.</em></h1><p className="hero-copy">A simple, intentional framework for balancing the life you live today with the wealth you’re building for tomorrow.</p></div><div className="rule-chip"><div className="rule-orb">50<br /><span>10</span></div><div><strong>50 · 10 · 5 · 25 · 10</strong><span>A balanced allocation rule</span></div></div></div>
      <Card className="income-card"><div className="income-label"><span className="icon-box"><WalletCards size={18} /></span><div><span className="eyebrow">Start here</span><h2>What’s your monthly take-home?</h2></div></div><div className="income-input"><select className="currency-select" value={state.currency} onChange={(e) => { const next = e.target.value; const oldRate = DISPLAY_CURRENCY[state.currency]?.rate || 1; const nextRate = DISPLAY_CURRENCY[next]?.rate || 1; setState((s) => ({ ...s, currency: next, income: Math.round(Number(s.income || 0) * oldRate / nextRate), currentFund: Math.round(Number(s.currentFund || 0) * oldRate / nextRate), corpus: Math.round(Number(s.corpus || 0) * oldRate / nextRate) })); }} aria-label="Currency"><option value="INR">INR ₹</option><option value="USD">USD $</option><option value="EUR">EUR €</option><option value="GBP">GBP £</option><option value="AED">AED د.إ</option></select><span className="input-symbol">{DISPLAY_CURRENCY[state.currency]?.symbol}</span><input type="number" min="0" value={state.income} onChange={(e) => update('income', e.target.value === '' ? '' : Math.max(0, Number(e.target.value)))} aria-label="Monthly take-home income" /><span className="per-month">per month</span></div><div className="quick-picks"><span>Quick picks</span>{quickIncome.map((n) => <button className={Number(state.income) === Math.round(n * (DISPLAY_CURRENCY[state.currency]?.rate || 1)) ? 'active' : ''} key={n} onClick={() => update('income', Math.round(n * (DISPLAY_CURRENCY[state.currency]?.rate || 1)))}>{displayMoney(n, state.currency)}</button>)}</div></Card>
      <div className="view-switch"><button className={view === 'monthly' ? 'active' : ''} onClick={() => setView('monthly')}>Monthly view</button><button className={view === 'annual' ? 'active' : ''} onClick={() => setView('annual')}>Annual view</button></div>
      <div className="stats-grid"><StatCard label="Monthly income" value={money(calc.income * (view === 'annual' ? 12 : 1))} icon={WalletCards} accent="blue" help="Take-home pay" /><StatCard label="Living expenses" value={money(calc.living * (view === 'annual' ? 12 : 1))} percent="50%" icon={BriefcaseBusiness} accent="slate" help="Your foundation" /><StatCard label="Monthly investments" value={money(calc.investments * (view === 'annual' ? 12 : 1))} percent={pct((calc.investments / calc.income || 0) * 100)} icon={ArrowUpRight} accent="green" help={view === 'annual' ? 'Annual total' : 'Building wealth'} /><StatCard label="Emergency target" value={money(calc.target)} percent={`${state.coverage} months`} icon={ShieldCheck} accent="teal" help="Essential expenses" /><StatCard label="Health insurance" value={money(calc.health)} percent={pct((calc.health / calc.income || 0) * 100)} icon={HeartPulse} accent="lavender" help="Protecting health" /><StatCard label="Fun budget" value={money(calc.fun)} percent="10%" icon={Gem} accent="gold" help="Enjoy the present" /></div>
      <div className="section-grid"><Card><SectionTitle eyebrow="The big picture" title="Where your income goes" icon={Calculator} action={<Hint>Every rupee is assigned a job. Adjust income above to see the plan update instantly.</Hint>} /><AllocationChart data={calc.allocation} income={calc.income} /></Card><Card><SectionTitle eyebrow="The wealth engine" title="Inside your investments" icon={BarChart3} action={<span className="pill green-pill">{pct((calc.investments / calc.income || 0) * 100)} of income</span>} /><InvestmentChart calc={calc} /><div className="investment-table"><div className="table-head"><span>Asset allocation</span><span>Monthly</span><span>Annual</span></div>{calc.table.map((item) => <React.Fragment key={item.key}><button className="table-row" onClick={() => item.key === 'index' && setEquityOpen(!equityOpen)}><span><i style={{ background: item.color }} />{item.label}{item.key === 'index' && <ChevronDown size={15} className={equityOpen ? 'rotate' : ''} />}</span><span>{money(item.monthly)}</span><span>{money(item.annual)}</span></button>{item.key === 'index' && equityOpen && <div className="sub-rows"><div>70% Index / Flexi-cap <strong>{money(calc.investments * .42)}</strong></div><div>20% Mid / Small-cap <strong>{money(calc.investments * .12)}</strong></div><div>10% Direct stocks <strong>{money(calc.investments * .06)}</strong></div></div>}</React.Fragment>)}</div></Card></div>
      <Card className="emergency-card"><SectionTitle eyebrow="Your safety net" title="Emergency fund tracker" icon={ShieldCheck} action={calc.done ? <span className="status success"><Check size={14} /> Fully funded</span> : <span className="status"><span className="dot" /> In progress</span>} /><div className="emergency-layout"><div className="progress-panel"><div className="progress-top"><div><span>Progress</span><strong>{Math.round(calc.completion)}%</strong></div><div><span>Target</span><strong>{money(calc.target)}</strong></div></div><div className="progress-track"><div style={{ width: `${calc.completion}%` }} /></div><p>{calc.done ? 'Your emergency fund is ready to do its job.' : calc.months === null ? 'Add a monthly income to estimate your timeline.' : `${money(calc.remaining)} remaining · ${calc.months} months at the current contribution`}</p></div><div className="field-grid"><label>Current balance<input type="number" min="0" value={state.currentFund} onChange={(e) => update('currentFund', e.target.value === '' ? '' : Math.max(0, Number(e.target.value)))} /></label><label>Essential expenses<input type="text" value={formatCurrencyAmount(calc.essential, state.currency)} readOnly /></label><label>Coverage months<input type="number" min="1" max="24" value={state.coverage} onChange={(e) => update('coverage', e.target.value === '' ? '' : clamp(e.target.value, 1, 24))} /></label><label>Est. completion<input type="text" value={calc.done ? 'Complete' : calc.months === null ? '—' : formatDate(new Date(new Date().setMonth(new Date().getMonth() + calc.months)))} readOnly /></label></div></div></Card>
      <Card className="redirect-card"><div className="redirect-copy"><div className="eyebrow">When the safety net is ready</div><h2>Put your former 10% back to work.</h2><p>Once your emergency fund reaches its target, redirect that contribution toward stronger health cover or your core index strategy.</p><div className="callout"><Sparkles size={16} /><span>This is where the framework evolves from <strong>50 · 10 · 5 · 25 · 10</strong> into a <strong>50 · 5 · 35 · 10</strong> wealth-building rhythm.</span></div></div><div className="redirect-controls"><label className="toggle-line"><span className={`toggle ${state.postEmergency ? 'on' : ''}`} onClick={() => update('postEmergency', !state.postEmergency)}><i /></span><span>Emergency fund fully funded</span></label>{state.postEmergency ? <><div className="slider-label"><span>Additional health insurance</span><strong>{state.redirectHealth}%</strong></div><input className="range" type="range" min="0" max="10" step="1" value={state.redirectHealth} onChange={(e) => update('redirectHealth', Number(e.target.value))} /><div className="slider-balance"><span>Health <b>{state.redirectHealth}%</b></span><span>Index funds <b>{10 - state.redirectHealth}%</b></span></div><div className="redirect-result"><div><span>New monthly investments</span><strong>{money(calc.investments)}</strong></div><div><span>Index / Flexi-cap</span><strong>{money(calc.index)}</strong></div></div></> : <div className="disabled-message"><Info size={16} /> Mark the fund as fully funded to unlock the new allocation.</div>}</div></Card>
      <ProjectionCard state={state} update={update} projection={projection} chartPoints={chartPoints} />
      <section className="philosophy"><div><p className="eyebrow green"><Sparkles size={14} /> The philosophy</p><h2>A plan with room<br />for both <em>discipline</em><br />and delight.</h2></div><div className="principles">{[['50%', 'to sustain life.'], ['10%', 'to protect against uncertainty.'], ['5%', 'to protect health.'], ['25%', 'to build wealth.'], ['10%', 'to enjoy life.']].map(([number, text]) => <div className="principle" key={number}><strong>{number}</strong><span>{text}</span></div>)}<p className="disclaimer"><Info size={14} /> Emergency funds should stay liquid. AAA-rated bonds still carry risk, and real insurance needs may exceed this allocation. Returns are assumptions, not guarantees or personalised advice.</p></div></section>
      <footer><span>© 2026 wealthframe</span><span>Your data stays in this browser · No server, no tracking</span><div><button className="text-button" onClick={copySummary}><Clipboard size={14} /> Copy summary</button><button className="text-button" onClick={() => window.print()}><Download size={14} /> Print plan</button></div></footer>
    </main>{toast && <div className="toast"><Check size={16} /> {toast}</div>}
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
