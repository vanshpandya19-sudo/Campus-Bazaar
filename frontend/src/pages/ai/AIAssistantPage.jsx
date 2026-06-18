import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Send, RotateCcw, Copy, CheckCheck, Lightbulb, DollarSign, Shield, MessageSquare, TrendingUp, FileText } from 'lucide-react';
import { CATEGORIES, CONDITIONS } from '../../utils/constants';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const TABS = [
  { id: 'chat',        label: 'AI Chatbot',     icon: <MessageSquare size={16} />, color: 'from-blue-500 to-cyan-500' },
  { id: 'description', label: 'Description',    icon: <FileText size={16} />,      color: 'from-indigo-500 to-violet-600' },
  { id: 'price',       label: 'Price Estimator',icon: <DollarSign size={16} />,    color: 'from-emerald-500 to-teal-500' },
  { id: 'scam',        label: 'Scam Detector',  icon: <Shield size={16} />,        color: 'from-red-500 to-rose-500' },
  { id: 'title',       label: 'Title Generator',icon: <Lightbulb size={16} />,     color: 'from-amber-500 to-orange-500' },
  { id: 'tips',        label: 'Selling Tips',   icon: <TrendingUp size={16} />,    color: 'from-pink-500 to-rose-500' },
];

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={copy} className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-indigo-500 transition-colors">
      {copied ? <CheckCheck size={13} className="text-green-500" /> : <Copy size={13} />}
      {copied ? 'Copied!' : 'Copy'}
    </button>
  );
}

function ResultBox({ content, loading }) {
  if (loading) return (
    <div className="flex items-center gap-3 p-4 rounded-xl bg-[var(--bg-tertiary)]">
      <div className="w-5 h-5 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin shrink-0" />
      <span className="text-sm text-[var(--text-secondary)]">AI is thinking...</span>
    </div>
  );
  if (!content) return null;
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="p-4 rounded-xl bg-gradient-to-br from-indigo-50 to-violet-50 dark:from-indigo-900/20 dark:to-violet-900/20 border border-indigo-200 dark:border-indigo-800">
      <div className="flex items-start justify-between gap-2 mb-2">
        <span className="text-xs font-semibold text-indigo-500 flex items-center gap-1"><Sparkles size={12} /> AI Result</span>
        <CopyButton text={typeof content === 'string' ? content : JSON.stringify(content, null, 2)} />
      </div>
      <div className="text-sm text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap">
        {typeof content === 'string' ? content : <pre className="text-xs overflow-auto">{JSON.stringify(content, null, 2)}</pre>}
      </div>
    </motion.div>
  );
}

// ---- CHATBOT ----
function ChatbotTab() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hi! I'm CampusBuddy 🤖 — your AI marketplace assistant. Ask me about pricing, selling tips, product descriptions, or anything campus marketplace related!" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async e => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const userMsg = { role: 'user', content: input };
    setMessages(m => [...m, userMsg]);
    setInput('');
    setLoading(true);
    try {
      const { data } = await api.post('/ai/chat', {
        message: input,
        conversationHistory: messages.slice(-8)
      });
      setMessages(m => [...m, { role: 'assistant', content: data.response }]);
    } catch (err) {
      const detail = err.response?.data?.message || 'Unknown error occurred.';
      setMessages(m => [...m, { role: 'assistant', content: `⚠️ ${detail}` }]);
    } finally { setLoading(false); }
  };

  const quickPrompts = ['What\'s a fair price for a used laptop?', 'How do I avoid scams?', 'Tips for selling books fast', 'How to write a good listing?'];

  return (
    <div className="flex flex-col h-[520px]">
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold mr-2 mt-1 shrink-0">AI</div>
            )}
            <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
              msg.role === 'user'
                ? 'bg-gradient-to-br from-indigo-500 to-violet-600 text-white rounded-br-md'
                : 'bg-[var(--bg-tertiary)] text-[var(--text-primary)] rounded-bl-md'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold mr-2 shrink-0">AI</div>
            <div className="bg-[var(--bg-tertiary)] rounded-2xl rounded-bl-md px-4 py-3 flex gap-1.5">
              {[0,1,2].map(i => (
                <motion.div key={i} animate={{ y: [0,-5,0] }} transition={{ duration:0.6, repeat:Infinity, delay:i*0.15 }}
                  className="w-2 h-2 bg-[var(--text-secondary)] rounded-full" />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick prompts */}
      <div className="px-4 pb-2 flex gap-2 flex-wrap">
        {quickPrompts.map(p => (
          <button key={p} onClick={() => setInput(p)}
            className="text-xs px-3 py-1.5 rounded-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:border-indigo-400 hover:text-indigo-500 transition-all">
            {p}
          </button>
        ))}
      </div>

      <form onSubmit={send} className="p-4 border-t border-[var(--border-color)] flex gap-2">
        <input value={input} onChange={e => setInput(e.target.value)} placeholder="Ask CampusBuddy anything..."
          className="flex-1 input py-2.5 text-sm" />
        <button type="submit" disabled={!input.trim() || loading}
          className="p-2.5 bg-gradient-to-br from-indigo-500 to-violet-600 text-white rounded-xl hover:opacity-90 disabled:opacity-40 transition-all">
          <Send size={17} />
        </button>
      </form>
    </div>
  );
}

// ---- DESCRIPTION GENERATOR ----
function DescriptionTab() {
  const [form, setForm] = useState({ title: '', category: '', condition: 'Good', features: '' });
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    if (!form.title || !form.category) { toast.error('Title and category required'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/ai/generate-description', form);
      setResult(data.description);
    } catch (err) { toast.error(err.response?.data?.message || 'AI request failed.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-4 p-4">
      <p className="text-sm text-[var(--text-secondary)]">Generate a compelling product description using AI. Just fill in the basics.</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="block text-sm font-medium mb-1.5">Product Title *</label>
          <input value={form.title} onChange={e => setForm(f=>({...f,title:e.target.value}))} placeholder="e.g. MTG Biology for NEET 2024" className="input" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Category *</label>
          <select value={form.category} onChange={e => setForm(f=>({...f,category:e.target.value}))} className="input">
            <option value="">Select</option>
            {CATEGORIES.map(c => <option key={c.name} value={c.name}>{c.icon} {c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Condition</label>
          <select value={form.condition} onChange={e => setForm(f=>({...f,condition:e.target.value}))} className="input">
            {CONDITIONS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium mb-1.5">Extra Details (optional)</label>
          <textarea rows={2} value={form.features} onChange={e => setForm(f=>({...f,features:e.target.value}))} placeholder="Edition, special features, accessories included..." className="input resize-none" />
        </div>
      </div>
      <button onClick={generate} disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60">
        <Sparkles size={16} /> Generate Description
      </button>
      <ResultBox content={result} loading={loading} />
    </div>
  );
}

// ---- PRICE ESTIMATOR ----
function PriceTab() {
  const [form, setForm] = useState({ title: '', category: '', condition: 'Good', originalPrice: '' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const estimate = async () => {
    if (!form.category || !form.condition) { toast.error('Category and condition required'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/ai/suggest-price', form);
      setResult(data.priceData);
    } catch (err) { toast.error(err.response?.data?.message || 'AI request failed.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-4 p-4">
      <p className="text-sm text-[var(--text-secondary)]">Get an AI-powered fair market price suggestion for your item.</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="block text-sm font-medium mb-1.5">Product Name</label>
          <input value={form.title} onChange={e => setForm(f=>({...f,title:e.target.value}))} placeholder="e.g. Dell XPS 13 Laptop" className="input" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Category *</label>
          <select value={form.category} onChange={e => setForm(f=>({...f,category:e.target.value}))} className="input">
            <option value="">Select</option>
            {CATEGORIES.map(c => <option key={c.name} value={c.name}>{c.icon} {c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Condition *</label>
          <select value={form.condition} onChange={e => setForm(f=>({...f,condition:e.target.value}))} className="input">
            {CONDITIONS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium mb-1.5">Original Purchase Price (₹)</label>
          <input type="number" value={form.originalPrice} onChange={e => setForm(f=>({...f,originalPrice:e.target.value}))} placeholder="50000" className="input" />
        </div>
      </div>
      <button onClick={estimate} disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60">
        <Sparkles size={16} /> Estimate Price
      </button>
      {loading && <ResultBox loading />}
      {!loading && result && (
        <motion.div initial={{opacity:0,y:10}} animate={{opacity:1,y:0}}
          className="p-5 rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border border-emerald-200 dark:border-emerald-800">
          <p className="text-xs font-semibold text-emerald-600 mb-3 flex items-center gap-1"><Sparkles size={12} /> AI Price Suggestion</p>
          <div className="text-center mb-4">
            <p className="font-display font-bold text-4xl text-emerald-600">₹{result.suggestedPrice?.toLocaleString()}</p>
            <p className="text-xs text-[var(--text-secondary)] mt-1">Suggested selling price</p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-center mb-4">
            <div className="p-3 rounded-xl bg-white dark:bg-[var(--bg-tertiary)]">
              <p className="text-xs text-[var(--text-secondary)]">Min Price</p>
              <p className="font-bold text-sm">₹{result.minPrice?.toLocaleString()}</p>
            </div>
            <div className="p-3 rounded-xl bg-white dark:bg-[var(--bg-tertiary)]">
              <p className="text-xs text-[var(--text-secondary)]">Max Price</p>
              <p className="font-bold text-sm">₹{result.maxPrice?.toLocaleString()}</p>
            </div>
          </div>
          {result.discountPercentage && (
            <div className="text-center mb-3">
              <span className="badge bg-green-100 text-green-700">{result.discountPercentage}% below original</span>
            </div>
          )}
          <p className="text-xs text-[var(--text-secondary)] text-center">{result.reasoning}</p>
        </motion.div>
      )}
    </div>
  );
}

// ---- SCAM DETECTOR ----
function ScamTab() {
  const [form, setForm] = useState({ title: '', description: '', price: '', category: '' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const detect = async () => {
    if (!form.title || !form.description) { toast.error('Title and description required'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/ai/detect-scam', form);
      setResult(data.scamAnalysis);
    } catch (err) { toast.error(err.response?.data?.message || 'AI request failed.'); }
    finally { setLoading(false); }
  };

  const riskColors = { low: 'text-green-600 bg-green-100', medium: 'text-amber-600 bg-amber-100', high: 'text-red-600 bg-red-100' };
  const riskIcons = { low: '✅', medium: '⚠️', high: '🚨' };

  return (
    <div className="space-y-4 p-4">
      <p className="text-sm text-[var(--text-secondary)]">Paste a suspicious listing and our AI will analyze it for red flags and scam indicators.</p>
      <div className="space-y-3">
        <input value={form.title} onChange={e => setForm(f=>({...f,title:e.target.value}))} placeholder="Product title" className="input" />
        <textarea rows={4} value={form.description} onChange={e => setForm(f=>({...f,description:e.target.value}))} placeholder="Paste the product description here..." className="input resize-none" />
        <div className="grid grid-cols-2 gap-3">
          <input type="number" value={form.price} onChange={e => setForm(f=>({...f,price:e.target.value}))} placeholder="Listed price (₹)" className="input" />
          <select value={form.category} onChange={e => setForm(f=>({...f,category:e.target.value}))} className="input">
            <option value="">Category</option>
            {CATEGORIES.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
          </select>
        </div>
      </div>
      <button onClick={detect} disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60">
        <Shield size={16} /> Analyze for Scams
      </button>
      {loading && <ResultBox loading />}
      {!loading && result && (
        <motion.div initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} className="space-y-3">
          <div className={`flex items-center justify-between p-4 rounded-xl ${riskColors[result.riskLevel]} bg-opacity-20`}>
            <div className="flex items-center gap-2">
              <span className="text-2xl">{riskIcons[result.riskLevel]}</span>
              <div>
                <p className="font-bold capitalize">{result.riskLevel} Risk</p>
                <p className="text-xs opacity-80">Risk Score: {result.riskScore}/100</p>
              </div>
            </div>
            <div className="text-right">
              <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${result.riskLevel==='low'?'bg-green-500':result.riskLevel==='medium'?'bg-amber-500':'bg-red-500'}`}
                  style={{width:`${result.riskScore}%`}} />
              </div>
            </div>
          </div>
          {result.summary && <p className="text-sm text-[var(--text-secondary)] p-3 bg-[var(--bg-tertiary)] rounded-xl">{result.summary}</p>}
          <div className="grid grid-cols-2 gap-3">
            {result.redFlags?.length > 0 && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                <p className="text-xs font-semibold text-red-600 mb-2">🚩 Red Flags</p>
                <ul className="space-y-1">{result.redFlags.map((f,i) => <li key={i} className="text-xs text-red-600">• {f}</li>)}</ul>
              </div>
            )}
            {result.greenFlags?.length > 0 && (
              <div className="p-3 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
                <p className="text-xs font-semibold text-green-600 mb-2">✅ Green Flags</p>
                <ul className="space-y-1">{result.greenFlags.map((f,i) => <li key={i} className="text-xs text-green-600">• {f}</li>)}</ul>
              </div>
            )}
          </div>
          {result.recommendation && (
            <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
              <p className="text-xs font-semibold text-blue-600 mb-1">💡 Recommendation</p>
              <p className="text-xs text-blue-700 dark:text-blue-300">{result.recommendation}</p>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}

// ---- TITLE GENERATOR ----
function TitleTab() {
  const [form, setForm] = useState({ description: '', category: '', condition: 'Good' });
  const [titles, setTitles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(null);

  const generate = async () => {
    if (!form.description || !form.category) { toast.error('Description and category required'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/ai/generate-title', form);
      setTitles(data.titles);
    } catch (err) { toast.error(err.response?.data?.message || 'AI request failed.'); }
    finally { setLoading(false); }
  };

  const copyTitle = (t, i) => {
    navigator.clipboard.writeText(t);
    setCopied(i);
    toast.success('Title copied!');
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-4 p-4">
      <p className="text-sm text-[var(--text-secondary)]">Generate 5 catchy, SEO-friendly titles for your listing.</p>
      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium mb-1.5">Product Description *</label>
          <textarea rows={3} value={form.description} onChange={e => setForm(f=>({...f,description:e.target.value}))} placeholder="Briefly describe what you're selling..." className="input resize-none" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1.5">Category *</label>
            <select value={form.category} onChange={e => setForm(f=>({...f,category:e.target.value}))} className="input">
              <option value="">Select</option>
              {CATEGORIES.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Condition</label>
            <select value={form.condition} onChange={e => setForm(f=>({...f,condition:e.target.value}))} className="input">
              {CONDITIONS.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
      </div>
      <button onClick={generate} disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60">
        <Sparkles size={16} /> Generate Titles
      </button>
      {loading && <ResultBox loading />}
      {!loading && titles.length > 0 && (
        <motion.div initial={{opacity:0}} animate={{opacity:1}} className="space-y-2">
          <p className="text-xs font-semibold text-indigo-500 flex items-center gap-1"><Sparkles size={12} /> Choose a title</p>
          {titles.map((t, i) => (
            <motion.div key={i} initial={{opacity:0,x:-10}} animate={{opacity:1,x:0}} transition={{delay:i*0.08}}
              className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[var(--bg-tertiary)] hover:bg-indigo-50 dark:hover:bg-indigo-900/20 border border-[var(--border-color)] hover:border-indigo-300 transition-all cursor-pointer group"
              onClick={() => copyTitle(t, i)}>
              <span className="text-sm group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{t}</span>
              <button className="shrink-0 text-[var(--text-secondary)] group-hover:text-indigo-500 transition-colors">
                {copied === i ? <CheckCheck size={16} className="text-green-500" /> : <Copy size={16} />}
              </button>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}

// ---- SELLING TIPS ----
function TipsTab() {
  const [form, setForm] = useState({ product: '', category: '' });
  const [tips, setTips] = useState(null);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    if (!form.product || !form.category) { toast.error('Product and category required'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/ai/selling-tips', form);
      setTips(data.tipsData);
    } catch (err) { toast.error(err.response?.data?.message || 'AI request failed.'); }
    finally { setLoading(false); }
  };

  const priorityColor = { high: 'text-red-500', medium: 'text-amber-500', low: 'text-green-500' };

  return (
    <div className="space-y-4 p-4">
      <p className="text-sm text-[var(--text-secondary)]">Get AI-generated selling strategies specifically for your product and campus.</p>
      <div className="space-y-3">
        <input value={form.product} onChange={e => setForm(f=>({...f,product:e.target.value}))} placeholder="What are you selling? e.g. MTG Biology book" className="input" />
        <select value={form.category} onChange={e => setForm(f=>({...f,category:e.target.value}))} className="input">
          <option value="">Select category</option>
          {CATEGORIES.map(c => <option key={c.name} value={c.name}>{c.icon} {c.name}</option>)}
        </select>
      </div>
      <button onClick={generate} disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-60">
        <TrendingUp size={16} /> Get Selling Tips
      </button>
      {loading && <ResultBox loading />}
      {!loading && tips && (
        <motion.div initial={{opacity:0}} animate={{opacity:1}} className="space-y-3">
          {tips.bestTimeToPost && (
            <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 text-sm">
              <span className="font-semibold text-indigo-600">⏰ Best time to post: </span>
              <span className="text-[var(--text-secondary)]">{tips.bestTimeToPost}</span>
            </div>
          )}
          {tips.tips?.map((tip, i) => (
            <motion.div key={i} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{delay:i*0.1}}
              className="p-4 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-color)]">
              <div className="flex items-start gap-3">
                <span className={`text-lg shrink-0`}>{['💡','📸','💬','⏰','📊'][i] || '✅'}</span>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold text-sm">{tip.title}</p>
                    <span className={`text-xs font-medium capitalize ${priorityColor[tip.priority]}`}>{tip.priority}</span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{tip.description}</p>
                </div>
              </div>
            </motion.div>
          ))}
          {tips.suggestedHashtags?.length > 0 && (
            <div className="p-3 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-color)]">
              <p className="text-xs font-semibold mb-2">🏷️ Suggested Tags</p>
              <div className="flex flex-wrap gap-1.5">
                {tips.suggestedHashtags.map((tag, i) => (
                  <span key={i} className="px-2 py-1 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 text-xs">#{tag}</span>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}

const TAB_COMPONENTS = { chat: ChatbotTab, description: DescriptionTab, price: PriceTab, scam: ScamTab, title: TitleTab, tips: TipsTab };

export default function AIAssistantPage() {
  const [activeTab, setActiveTab] = useState('chat');
  const ActiveComponent = TAB_COMPONENTS[activeTab];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 text-sm font-semibold mb-4 border border-violet-200 dark:border-violet-800">
          <Sparkles size={15} /> Powered by Gemini AI
        </div>
        <h1 className="font-display font-bold text-3xl md:text-4xl mb-2">AI Assistant</h1>
        <p className="text-[var(--text-secondary)]">6 AI-powered tools to make your campus marketplace experience smarter</p>
      </div>

      {/* Tab Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-6">
        {TABS.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center gap-1.5 p-3 rounded-xl text-xs font-semibold transition-all border ${
              activeTab === tab.id
                ? `bg-gradient-to-br ${tab.color} text-white border-transparent shadow-lg`
                : 'border-[var(--border-color)] text-[var(--text-secondary)] hover:border-indigo-300 hover:text-indigo-500 bg-[var(--card-bg)]'
            }`}>
            {tab.icon}
            <span className="hidden sm:block text-center leading-tight">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Active Tab Panel */}
      <div className="card overflow-hidden">
        <div className="flex items-center gap-3 p-4 border-b border-[var(--border-color)] bg-[var(--bg-tertiary)]">
          {TABS.find(t => t.id === activeTab)?.icon}
          <h2 className="font-semibold text-sm">{TABS.find(t => t.id === activeTab)?.label}</h2>
          {activeTab !== 'chat' && (
            <span className="ml-auto text-xs text-[var(--text-secondary)] bg-[var(--bg-primary)] border border-[var(--border-color)] px-2 py-1 rounded-full">
              Requires Gemini API Key
            </span>
          )}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={activeTab} initial={{opacity:0,x:10}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-10}} transition={{duration:0.2}}>
            <ActiveComponent />
          </motion.div>
        </AnimatePresence>
      </div>

    </div>
  );
}
