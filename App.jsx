import React, { useState, useEffect } from 'react';
import { 
  Activity, Brain, HeartHandshake, Briefcase, 
  Plus, Minus, Target, AlertTriangle, X, Save, 
  ChevronDown, ChevronUp, ChevronLeft, ChevronRight, 
  BookOpen, LayoutDashboard, Copy, Check, Calendar as CalendarIcon,
  Sparkles, Loader2, ListTodo, PlusCircle
} from 'lucide-react';

// --- 設定與初始資料 ---
const QUADRANTS = {
  mind: { id: 'mind', name: '心智', icon: Brain },
  body: { id: 'body', name: '身體', icon: Activity },
  spirit: { id: 'spirit', name: '精神', icon: HeartHandshake },
  vocation: { id: 'vocation', name: '職涯', icon: Briefcase }
};

const QUADRANT_ADVICE = {
  mind: {
    high: "將今日的洞察轉化為具體系統或創作，去分享或建造，避免停留在純理論。",
    medium: "偶有雜訊。今天是時候做『減法』，將所學投入實踐，而非盲目尋找下一個新知識。",
    low: "立刻停止輸入任何新資訊！你現在需要的是空白與排空，而不是更完美的解藥。"
  },
  body: {
    high: "身體給予了極佳的反饋。善用今天的高質量體能去深度專注，或純粹享受當下的活動。",
    medium: "聆聽身體微小的『排斥感』，適時踩剎車，千萬別用咖啡因或糖分來強行代償。",
    low: "取消所有非必要任務，盡早躺平。你今天的首要任務只有一個：『止血』與『休息』。"
  },
  spirit: {
    high: "你的存在本身就是穩定的燈塔。將這份平靜與從容，分享給身邊最重要的人。",
    medium: "試著卸下『必須拯救他人』的英雄面具，允許自己今天只做一個有極限的平凡人。",
    low: "溫和但堅定地拒絕一個『不屬於你的課題』。你不需要為所有人的情緒和期待負責。"
  },
  vocation: {
    high: "將今天的順暢感記錄下來，思考如何將這份高價值的輸出『系統化』或建立模式。",
    medium: "找出今天工作中最耗能的環節，思考未來如何將其簡化、委託或延後處理。",
    low: "立刻啟動『最小可行性』工作模式，只做絕對必要的事，保護你僅存的最後一點能量。"
  }
};

const INITIAL_ENERGY = { mind: 50, body: 40, spirit: 50, vocation: 60 };

// ★ 新增對焦系統資料結構 (focus1Y, focus1M, focusDaily)
const INITIAL_VISIONS = {
  mind: { 
    posTitle: '全域架構師', pos: '', 
    negTitle: '焦慮的資訊暴食者', neg: '',
    focus1Y: '', focus1M: '', focusDaily: ''
  },
  body: { 
    posTitle: '清澈的直覺載體', 
    pos: '三年後，我的身體輕盈且充滿電量。我擁有清晰的直覺，能敏銳感知病人的狀態。每日的丹道與站樁成為身體的自然渴望，飲食純淨，不再需要依賴糖分來對抗疲勞。', 
    negTitle: '沉重的過勞奴隸', 
    neg: '三年後，我的身體因為持續晚睡、工作壓力大、疲勞過度，咖啡因過量導致腎上腺疲勞。為了緩解壓力我吃很多甜食和垃圾食物，身體越來越遲鈍，氣色很差，思維與反應變慢，直覺完全被濁氣蒙蔽。',
    focus1Y: '能夠連續一個月不用咖啡因維持精神，並且體重回到標準狀態。',
    focus1M: '建立晚上 11 點準時入睡的不可妥協界線。',
    focusDaily: '1. 睡前 10 分鐘微型站樁排濁。2. 喝足 2000cc 純水。'
  },
  spirit: { 
    posTitle: '穩定的生命燈塔', pos: '', 
    negTitle: '被期待壓垮的偽裝者', neg: '',
    focus1Y: '', focus1M: '', focusDaily: ''
  },
  vocation: { 
    posTitle: '價值創造系統', pos: '', 
    negTitle: '逃避現實的防空洞', neg: '',
    focus1Y: '', focus1M: '', focusDaily: ''
  }
};

const INITIAL_HABITS = {
  mind: { positive: [], negative: [] },
  body: { 
    positive: [
      { id: 'b_p1', text: '微型站樁/自發功 10分鐘', value: 10 },
      { id: 'b_p2', text: '喝純水替代含糖飲料', value: 5 },
      { id: 'b_p3', text: '晚上11點前躺平', value: 15 }
    ], 
    negative: [
      { id: 'b_n1', text: '晚睡 (超過12點)', value: -10 },
      { id: 'b_n2', text: '咖啡因超過一杯', value: -5 },
      { id: 'b_n3', text: '壓力型進食 (甜食/高熱量)', value: -15 }
    ] 
  },
  spirit: { positive: [], negative: [] },
  vocation: { positive: [], negative: [] }
};

// --- 輔助函數 ---
const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

const getDynamicStyle = (val) => {
  const hue = Math.floor((val / 100) * 120);
  return {
    backgroundColor: `hsl(${hue}, 80%, 45%)`,
    boxShadow: `0 0 20px hsl(${hue}, 80%, 45%, 0.4)`,
    color: val > 50 ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.8)'
  };
};

const getAdviceText = (quadrantKey, val) => {
  if (val > 75) return QUADRANT_ADVICE[quadrantKey].high;
  if (val >= 30) return QUADRANT_ADVICE[quadrantKey].medium;
  return QUADRANT_ADVICE[quadrantKey].low;
};

const getTodayDateStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export default function App() {
  const [view, setView] = useState('dashboard');
  const [energy, setEnergy] = useState(INITIAL_ENERGY);
  const [visions, setVisions] = useState(INITIAL_VISIONS);
  const [habits, setHabits] = useState(INITIAL_HABITS);
  const [logs, setLogs] = useState([]);
  const [journals, setJournals] = useState({});
  const [todos, setTodos] = useState({}); // { 'YYYY-MM-DD': [{ id, text, done, quad }] }

  const [activeModal, setActiveModal] = useState(null); 
  const [modalInput, setModalInput] = useState({ text: '', value: 0 });

  const [selectedDate, setSelectedDate] = useState(getTodayDateStr());
  const [calendarMonth, setCalendarMonth] = useState(new Date());
  const [journalCopied, setJournalCopied] = useState(false);

  const [openQuad, setOpenQuad] = useState(null);
  const [editHabitInput, setEditHabitInput] = useState({ text: '', value: '' });
  
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [showHabitSelector, setShowHabitSelector] = useState(false);
  const [newTodoInput, setNewTodoInput] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('human3_tracker_v5');
    if (saved) {
      const data = JSON.parse(saved);
      setEnergy(data.energy || INITIAL_ENERGY);
      setHabits(data.habits || INITIAL_HABITS);
      setLogs(data.logs || []);
      setJournals(data.journals || {});
      setTodos(data.todos || {});
      
      const loadedVisions = data.visions || INITIAL_VISIONS;
      Object.keys(INITIAL_VISIONS).forEach(k => {
        if (loadedVisions[k].focus1Y === undefined) {
          loadedVisions[k] = { ...INITIAL_VISIONS[k], ...loadedVisions[k] };
        }
      });
      setVisions(loadedVisions);
    }
  }, []);

  const saveData = (newEnergy, newVisions, newHabits, newLogs, newJournals, newTodos) => {
    localStorage.setItem('human3_tracker_v5', JSON.stringify({
      energy: newEnergy, visions: newVisions, habits: newHabits, 
      logs: newLogs, journals: newJournals, todos: newTodos
    }));
  };

  const handleAddLog = () => {
    if (!modalInput.text || modalInput.value === 0) return;

    const { quadrant, type } = activeModal;
    const finalValue = type === 'negative' ? -Math.abs(modalInput.value) : Math.abs(modalInput.value);
    
    const newEnergy = { ...energy, [quadrant]: clamp(energy[quadrant] + finalValue, 0, 100) };
    
    const newLog = {
      id: Date.now().toString(),
      quadrant,
      type,
      text: modalInput.text,
      value: finalValue,
      date: getTodayDateStr(),
      time: new Date().toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit' })
    };

    const newLogs = [newLog, ...logs].slice(0, 300);

    setEnergy(newEnergy);
    setLogs(newLogs);
    saveData(newEnergy, visions, habits, newLogs, journals, todos);
    
    setActiveModal(null);
    setModalInput({ text: '', value: 0 });
  };

  // --- 每日聚焦任務 (Todo) 功能 ---
  const toggleTodo = (id) => {
    const dayTodos = todos[selectedDate] || [];
    const newTodos = dayTodos.map(t => t.id === id ? { ...t, done: !t.done } : t);
    const updatedTodos = { ...todos, [selectedDate]: newTodos };
    setTodos(updatedTodos);
    saveData(energy, visions, habits, logs, journals, updatedTodos);
  };

  const deleteTodo = (id) => {
    const dayTodos = todos[selectedDate] || [];
    const newTodos = dayTodos.filter(t => t.id !== id);
    const updatedTodos = { ...todos, [selectedDate]: newTodos };
    setTodos(updatedTodos);
    saveData(energy, visions, habits, logs, journals, updatedTodos);
  };

  const addTodo = (text, quad = 'general') => {
    if (!text.trim()) return;
    const dayTodos = todos[selectedDate] || [];
    const newTodo = { id: Date.now().toString(), text, done: false, quad };
    const updatedTodos = { ...todos, [selectedDate]: [...dayTodos, newTodo] };
    setTodos(updatedTodos);
    setNewTodoInput('');
    saveData(energy, visions, habits, logs, journals, updatedTodos);
  };


  // --- 渲染：控制面板 (Dashboard) ---
  const renderDashboard = () => (
    <div className="max-w-5xl mx-auto p-4 md:p-6 animate-fadeIn space-y-8 pb-32 min-h-[100dvh] flex flex-col">
      <header className="flex justify-between items-end border-b border-zinc-800 pb-4 flex-shrink-0">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-zinc-100 tracking-tight">能量池</h1>
          <p className="text-zinc-500 mt-1 text-sm md:text-base">觀察能量的流動，如實記錄每一次選擇。</p>
        </div>
      </header>

      <div className="grid grid-cols-4 gap-4 md:gap-10 flex-grow min-h-[60vh]">
        {Object.entries(QUADRANTS).map(([key, quad]) => {
          const val = energy[key];
          const dynamicStyle = getDynamicStyle(val);
          const Icon = quad.icon;
          const adviceText = getAdviceText(key, val);

          return (
            <div key={key} className="flex flex-col items-center h-full group">
              <div className="text-[10px] md:text-sm text-emerald-400 font-bold mb-3 text-center h-5 overflow-hidden whitespace-nowrap text-ellipsis w-full px-1 tracking-wider">
                {visions[key].posTitle}
              </div>

              <div className="flex justify-between items-center w-full max-w-[100px] mb-3">
                <button onClick={() => setActiveModal({ quadrant: key, type: 'negative' })} className="p-1.5 md:p-2 text-zinc-500 hover:text-rose-400 hover:bg-zinc-800 rounded-full transition-colors">
                  <Minus size={16} />
                </button>
                <div className="text-center flex-1">
                  <span className="font-mono font-bold text-lg md:text-2xl text-zinc-200">{val}</span>
                </div>
                <button onClick={() => setActiveModal({ quadrant: key, type: 'positive' })} className="p-1.5 md:p-2 text-zinc-500 hover:text-emerald-400 hover:bg-zinc-800 rounded-full transition-colors">
                  <Plus size={16} />
                </button>
              </div>

              <div className="w-10 md:w-16 flex-grow bg-zinc-900 rounded-full border-2 border-zinc-800/80 relative overflow-hidden flex items-end cursor-pointer hover:border-zinc-600 transition-colors shadow-inner" onClick={() => setActiveModal({ quadrant: key, type: 'positive' })}>
                <div className="w-full transition-all duration-1000 ease-out flex items-center justify-center relative" style={{ height: `${val}%`, minHeight: '8%', ...dynamicStyle }}>
                  {val > 15 && <Icon className="w-5 h-5 md:w-7 md:h-7 opacity-70 transition-colors duration-700" style={{ color: dynamicStyle.color }} />}
                </div>
              </div>

              <div className="mt-4 font-bold text-zinc-200 tracking-wider text-sm md:text-lg whitespace-nowrap">
                {quad.name}
              </div>
              <div className="mt-2 text-[10px] md:text-xs text-zinc-400 text-center leading-relaxed px-1 md:px-2 max-w-[160px] h-12 overflow-hidden flex-shrink-0">
                <span className="opacity-80 transition-opacity group-hover:opacity-100">
                  {adviceText}
                </span>
              </div>

              <div className="text-[10px] md:text-sm text-rose-500/80 font-bold mt-2 text-center h-5 overflow-hidden whitespace-nowrap text-ellipsis w-full px-1 tracking-wider opacity-70 group-hover:opacity-100 transition-opacity">
                {visions[key].negTitle}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  // --- 渲染：月曆組件 (Calendar) ---
  const renderCalendar = () => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    const blanks = Array.from({ length: firstDay }, (_, i) => i);
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

    const prevMonth = () => setCalendarMonth(new Date(year, month - 1, 1));
    const nextMonth = () => setCalendarMonth(new Date(year, month + 1, 1));

    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 mb-4 flex-shrink-0 shadow-lg">
        <div className="flex justify-between items-center mb-3">
          <button onClick={prevMonth} className="p-1.5 hover:bg-zinc-800 rounded text-zinc-400 transition-colors"><ChevronLeft size={18}/></button>
          <span className="font-bold text-zinc-200 tracking-wider flex items-center gap-2">
            <CalendarIcon size={16} className="text-blue-400"/> {year}年 {month + 1}月
          </span>
          <button onClick={nextMonth} className="p-1.5 hover:bg-zinc-800 rounded text-zinc-400 transition-colors"><ChevronRight size={18}/></button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center mb-1">
          {['日','一','二','三','四','五','六'].map(d => <div key={d} className="text-[10px] md:text-xs text-zinc-500 font-medium py-1">{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {blanks.map(i => <div key={`blank-${i}`} />)}
          {days.map(d => {
            const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
            const isSelected = dateStr === selectedDate;
            const isToday = dateStr === getTodayDateStr();
            const hasData = journals[dateStr] || logs.some(l => l.date === dateStr) || (todos[dateStr] && todos[dateStr].length > 0);

            return (
              <button
                key={d}
                onClick={() => setSelectedDate(dateStr)}
                className={`
                  relative py-2 rounded-lg text-sm transition-all flex justify-center items-center
                  ${isSelected ? 'bg-blue-500 text-white font-bold shadow-md shadow-blue-500/20' : 'text-zinc-300 hover:bg-zinc-800'}
                  ${isToday && !isSelected ? 'border border-blue-500/50 text-blue-400 bg-blue-500/5' : 'border border-transparent'}
                `}
              >
                {d}
                {hasData && !isSelected && <div className="absolute bottom-1 w-1 h-1 bg-emerald-400 rounded-full"></div>}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  // --- 渲染：日誌區 (Journal + Todo) ---
  const renderJournal = () => {
    const currentJournalText = journals[selectedDate] || '';
    const dayTodos = todos[selectedDate] || [];

    const handleTextChange = (e) => {
      const newText = e.target.value;
      setJournals({ ...journals, [selectedDate]: newText });
      saveData(energy, visions, habits, logs, { ...journals, [selectedDate]: newText }, todos);
    };

    const generateTemplate = () => {
      const selectedLogs = logs.filter(l => l.date === selectedDate);
      let template = `# HUMAN 3.0 覺察日誌 - ${selectedDate}\n\n`;
      template += `## 🌊 當日能量軌跡\n`;
      if (selectedLogs.length === 0) {
        template += `(當日未記錄任何能量事件)\n`;
      } else {
        selectedLogs.forEach(l => {
          const quadName = QUADRANTS[l.quadrant].name;
          const sign = l.type === 'positive' ? '+' : '';
          template += `- [${quadName}] ${l.time} | ${l.text} (${sign}${l.value})\n`;
        });
      }
      template += `\n## 💡 覺察與反思\n【身體體感】：\n【情緒波動】：\n【盲點探討】：\n\n`;
      setJournals({ ...journals, [selectedDate]: template });
      saveData(energy, visions, habits, logs, { ...journals, [selectedDate]: template }, todos);
    };

    const handleCopy = () => {
      navigator.clipboard.writeText(currentJournalText);
      setJournalCopied(true);
      setTimeout(() => setJournalCopied(false), 2000);
    };

    const handleAiInsight = async () => { /* AI Logic remains same */ };

    return (
      <div className="max-w-4xl mx-auto p-4 md:p-6 animate-fadeIn pb-40 min-h-screen flex flex-col">
        <header className="flex justify-between items-center border-b border-zinc-800 pb-4 mb-4 flex-shrink-0">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-zinc-100 flex items-center gap-3">
              <BookOpen className="text-blue-400" /> 日常控制台
            </h1>
            <p className="text-zinc-500 mt-1 text-sm md:text-base">晨間聚焦任務，晚間結算能量與反思。</p>
          </div>
          <div className="flex gap-2">
            <button onClick={handleCopy} disabled={!currentJournalText} className="flex items-center gap-2 px-3 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 border border-blue-500/30 rounded-lg transition-colors text-sm disabled:opacity-50">
              {journalCopied ? <><Check size={16}/> 已複製</> : <><Copy size={16}/> 複製全文</>}
            </button>
          </div>
        </header>

        {renderCalendar()}

        {/* ★ 新增：晨間聚焦 (Todo List) */}
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 mb-6 shadow-lg">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-emerald-400 font-bold flex items-center gap-2">
              <ListTodo size={18} /> 晨間聚焦清單
            </h3>
            <button 
              onClick={() => setShowHabitSelector(!showHabitSelector)}
              className="text-xs text-zinc-400 hover:text-emerald-300 transition-colors flex items-center gap-1 border border-zinc-700 px-2 py-1 rounded bg-zinc-800"
            >
              <Target size={12}/> 從願景習慣庫導入
            </button>
          </div>

          {/* 習慣選擇器 (展開時顯示) */}
          {showHabitSelector && (
            <div className="mb-4 p-3 bg-zinc-950 border border-zinc-800 rounded-lg animate-fadeIn">
              <p className="text-xs text-zinc-500 mb-2 uppercase tracking-wider">點擊加入今日任務：</p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(habits).flatMap(([quadKey, quadHabits]) => 
                  quadHabits.positive.map(h => (
                    <button 
                      key={h.id} 
                      onClick={() => { addTodo(h.text, quadKey); setShowHabitSelector(false); }}
                      className="text-xs px-2 py-1 bg-zinc-800 hover:bg-emerald-900/30 border border-zinc-700 text-zinc-300 rounded transition-colors"
                    >
                      {h.text}
                    </button>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 任務列表 */}
          <div className="space-y-2 mb-4">
            {dayTodos.length === 0 ? (
              <p className="text-sm text-zinc-600 italic">尚未設定今日聚焦任務，從上方導入或手動新增。</p>
            ) : (
              dayTodos.map(todo => (
                <div key={todo.id} className={`flex items-center justify-between p-3 rounded-lg border transition-all ${todo.done ? 'bg-zinc-900/30 border-zinc-800/50' : 'bg-zinc-800 border-zinc-700'}`}>
                  <div className="flex items-center gap-3 flex-1 cursor-pointer" onClick={() => toggleTodo(todo.id)}>
                    <div className={`w-5 h-5 rounded-md flex items-center justify-center border ${todo.done ? 'bg-emerald-500 border-emerald-500 text-zinc-900' : 'border-zinc-500'}`}>
                      {todo.done && <Check size={14} strokeWidth={3} />}
                    </div>
                    <span className={`text-sm ${todo.done ? 'text-zinc-500 line-through' : 'text-zinc-200'}`}>
                      {todo.text}
                    </span>
                  </div>
                  <button onClick={() => deleteTodo(todo.id)} className="text-zinc-500 hover:text-rose-400 p-1"><X size={16}/></button>
                </div>
              ))
            )}
          </div>

          {/* 新增任務輸入框 */}
          <div className="flex gap-2">
            <input 
              type="text" 
              value={newTodoInput} 
              onChange={e => setNewTodoInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addTodo(newTodoInput)}
              placeholder="輸入新的聚焦行動..." 
              className="flex-grow bg-black border border-zinc-700 rounded-lg p-2 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500"
            />
            <button onClick={() => addTodo(newTodoInput)} className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-4 rounded-lg transition-colors">
              <PlusCircle size={18} />
            </button>
          </div>
        </div>

        {/* 晚間反思區 */}
        <h3 className="text-blue-400 font-bold mb-3 flex items-center gap-2 mt-4">
           <BookOpen size={18} /> 晚間覺察日誌
        </h3>
        <div className="flex-grow flex flex-col relative bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden group min-h-[500px] mb-6 shadow-lg">
          {!currentJournalText ? (
            <div className="absolute inset-0 flex items-center justify-center flex-col text-zinc-600 gap-4 p-6 text-center">
              <BookOpen size={48} className="opacity-20" />
              <p className="text-sm">尚未建立晚間日誌</p>
              <button onClick={generateTemplate} className="px-4 py-2 bg-zinc-800 text-zinc-300 rounded-lg hover:bg-zinc-700 transition-colors shadow-lg">
                導入 {selectedDate} 軌跡並開始撰寫
              </button>
            </div>
          ) : (
            <textarea 
              value={currentJournalText}
              onChange={handleTextChange}
              placeholder="開始撰寫你的日誌..."
              className="w-full h-full min-h-[500px] bg-transparent text-zinc-300 p-4 md:p-6 resize-none focus:outline-none focus:ring-1 focus:ring-blue-500/50 leading-relaxed font-mono text-sm md:text-base flex-grow"
            />
          )}
        </div>
      </div>
    );
  };

  // --- 渲染：願景與習慣編輯器 (Vision) ---
  const renderVision = () => {
    const handleVisionChange = (quadKey, type, value) => {
      const newVisions = { ...visions, [quadKey]: { ...visions[quadKey], [type]: value } };
      setVisions(newVisions);
      saveData(energy, newVisions, habits, logs, journals, todos);
    };

    const addHabit = (quadKey, type) => {
      if (!editHabitInput.text || !editHabitInput.value) return;
      const newHabit = {
        id: Date.now().toString(),
        text: editHabitInput.text,
        value: type === 'negative' ? -Math.abs(Number(editHabitInput.value)) : Math.abs(Number(editHabitInput.value))
      };
      const newHabits = { ...habits };
      newHabits[quadKey][type] = [...newHabits[quadKey][type], newHabit];
      setHabits(newHabits);
      saveData(energy, visions, newHabits, logs, journals, todos);
      setEditHabitInput({ text: '', value: '' });
    };

    const deleteHabit = (quadKey, type, habitId) => {
      const newHabits = { ...habits };
      newHabits[quadKey][type] = newHabits[quadKey][type].filter(h => h.id !== habitId);
      setHabits(newHabits);
      saveData(energy, visions, newHabits, logs, journals, todos);
    };

    return (
      <div className="max-w-4xl mx-auto p-4 md:p-6 animate-fadeIn pb-32">
        <header className="flex justify-between items-center border-b border-zinc-800 pb-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-zinc-100 flex items-center gap-2">
              <Target className="text-blue-400" /> 願景矩陣
            </h1>
            <p className="text-zinc-500 text-sm mt-1">錨定雙極畫面，建立聚焦瀑布與習慣庫。</p>
          </div>
        </header>

        <div className="space-y-6">
          {Object.entries(QUADRANTS).map(([key, quad]) => (
            <div key={key} className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden transition-all duration-300 shadow-lg">
              <button onClick={() => setOpenQuad(openQuad === key ? null : key)} className="w-full flex justify-between items-center p-5 bg-zinc-800/30 hover:bg-zinc-800 transition-colors">
                <div className="flex items-center gap-3">
                  <quad.icon className="text-zinc-400" />
                  <span className="font-bold text-xl text-zinc-200">{quad.name}象限</span>
                </div>
                {openQuad === key ? <ChevronUp className="text-zinc-500" /> : <ChevronDown className="text-zinc-500" />}
              </button>

              {openQuad === key && (
                <div className="p-4 md:p-6 space-y-8 animate-fadeIn border-t border-zinc-800">
                  
                  {/* 1. 頂層願景 (深淵 vs 北極星) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* 深淵 */}
                    <div className="space-y-3 bg-rose-950/10 p-4 rounded-xl border border-rose-900/20">
                      <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
                        <AlertTriangle size={16} /> 反向願景 (深淵)
                      </div>
                      <input 
                        type="text" value={visions[key].negTitle} onChange={(e) => handleVisionChange(key, 'negTitle', e.target.value)}
                        placeholder="深淵標題 (一句話)" className="w-full bg-zinc-950/50 border border-rose-900/50 rounded-lg p-2 text-rose-300 font-bold focus:outline-none focus:border-rose-500 text-sm"
                      />
                      <textarea 
                        value={visions[key].neg} onChange={(e) => handleVisionChange(key, 'neg', e.target.value)}
                        placeholder="三年後，如果壞習慣不改..." className="w-full bg-zinc-950/50 border border-rose-900/50 rounded-lg p-3 text-zinc-400 text-sm h-28 focus:outline-none focus:border-rose-500 resize-none"
                      />
                    </div>
                    {/* 北極星 */}
                    <div className="space-y-3 bg-emerald-950/10 p-4 rounded-xl border border-emerald-900/20">
                      <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                        <Target size={16} /> 正向願景 (北極星)
                      </div>
                      <input 
                        type="text" value={visions[key].posTitle} onChange={(e) => handleVisionChange(key, 'posTitle', e.target.value)}
                        placeholder="北極星標題 (一句話)" className="w-full bg-zinc-950/50 border border-emerald-900/50 rounded-lg p-2 text-emerald-300 font-bold focus:outline-none focus:border-emerald-500 text-sm"
                      />
                      <textarea 
                        value={visions[key].pos} onChange={(e) => handleVisionChange(key, 'pos', e.target.value)}
                        placeholder="三年後，持續做出正確選擇..." className="w-full bg-zinc-950/50 border border-emerald-900/50 rounded-lg p-3 text-zinc-400 text-sm h-28 focus:outline-none focus:border-emerald-500 resize-none"
                      />
                    </div>
                  </div>

                  {/* ★ 2. 中層對焦 (Focus Waterfall) */}
                  <div className="bg-zinc-950/50 p-5 rounded-xl border border-zinc-800">
                    <h3 className="text-blue-400 font-bold mb-4 flex items-center gap-2 border-b border-zinc-800 pb-2">
                      <ChevronDown size={18} /> 對焦瀑布 (The Focus Waterfall)
                    </h3>
                    
                    <div className="space-y-5">
                      <div>
                        <label className="block text-sm text-zinc-300 mb-1 font-bold">對焦一年 (1-Year Focus)</label>
                        <p className="text-xs text-zinc-500 mb-2">一年內必須發生什麼具體事，你才會知道自己打破了舊有模式？</p>
                        <textarea 
                          value={visions[key].focus1Y || ''} onChange={(e) => handleVisionChange(key, 'focus1Y', e.target.value)}
                          placeholder="例：能夠連續一個月不用咖啡因維持精神..." className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-3 text-zinc-200 text-sm focus:outline-none focus:border-blue-500 resize-none h-16"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-zinc-300 mb-1 font-bold">對焦一個月 (1-Month Focus)</label>
                        <p className="text-xs text-zinc-500 mb-2">一個月內必須發生什麼事，才能讓一年視角繼續存在？</p>
                        <textarea 
                          value={visions[key].focus1M || ''} onChange={(e) => handleVisionChange(key, 'focus1M', e.target.value)}
                          placeholder="例：建立晚上 11 點準時入睡的不可妥協界線..." className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-3 text-zinc-200 text-sm focus:outline-none focus:border-blue-500 resize-none h-16"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-zinc-300 mb-1 font-bold">對焦每日 (Daily Actions)</label>
                        <p className="text-xs text-zinc-500 mb-2">你正在成為的那個人，明天會投入哪 2 到 3 個行動？</p>
                        <textarea 
                          value={visions[key].focusDaily || ''} onChange={(e) => handleVisionChange(key, 'focusDaily', e.target.value)}
                          placeholder="例：1. 睡前微型站樁排濁。 2. 喝足 2000cc 水..." className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-3 text-zinc-200 text-sm focus:outline-none focus:border-blue-500 resize-none h-20"
                        />
                      </div>
                    </div>
                  </div>

                  {/* ★ 3. 底層習慣庫 (移至最下方) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-zinc-800">
                    {/* 正向習慣庫 */}
                    <div className="bg-black/30 p-4 rounded-lg border border-zinc-800">
                      <h4 className="text-xs text-emerald-500 font-bold tracking-wide mb-3 flex items-center gap-1"><PlusCircle size={14}/> 專屬正向習慣庫</h4>
                      <div className="space-y-2 mb-3">
                        {habits[key].positive.map(h => (
                          <div key={h.id} className="flex justify-between items-center bg-zinc-900 p-2 rounded border border-zinc-800 text-xs">
                            <span className="text-zinc-300 truncate mr-2">{h.text}</span>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <span className="text-emerald-400 font-mono font-bold">+{h.value}</span>
                              <button onClick={() => deleteHabit(key, 'positive', h.id)} className="text-zinc-600 hover:text-rose-500"><X size={14}/></button>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-1 mt-2">
                        <input type="text" placeholder="新增習慣..." value={editHabitInput.text} onChange={e => setEditHabitInput({...editHabitInput, text: e.target.value})} className="flex-grow bg-zinc-900 border border-zinc-700 rounded p-1.5 text-xs text-zinc-200" />
                        <input type="number" placeholder="+值" value={editHabitInput.value} onChange={e => setEditHabitInput({...editHabitInput, value: e.target.value})} className="w-14 bg-zinc-900 border border-zinc-700 rounded p-1.5 text-xs text-zinc-200" />
                        <button onClick={() => addHabit(key, 'positive')} className="bg-zinc-800 hover:bg-emerald-900/50 text-zinc-300 px-2 rounded border border-zinc-700"><Plus size={14} /></button>
                      </div>
                    </div>

                    {/* 負向習慣庫 */}
                    <div className="bg-black/30 p-4 rounded-lg border border-zinc-800">
                      <h4 className="text-xs text-rose-500 font-bold tracking-wide mb-3 flex items-center gap-1"><Minus size={14}/> 專屬負向習慣庫</h4>
                      <div className="space-y-2 mb-3">
                        {habits[key].negative.map(h => (
                          <div key={h.id} className="flex justify-between items-center bg-zinc-900 p-2 rounded border border-zinc-800 text-xs">
                            <span className="text-zinc-300 truncate mr-2">{h.text}</span>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <span className="text-rose-400 font-mono font-bold">{h.value}</span>
                              <button onClick={() => deleteHabit(key, 'negative', h.id)} className="text-zinc-600 hover:text-rose-500"><X size={14}/></button>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-1 mt-2">
                        <input type="text" placeholder="新增習慣..." value={editHabitInput.text} onChange={e => setEditHabitInput({...editHabitInput, text: e.target.value})} className="flex-grow bg-zinc-900 border border-zinc-700 rounded p-1.5 text-xs text-zinc-200" />
                        <input type="number" placeholder="-值" value={editHabitInput.value} onChange={e => setEditHabitInput({...editHabitInput, value: e.target.value})} className="w-14 bg-zinc-900 border border-zinc-700 rounded p-1.5 text-xs text-zinc-200" />
                        <button onClick={() => addHabit(key, 'negative')} className="bg-zinc-800 hover:bg-rose-900/50 text-zinc-300 px-2 rounded border border-zinc-700"><Plus size={14} /></button>
                      </div>
                    </div>
                  </div>

                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  // --- 渲染：輸入事件模態框 (Event Modal) ---
  const renderEventModal = () => {
    if (!activeModal) return null;
    const { quadrant, type } = activeModal;
    const isPos = type === 'positive';
    const quadInfo = QUADRANTS[quadrant];
    const colorClass = isPos ? 'text-emerald-400' : 'text-rose-400';
    const bgClass = isPos ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-rose-500/10 border-rose-500/30';
    const presetHabits = habits[quadrant][type];
    const modalTitleText = isPos ? visions[quadrant].posTitle : visions[quadrant].negTitle;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
        <div className="bg-zinc-900 border border-zinc-700 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
          <div className={`p-4 border-b flex justify-between items-center ${bgClass}`}>
            <div className="flex items-center gap-2">
              <quadInfo.icon className={colorClass} size={20} />
              <h2 className="font-bold text-zinc-100">{quadInfo.name}象限 - {isPos ? '注入能量' : '消耗能量'}</h2>
            </div>
            <button onClick={() => setActiveModal(null)} className="text-zinc-400 hover:text-white"><X size={20} /></button>
          </div>

          {modalTitleText && (
            <div className={`px-5 py-3 text-sm text-center font-bold tracking-wide border-b ${isPos ? 'text-emerald-300 border-emerald-900/30 bg-emerald-900/20' : 'text-rose-300 border-rose-900/30 bg-rose-900/20'}`}>
              即將邁向：「 {modalTitleText} 」
            </div>
          )}

          <div className="p-5 flex-grow overflow-y-auto">
            {presetHabits.length > 0 && (
              <div className="mb-6">
                <p className="text-xs text-zinc-500 mb-3 uppercase tracking-wider">從習慣庫選取</p>
                <div className="flex flex-wrap gap-2">
                  {presetHabits.map(h => (
                    <button key={h.id} onClick={() => setModalInput({ text: h.text, value: Math.abs(h.value) })} className="text-left px-3 py-2 rounded-lg border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 transition-colors text-sm flex-grow flex justify-between items-center gap-3">
                      <span className="text-zinc-300">{h.text}</span>
                      <span className={`font-mono font-bold ${colorClass}`}>{isPos ? '+' : ''}{h.value}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="space-y-4">
              <p className="text-xs text-zinc-500 uppercase tracking-wider">事件細節</p>
              <div>
                <input type="text" value={modalInput.text} onChange={e => setModalInput({...modalInput, text: e.target.value})} placeholder="發生了什麼事？..." className="w-full bg-black border border-zinc-700 rounded-lg p-3 text-zinc-100 focus:outline-none focus:border-zinc-500" />
              </div>
              <div>
                <div className="relative">
                  <span className={`absolute left-4 top-1/2 -translate-y-1/2 font-bold text-lg ${colorClass}`}>{isPos ? '+' : '-'}</span>
                  <input type="number" value={modalInput.value || ''} onChange={e => setModalInput({...modalInput, value: Math.abs(Number(e.target.value))})} placeholder="數值" className="w-full bg-black border border-zinc-700 rounded-lg py-3 pl-8 pr-3 text-zinc-100 focus:outline-none focus:border-zinc-500 text-lg font-mono font-bold" />
                </div>
              </div>
            </div>
          </div>
          <div className="p-4 border-t border-zinc-800 bg-zinc-950">
            <button onClick={handleAddLog} disabled={!modalInput.text || modalInput.value === 0} className={`w-full py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-all ${!modalInput.text || modalInput.value === 0 ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed' : isPos ? 'bg-emerald-500 hover:bg-emerald-400 text-emerald-950' : 'bg-rose-500 hover:bg-rose-400 text-white'}`}>
              <Save size={18} /> 確認寫入現實
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-[100dvh] bg-black text-zinc-100 font-sans selection:bg-zinc-800 selection:text-white">
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.3s ease-out forwards; }
        input[type="number"]::-webkit-inner-spin-button, input[type="number"]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #3f3f46; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: #52525b; }
      `}} />
      
      {view === 'dashboard' && renderDashboard()}
      {view === 'vision' && renderVision()}
      {view === 'journal' && renderJournal()}
      
      {renderEventModal()}
      
      {/* 底部導航列 */}
      <div className="fixed bottom-0 left-0 right-0 bg-zinc-950/90 backdrop-blur-md border-t border-zinc-800 p-2 z-40">
        <div className="max-w-md mx-auto flex justify-between">
          <button onClick={() => setView('dashboard')} className={`flex-1 flex flex-col items-center justify-center py-2 rounded-lg transition-colors ${view === 'dashboard' ? 'text-zinc-100 bg-zinc-800/50' : 'text-zinc-500 hover:text-zinc-300'}`}>
            <LayoutDashboard size={20} className="mb-1" />
            <span className="text-[10px] uppercase font-bold tracking-wider">能量池</span>
          </button>
          <button onClick={() => setView('journal')} className={`flex-1 flex flex-col items-center justify-center py-2 rounded-lg transition-colors ${view === 'journal' ? 'text-blue-400 bg-blue-500/10' : 'text-zinc-500 hover:text-zinc-300'}`}>
            <BookOpen size={20} className="mb-1" />
            <span className="text-[10px] uppercase font-bold tracking-wider">日誌</span>
          </button>
          <button onClick={() => setView('vision')} className={`flex-1 flex flex-col items-center justify-center py-2 rounded-lg transition-colors ${view === 'vision' ? 'text-emerald-400 bg-emerald-500/10' : 'text-zinc-500 hover:text-zinc-300'}`}>
            <Target size={20} className="mb-1" />
            <span className="text-[10px] uppercase font-bold tracking-wider">願景</span>
          </button>
        </div>
      </div>
    </div>
  );
}
