import React, { useState, useEffect, useRef } from 'react';
import { 
  History, 
  Delete, 
  Calculator, 
  Moon, 
  Sun, 
  RotateCcw,
  Copy,
  Check
} from 'lucide-react';

const App = () => {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [lastWasResult, setLastWasResult] = useState(false);
  const [copied, setCopied] = useState(false);

  // Constants
  const MAX_DIGITS = 16;

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e) => {
      const key = e.key;
      
      if (/[0-9]/.test(key)) handleNumber(key);
      if (['+', '-', '*', '/', '%'].includes(key)) handleOperator(key);
      if (key === 'Enter' || key === '=') handleEqual();
      if (key === 'Backspace') handleBackspace();
      if (key === 'Escape') handleClear();
      if (key === '.') handleDecimal();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [display, expression, lastWasResult]);

  // Actions
  const handleNumber = (num) => {
    if (lastWasResult) {
      setDisplay(num);
      setLastWasResult(false);
    } else {
      if (display === '0') {
        setDisplay(num);
      } else if (display.replace('.', '').length < MAX_DIGITS) {
        setDisplay(display + num);
      }
    }
  };

  const handleDecimal = () => {
    if (lastWasResult) {
      setDisplay('0.');
      setLastWasResult(false);
    } else if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  };

  const handleOperator = (op) => {
    const operator = op === '*' ? '×' : op === '/' ? '÷' : op;
    setLastWasResult(false);
    setExpression(`${display} ${operator} `);
    setDisplay('0');
  };

  const handleEqual = () => {
    if (!expression) return;

    // Clean up expression for eval (using native JS math is safer if sanitized, 
    // but for a simple calc app, parsing is cleaner)
    const fullExpr = expression + display;
    const sanitizedExpr = fullExpr
      .replace(/×/g, '*')
      .replace(/÷/g, '/');

    try {
      // Basic safe evaluation wrapper
      // eslint-disable-next-line no-new-func
      let result = new Function('return ' + sanitizedExpr)();
      
      // Handle precision issues (e.g. 0.1 + 0.2)
      result = Math.round(result * 10000000000) / 10000000000;
      
      const resultStr = String(result);
      
      addToHistory(fullExpr, resultStr);
      setDisplay(resultStr);
      setExpression('');
      setLastWasResult(true);
    } catch (error) {
      setDisplay('Error');
      setLastWasResult(true);
    }
  };

  const handleClear = () => {
    setDisplay('0');
    setExpression('');
    setLastWasResult(false);
  };

  const handleBackspace = () => {
    if (lastWasResult) {
      setDisplay('0');
      setLastWasResult(false);
      return;
    }
    
    if (display.length === 1) {
      setDisplay('0');
    } else {
      setDisplay(display.slice(0, -1));
    }
  };

  const handleScientific = (func) => {
    const current = parseFloat(display);
    let result = 0;
    let expr = '';

    switch (func) {
      case 'sq':
        result = current * current;
        expr = `sqr(${current})`;
        break;
      case 'sqrt':
        result = Math.sqrt(current);
        expr = `√(${current})`;
        break;
      case 'sin':
        result = Math.sin(current); // Note: assumes radians
        expr = `sin(${current})`;
        break;
      case 'cos':
        result = Math.cos(current);
        expr = `cos(${current})`;
        break;
      case 'log':
        result = Math.log10(current);
        expr = `log(${current})`;
        break;
      case 'ln':
        result = Math.log(current);
        expr = `ln(${current})`;
        break;
      default:
        return;
    }

    // Format result
    result = Math.round(result * 10000000000) / 10000000000;
    const resultStr = String(result);
    
    addToHistory(expr, resultStr);
    setDisplay(resultStr);
    setLastWasResult(true);
  };

  const handlePercent = () => {
    const val = parseFloat(display);
    const res = val / 100;
    setDisplay(String(res));
    setLastWasResult(true);
  };

  const handleToggleSign = () => {
    setDisplay(String(parseFloat(display) * -1));
  };

  const addToHistory = (expr, res) => {
    setHistory(prev => [{ expression: expr, result: res, id: Date.now() }, ...prev].slice(0, 50));
  };

  const clearHistory = () => {
    setHistory([]);
  };

  const copyToClipboard = () => {
    // navigator.clipboard might be blocked in some iframe contexts, trying execCommand fallback if needed
    try {
        const textarea = document.createElement('textarea');
        textarea.value = display;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    } catch (err) {
        console.error('Failed to copy', err);
    }
  };

  const formatNumber = (numStr) => {
    if (numStr === 'Error') return 'Error';
    if (!numStr) return '0';
    const [integer, decimal] = numStr.split('.');
    // Add commas to integer part
    const formattedInt = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return decimal ? `${formattedInt}.${decimal}` : formattedInt;
  };

  // Theme Classes
  const theme = isDarkMode ? {
    bg: 'bg-slate-900',
    displayBg: 'bg-slate-800',
    text: 'text-white',
    secondaryText: 'text-slate-400',
    btnBg: 'bg-slate-700',
    btnHover: 'hover:bg-slate-600',
    btnActive: 'active:bg-slate-500',
    opBtnBg: 'bg-indigo-600',
    opBtnHover: 'hover:bg-indigo-500',
    functionBtnBg: 'bg-slate-600',
    historyBg: 'bg-slate-800',
    borderColor: 'border-slate-700'
  } : {
    bg: 'bg-gray-100',
    displayBg: 'bg-white',
    text: 'text-gray-900',
    secondaryText: 'text-gray-500',
    btnBg: 'bg-white',
    btnHover: 'hover:bg-gray-50',
    btnActive: 'active:bg-gray-200',
    opBtnBg: 'bg-blue-500 text-white',
    opBtnHover: 'hover:bg-blue-400',
    functionBtnBg: 'bg-gray-200',
    historyBg: 'bg-white',
    borderColor: 'border-gray-200'
  };

  const Button = ({ children, onClick, className = '', variant = 'default' }) => {
    let baseClass = `h-14 sm:h-16 rounded-2xl text-xl font-medium transition-all duration-100 flex items-center justify-center select-none shadow-sm active:scale-95 `;
    
    if (variant === 'operator') {
      baseClass += `${theme.opBtnBg} ${theme.opBtnHover} text-white`;
    } else if (variant === 'function') {
      baseClass += `${theme.functionBtnBg} ${theme.btnHover} ${isDarkMode ? 'text-cyan-300' : 'text-cyan-700'}`;
    } else if (variant === 'danger') {
      baseClass += `${isDarkMode ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30' : 'bg-red-100 text-red-600 hover:bg-red-200'}`;
    } else {
      baseClass += `${theme.btnBg} ${theme.btnHover} ${theme.text}`;
    }

    return (
      <button onClick={onClick} className={`${baseClass} ${className}`}>
        {children}
      </button>
    );
  };

  return (
    <div className={`min-h-screen w-full flex items-center justify-center p-4 ${theme.bg} font-sans transition-colors duration-300`}>
      
      {/* Main Container */}
      <div className={`relative w-full max-w-sm sm:max-w-md ${theme.displayBg} rounded-3xl shadow-2xl overflow-hidden border ${theme.borderColor}`}>
        
        {/* Header */}
        <div className="flex justify-between items-center p-4 pb-0">
          <div className="flex gap-2">
            <button 
              onClick={() => setShowHistory(!showHistory)} 
              className={`p-2 rounded-full ${theme.btnHover} ${showHistory ? 'text-indigo-500 bg-indigo-500/10' : theme.secondaryText}`}
            >
              <History size={20} />
            </button>
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)} 
              className={`p-2 rounded-full ${theme.btnHover} ${theme.secondaryText}`}
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
          <div className={`text-xs font-bold tracking-widest uppercase ${theme.secondaryText}`}>
            Scientific
          </div>
        </div>

        {/* Display */}
        <div className="p-6 flex flex-col items-end justify-end h-48 break-all">
          <div className={`text-lg mb-2 h-6 ${theme.secondaryText} font-medium`}>
            {expression}
          </div>
          <div className="flex items-center gap-2 w-full justify-end">
            {lastWasResult && (
               <button 
                 onClick={copyToClipboard}
                 className={`p-1.5 rounded-lg transition-colors ${theme.btnHover} ${copied ? 'text-green-500' : theme.secondaryText} opacity-50 hover:opacity-100`}
                 title="Copy to clipboard"
               >
                 {copied ? <Check size={16} /> : <Copy size={16} />}
               </button>
            )}
            <div className={`text-5xl sm:text-6xl font-light tracking-tight ${theme.text} transition-all duration-200`}>
              {formatNumber(display)}
            </div>
          </div>
        </div>

        {/* Keypad */}
        <div className={`p-4 grid grid-cols-4 gap-3 sm:gap-4 ${isDarkMode ? 'bg-slate-900/50' : 'bg-gray-50'}`}>
          
          {/* Row 1 */}
          <Button variant="function" onClick={handleClear} className="text-lg">AC</Button>
          <Button variant="function" onClick={handleBackspace}><Delete size={20} /></Button>
          <Button variant="function" onClick={handlePercent}>%</Button>
          <Button variant="operator" onClick={() => handleOperator('/')}>÷</Button>

          {/* Row 2 */}
          <Button onClick={() => handleNumber('7')}>7</Button>
          <Button onClick={() => handleNumber('8')}>8</Button>
          <Button onClick={() => handleNumber('9')}>9</Button>
          <Button variant="operator" onClick={() => handleOperator('*')}>×</Button>

          {/* Row 3 */}
          <Button onClick={() => handleNumber('4')}>4</Button>
          <Button onClick={() => handleNumber('5')}>5</Button>
          <Button onClick={() => handleNumber('6')}>6</Button>
          <Button variant="operator" onClick={() => handleOperator('-')}>−</Button>

          {/* Row 4 */}
          <Button onClick={() => handleNumber('1')}>1</Button>
          <Button onClick={() => handleNumber('2')}>2</Button>
          <Button onClick={() => handleNumber('3')}>3</Button>
          <Button variant="operator" onClick={() => handleOperator('+')}>+</Button>

          {/* Row 5 */}
          <Button variant="function" onClick={handleToggleSign}>+/-</Button>
          <Button onClick={() => handleNumber('0')}>0</Button>
          <Button onClick={handleDecimal}>.</Button>
          <Button variant="operator" onClick={handleEqual}>=</Button>
          
          {/* Scientific Row (Hidden on very small screens if needed, but flex wrap handles it) */}
        </div>

        {/* Extended Functions Drawer (Bottom) */}
        <div className={`px-4 pb-4 grid grid-cols-4 gap-3 sm:gap-4 ${isDarkMode ? 'bg-slate-900/50' : 'bg-gray-50'}`}>
           <Button variant="function" className="h-10 text-sm" onClick={() => handleScientific('sin')}>sin</Button>
           <Button variant="function" className="h-10 text-sm" onClick={() => handleScientific('cos')}>cos</Button>
           <Button variant="function" className="h-10 text-sm" onClick={() => handleScientific('sqrt')}>√</Button>
           <Button variant="function" className="h-10 text-sm" onClick={() => handleScientific('sq')}>x²</Button>
        </div>

        {/* History Overlay */}
        <div className={`absolute inset-0 ${theme.historyBg} transition-transform duration-300 z-20 flex flex-col ${showHistory ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="flex justify-between items-center p-4 border-b border-gray-200/10">
            <h3 className={`text-xl font-bold ${theme.text}`}>History</h3>
            <div className="flex gap-2">
              <button 
                onClick={clearHistory}
                className={`p-2 rounded-lg ${theme.btnHover} text-red-400 hover:text-red-500`}
                title="Clear History"
              >
                <Delete size={20} />
              </button>
              <button 
                onClick={() => setShowHistory(false)}
                className={`p-2 rounded-lg ${theme.btnHover} ${theme.text}`}
              >
                <RotateCcw size={20} className="rotate-90" />
              </button>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {history.length === 0 ? (
              <div className={`text-center mt-10 ${theme.secondaryText}`}>No history yet</div>
            ) : (
              history.map((item) => (
                <div 
                  key={item.id} 
                  onClick={() => {
                    setDisplay(item.result);
                    setShowHistory(false);
                    setLastWasResult(true);
                  }}
                  className={`p-3 rounded-xl ${isDarkMode ? 'bg-slate-700/50 hover:bg-slate-700' : 'bg-gray-50 hover:bg-gray-100'} cursor-pointer transition-colors`}
                >
                  <div className={`text-sm ${theme.secondaryText} text-right mb-1`}>{item.expression} =</div>
                  <div className={`text-xl ${theme.text} font-medium text-right`}>{formatNumber(item.result)}</div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
      
      {/* Keyboard Shortcuts Hint */}
      <div className={`fixed bottom-4 right-4 ${theme.secondaryText} text-xs hidden lg:block opacity-50`}>
        Keyboard support enabled
      </div>

    </div>
  );
};

export default App;