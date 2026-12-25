import React, { useState, useRef, useEffect } from 'react';
import { Send, Search, ExternalLink, Sparkles, Trash2, LayoutGrid, MessageSquare } from 'lucide-react';
import { searchWeb } from './searchService';
import FrameComposer from './FrameComposer';

export default function App() {
  const [tab, setTab] = useState('chat');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Ola! Escreva qualquer pergunta que eu pesquiso na web sem API e trago os principais resultados.',
      results: [],
      googleUrl: null
    }
  ]);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, tab]);

  async function handleSend(e) {
    e.preventDefault();
    const query = input.trim();
    if (!query || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text: query }]);
    setInput('');
    setLoading(true);

    try {
      const data = await searchWeb(query);
      const summary =
        data.results.length > 0
          ? `Encontrei ${data.results.length} resultado(s) para "${query}":`
          : `Nao encontrei resumo instantaneo para "${query}". Use o botao abaixo para abrir no Google.`;

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: summary,
          results: data.results,
          googleUrl: data.googleUrl
        }
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'Ocorreu um erro ao buscar. Verifique a ligacao e tente novamente.',
          results: [],
          googleUrl: `https://www.google.com/search?q=${encodeURIComponent(query)}`
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-100">
      <header className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-slate-800/80 backdrop-blur bg-slate-950/70 gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Sparkles className="w-5 h-5 text-slate-950" />
          </div>
          <div>
            <h1 className="font-semibold text-base leading-tight">PesquisaIA</h1>
            <p className="text-xs text-slate-400">Busca + Estudio de Quadros</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setTab('chat')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              tab === 'chat'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Pesquisa
          </button>
          <button
            onClick={() => setTab('frames')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              tab === 'frames'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Quadros IA
          </button>
          {tab === 'chat' && (
            <button
              onClick={() =>
                setMessages([
                  {
                    role: 'assistant',
                    text: 'Historico limpo. O que quer pesquisar agora?',
                    results: [],
                    googleUrl: null
                  }
                ])
              }
              className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition"
              title="Limpar conversa"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {tab === 'frames' ? (
        <div className="flex-1 overflow-y-auto">
          <FrameComposer />
        </div>
      ) : (
        <>
          <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-5 max-w-4xl w-full mx-auto">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[90%] sm:max-w-[80%] rounded-2xl px-4 py-3 shadow-sm ${
                    msg.role === 'user'
                      ? 'bg-indigo-600 text-white rounded-br-sm'
                      : 'bg-slate-800/80 border border-slate-700/70 text-slate-100 rounded-bl-sm'
                  }`}
                >
                  <p className="text-sm leading-relaxed">{msg.text}</p>

                  {msg.results?.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {msg.results.map((r, idx) => (
                        <a
                          key={idx}
                          href={r.url}
                          target="_blank"
                          rel="noreferrer"
                          className="block p-3 rounded-xl bg-slate-900/80 border border-slate-700/60 hover:border-indigo-400/70 transition"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-indigo-300 line-clamp-1">
                              {r.title}
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 shrink-0">
                              {r.source}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-1 line-clamp-2">{r.snippet}</p>
                        </a>
                      ))}
                    </div>
                  )}

                  {msg.googleUrl && (
                    <a
                      href={msg.googleUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 mt-3 text-xs font-medium text-cyan-300 hover:text-cyan-200"
                    >
                      <Search className="w-3.5 h-3.5" />
                      Abrir pesquisa completa no Google
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-slate-800/80 border border-slate-700/70 rounded-2xl rounded-bl-sm px-4 py-3 text-sm text-slate-300 animate-pulse">
                  A pesquisar na web...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </main>

          <form
            onSubmit={handleSend}
            className="px-4 sm:px-6 py-4 border-t border-slate-800/80 bg-slate-950/80 backdrop-blur"
          >
            <div className="max-w-4xl mx-auto flex items-center gap-2 bg-slate-900 border border-slate-700 rounded-2xl px-3 py-2 focus-within:border-indigo-500 transition">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Pergunte qualquer coisa..."
                className="flex-1 bg-transparent outline-none text-sm text-slate-100 placeholder-slate-500 px-2"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white transition"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
