import { useState } from 'react';

interface ParserVisualizerProps {
  hasPaid: boolean;
  onPayClick: () => void;
  onParseComplete: () => void;
}

export default function ParserVisualizer({ hasPaid, onPayClick, onParseComplete }: ParserVisualizerProps) {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'toon-to-json' | 'json-to-toon'>('toon-to-json');
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const handleParse = async () => {
    if (!hasPaid) {
      onPayClick();
      return;
    }

    setError('');
    setResult(null);

    try {
      const endpoint = mode === 'toon-to-json' ? 'toon-to-json' : 'json-to-toon';
      const res = await fetch(`http://localhost:5000/api/parse/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ input }),
      });

      const data = await res.json();
      
      if (res.status === 403) {
         // Payment required / consumed
         onParseComplete(); // Reset state so user is prompted to pay
         throw new Error(data.message);
      }

      if (!res.ok) throw new Error(data.message);

      setResult(data);
      // Payment consumed successfully
      onParseComplete();
      
    } catch (err: any) {
      setError(err.message);
    }
  };

  const copyToClipboard = () => {
    if (result) {
      const text = mode === 'toon-to-json' 
        ? JSON.stringify(result.ast, null, 2) 
        : result.toon;
      navigator.clipboard.writeText(text);
      // Optional: Show toast or feedback
    }
  };

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-800/50 p-1 rounded-xl w-fit border border-white/5">
        <button
          onClick={() => setMode('toon-to-json')}
          className={`px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
            mode === 'toon-to-json' 
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
              : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
        >
          TOON → JSON
        </button>
        <button
          onClick={() => setMode('json-to-toon')}
          className={`px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
            mode === 'json-to-toon' 
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20' 
              : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
        >
          JSON → TOON
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-grow min-h-0">
        {/* Input Section */}
        <div className="flex flex-col space-y-2 h-96 lg:h-full">
          <div className="flex justify-between items-center">
            <label className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Input</label>
            <button
              onClick={handleParse}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold py-1.5 px-6 rounded-lg shadow-lg shadow-purple-500/30 transition-all transform hover:scale-105 active:scale-95 text-sm"
            >
              Parse
            </button>
          </div>
          <div className="relative flex-grow group">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full h-full p-4 bg-[#0d1117] text-gray-300 font-mono text-sm rounded-xl border border-gray-700/50 focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 focus:outline-none resize-none transition-all shadow-inner"
              placeholder={mode === 'toon-to-json' ? '// Enter TOON code here...\nRect(0,0,100,100)' : '{\n  "type": "Program",\n  "body": []\n}'}
              spellCheck={false}
            />
            <div className="absolute inset-0 rounded-xl pointer-events-none border border-white/5 group-hover:border-white/10 transition-colors"></div>
          </div>
          {error && <p className="text-red-400 text-xs bg-red-500/10 p-2 rounded border border-red-500/20">{error}</p>}
        </div>

        {/* Output Section */}
        <div className="flex flex-col space-y-2 h-96 lg:h-full">
          <div className="flex justify-between items-center">
            <label className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Output</label>
            {result && (
              <button 
                onClick={copyToClipboard}
                className="text-xs text-gray-400 hover:text-white transition-colors flex items-center space-x-1"
              >
                <span>Copy</span>
              </button>
            )}
          </div>
          <div className="flex-grow bg-[#0d1117] p-4 rounded-xl border border-gray-700/50 font-mono text-sm overflow-auto shadow-inner relative group">
            {result ? (
              mode === 'toon-to-json' ? (
                <div className="space-y-4">
                  <div>
                    <h3 className="text-green-400/80 font-bold mb-2 text-xs uppercase tracking-wider">AST (JSON)</h3>
                    <pre className="text-green-300">{JSON.stringify(result.ast, null, 2)}</pre>
                  </div>
                  <div className="pt-4 border-t border-gray-800">
                    <h3 className="text-yellow-400/80 font-bold mb-2 text-xs uppercase tracking-wider">Tokens</h3>
                    <pre className="text-yellow-300 text-xs opacity-80">{JSON.stringify(result.tokens, null, 2)}</pre>
                  </div>
                </div>
              ) : (
                <div>
                  <h3 className="text-purple-400/80 font-bold mb-2 text-xs uppercase tracking-wider">TOON Code</h3>
                  <pre className="text-purple-300">{result.toon}</pre>
                </div>
              )
            ) : (
              <div className="flex items-center justify-center h-full text-gray-600 italic">
                Output will appear here...
              </div>
            )}
            <div className="absolute inset-0 rounded-xl pointer-events-none border border-white/5 group-hover:border-white/10 transition-colors"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
