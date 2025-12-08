import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, 
  Trash2, 
  Check, 
  X, 
  Moon, 
  Sun, 
  Calendar, 
  LayoutList, 
  CheckCircle2, 
  Circle,
  Edit2,
  Save,
  Search,
  Filter
} from 'lucide-react';

// --- Utility Components ---

const Button = ({ children, onClick, variant = 'primary', className = '', ...props }) => {
  const baseStyle = "px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/30",
    secondary: "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700",
    danger: "bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 hover:bg-rose-200 dark:hover:bg-rose-900/50",
    ghost: "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200",
    icon: "p-2 aspect-square rounded-full"
  };

  return (
    <button 
      onClick={onClick} 
      className={`${baseStyle} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

// --- Main Application ---

export default function App() {
  // State
  const [todos, setTodos] = useState(() => {
    const saved = localStorage.getItem('modern-todos-v1');
    return saved ? JSON.parse(saved) : [
      { id: 1, text: 'Welcome to your new Todo List! 👋', completed: false, createdAt: Date.now() },
      { id: 2, text: 'Try toggling dark mode 🌙', completed: true, createdAt: Date.now() - 100000 },
    ];
  });
  
  const [inputValue, setInputValue] = useState('');
  const [filter, setFilter] = useState('all'); // all, active, completed
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark' || 
             (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Effects
  useEffect(() => {
    localStorage.setItem('modern-todos-v1', JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Handlers
  const addTodo = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    
    const newTodo = {
      id: Date.now(),
      text: inputValue.trim(),
      completed: false,
      createdAt: Date.now()
    };
    
    setTodos([newTodo, ...todos]);
    setInputValue('');
  };

  const toggleTodo = (id) => {
    setTodos(todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const deleteTodo = (id) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  const startEditing = (todo) => {
    setEditingId(todo.id);
    setEditValue(todo.text);
  };

  const saveEdit = () => {
    if (!editValue.trim()) return;
    setTodos(todos.map(todo => 
      todo.id === editingId ? { ...todo, text: editValue.trim() } : todo
    ));
    setEditingId(null);
  };

  const clearCompleted = () => {
    setTodos(todos.filter(todo => !todo.completed));
  };

  // Stats
  const completedCount = todos.filter(t => t.completed).length;
  const totalCount = todos.length;
  const progress = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  // Filtering
  const filteredTodos = todos
    .filter(todo => {
      if (filter === 'active') return !todo.completed;
      if (filter === 'completed') return todo.completed;
      return true;
    })
    .filter(todo => todo.text.toLowerCase().includes(searchQuery.toLowerCase()));

  // Get greeting based on time
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-800'}`}>
      
      {/* Header Section */}
      <div className={`pt-12 pb-24 px-4 sm:px-6 transition-colors duration-300 ${darkMode ? 'bg-indigo-950/30' : 'bg-indigo-500/10'}`}>
        <div className="max-w-3xl mx-auto space-y-8">
          
          {/* Top Bar */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
                Vishal Task Master
              </h1>
              <p className={`mt-1 font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                {getGreeting()}, let's get things done.
              </p>
            </div>
            
            <Button 
              variant="secondary" 
              className="!p-2.5 !rounded-full"
              onClick={() => setDarkMode(!darkMode)}
              title="Toggle Theme"
            >
              {darkMode ? <Sun size={20} className="text-amber-400" /> : <Moon size={20} className="text-indigo-600" />}
            </Button>
          </div>

          {/* Progress Card */}
          <div className={`p-6 rounded-2xl shadow-xl backdrop-blur-sm border transition-all duration-300 ${
            darkMode 
              ? 'bg-slate-800/50 border-slate-700/50 shadow-slate-900/20' 
              : 'bg-white/80 border-white/60 shadow-indigo-100'
          }`}>
            <div className="flex justify-between items-end mb-4">
              <div>
                <span className="text-4xl font-bold">{progress}%</span>
                <span className={`ml-2 text-sm font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  completed
                </span>
              </div>
              <div className={`text-sm font-medium px-3 py-1 rounded-full ${
                darkMode ? 'bg-indigo-500/20 text-indigo-300' : 'bg-indigo-50 text-indigo-600'
              }`}>
                {completedCount} / {totalCount} Tasks
              </div>
            </div>
            <div className={`h-3 w-full rounded-full overflow-hidden ${darkMode ? 'bg-slate-700' : 'bg-slate-100'}`}>
              <div 
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-1000 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

        </div>
      </div>

      {/* Main Content Area - Overlaps Header */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 -mt-12 pb-20">
        
        {/* Controls Bar */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-10 pr-4 py-3 rounded-xl border outline-none transition-all ${
                darkMode 
                  ? 'bg-slate-800 border-slate-700 focus:border-indigo-500 placeholder-slate-500' 
                  : 'bg-white border-slate-200 focus:border-indigo-500 focus:shadow-md placeholder-slate-400'
              }`}
            />
          </div>
          
          <div className={`flex p-1 rounded-xl border ${
            darkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
          }`}>
            {['all', 'active', 'completed'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all duration-200 ${
                  filter === f 
                    ? (darkMode ? 'bg-slate-700 text-white shadow-sm' : 'bg-indigo-50 text-indigo-700 shadow-sm')
                    : (darkMode ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700')
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Add Todo Input */}
        <form onSubmit={addTodo} className="relative mb-8 group">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="What needs to be done?"
            className={`w-full p-4 pr-16 rounded-2xl border-2 outline-none transition-all text-lg ${
              darkMode 
                ? 'bg-slate-800 border-slate-700 focus:border-indigo-500 placeholder-slate-500' 
                : 'bg-white border-slate-200 focus:border-indigo-500 focus:shadow-lg placeholder-slate-400'
            }`}
          />
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="absolute right-2 top-2 bottom-2 aspect-square bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl flex items-center justify-center transition-all disabled:opacity-50 disabled:scale-95 shadow-md shadow-indigo-500/20 active:scale-90"
          >
            <Plus size={24} strokeWidth={2.5} />
          </button>
        </form>

        {/* Todo List */}
        <div className="space-y-3">
          {filteredTodos.length === 0 ? (
            <div className="text-center py-20 opacity-50">
              <div className="inline-flex p-4 rounded-full bg-slate-200 dark:bg-slate-800 mb-4">
                <LayoutList size={32} />
              </div>
              <p className="text-lg font-medium">No tasks found</p>
              <p className="text-sm mt-1">
                {filter === 'all' ? "Add a task to get started!" : `No ${filter} tasks right now.`}
              </p>
            </div>
          ) : (
            filteredTodos.map((todo) => (
              <div 
                key={todo.id}
                className={`group relative p-4 rounded-xl border transition-all duration-200 hover:shadow-md ${
                  darkMode 
                    ? 'bg-slate-800 border-slate-700 hover:border-slate-600' 
                    : 'bg-white border-slate-200 hover:border-indigo-200'
                } ${todo.completed ? 'opacity-75' : ''}`}
              >
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => toggleTodo(todo.id)}
                    className={`flex-shrink-0 transition-colors ${
                      todo.completed 
                        ? 'text-emerald-500' 
                        : (darkMode ? 'text-slate-600 hover:text-emerald-500' : 'text-slate-300 hover:text-emerald-500')
                    }`}
                  >
                    {todo.completed ? (
                      <CheckCircle2 size={26} className="fill-current" />
                    ) : (
                      <Circle size={26} />
                    )}
                  </button>

                  {editingId === todo.id ? (
                    <div className="flex-1 flex gap-2">
                      <input
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && saveEdit()}
                        className={`flex-1 bg-transparent outline-none border-b-2 ${
                          darkMode ? 'border-indigo-500' : 'border-indigo-500'
                        }`}
                        autoFocus
                      />
                      <button onClick={saveEdit} className="text-emerald-500 hover:bg-emerald-500/10 p-1 rounded">
                        <Check size={18} />
                      </button>
                      <button onClick={() => setEditingId(null)} className="text-rose-500 hover:bg-rose-500/10 p-1 rounded">
                        <X size={18} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex-1 min-w-0">
                      <p 
                        className={`text-lg truncate transition-all ${
                          todo.completed 
                            ? 'line-through text-slate-400 dark:text-slate-500 decoration-2 decoration-slate-300 dark:decoration-slate-600' 
                            : ''
                        }`}
                        onDoubleClick={() => startEditing(todo)}
                      >
                        {todo.text}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-xs flex items-center gap-1 ${
                          darkMode ? 'text-slate-500' : 'text-slate-400'
                        }`}>
                          <Calendar size={12} />
                          {new Date(todo.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className={`flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ${
                    // On mobile, always show actions or use a swipe (simplified here for brevity)
                    'max-sm:opacity-100'
                  }`}>
                    {!editingId && (
                      <>
                        <button 
                          onClick={() => startEditing(todo)}
                          className="p-2 text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-colors"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button 
                          onClick={() => deleteTodo(todo.id)}
                          className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Actions */}
        {todos.length > 0 && (
          <div className="mt-8 flex justify-between items-center text-sm border-t pt-6 border-dashed border-slate-200 dark:border-slate-700">
             <p className="text-slate-500">
               {completedCount} of {totalCount} tasks completed
             </p>
             {completedCount > 0 && (
               <Button 
                 variant="ghost" 
                 onClick={clearCompleted}
                 className="!text-xs !py-1 !px-3"
               >
                 Clear Completed
               </Button>
             )}
          </div>
        )}
      </main>
    </div>
  );
}