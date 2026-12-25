import React, { useEffect, useRef, useState } from 'react';
import { Download, Upload, Wand2, Layers } from 'lucide-react';
import { buildSmartPanels } from './imageService';

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export default function FrameComposer() {
  const [prompt, setPrompt] = useState('');
  const [panelCount, setPanelCount] = useState(4);
  const [style, setStyle] = useState('moderno e limpo');
  const [layout, setLayout] = useState('grid');
  const [panels, setPanels] = useState([]);
  const [contextInfo, setContextInfo] = useState('');
  const [loading, setLoading] = useState(false);
  const canvasRef = useRef(null);

  async function handleGeneratePlan(e) {
    e.preventDefault();
    if (!prompt.trim() || loading) return;
    setLoading(true);
    try {
      const plan = await buildSmartPanels(prompt, panelCount, style);
      setContextInfo(plan.contextSnippet);
      setPanels(plan.panels);
    } finally {
      setLoading(false);
    }
  }

  function handleUploadForPanel(panelId, file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setPanels((prev) =>
        prev.map((p) => (p.id === panelId ? { ...p, uploadedDataUrl: reader.result } : p))
      );
    };
    reader.readAsDataURL(file);
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || panels.length === 0) return;

    const ctx = canvas.getContext('2d');
    const count = panels.length;

    let cols = 2;
    let rows = Math.ceil(count / 2);
    if (layout === 'horizontal') {
      cols = count;
      rows = 1;
    } else if (layout === 'vertical') {
      cols = 1;
      rows = count;
    }

    const cellW = 540;
    const cellH = 360;
    const gap = 20;

    canvas.width = cols * cellW + (cols + 1) * gap;
    canvas.height = rows * cellH + (rows + 1) * gap;

    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    (async () => {
      for (let i = 0; i < panels.length; i++) {
        const p = panels[i];
        const c = i % cols;
        const r = Math.floor(i / cols);
        const x = gap + c * (cellW + gap);
        const y = gap + r * (cellH + gap);

        ctx.fillStyle = '#0f172a';
        ctx.fillRect(x, y, cellW, cellH);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, cellW, cellH);

        const sourceImg = p.uploadedDataUrl || p.imageUrl;
        if (sourceImg) {
          try {
            const img = await loadImage(sourceImg);
            ctx.drawImage(img, x, y, cellW, cellH - 64);
          } catch (_) {}
        }

        ctx.fillStyle = 'rgba(2, 6, 23, 0.92)';
        ctx.fillRect(x, y + cellH - 64, cellW, 64);

        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 16px sans-serif';
        ctx.fillText(p.title, x + 14, y + cellH - 38);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '12px sans-serif';
        ctx.fillText(p.smartPrompt.slice(0, 72), x + 14, y + cellH - 16);
      }
    })();
  }, [panels, layout]);

  function handleExportPng() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'quadros-pesquisa-ia.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  return (
    <div className="max-w-5xl w-full mx-auto px-4 py-6 space-y-6">
      <form
        onSubmit={handleGeneratePlan}
        className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-900/90 border border-slate-800 p-4 rounded-2xl"
      >
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ex: guia visual em 4 quadros..."
          className="sm:col-span-2 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
        />
        <select
          value={panelCount}
          onChange={(e) => setPanelCount(Number(e.target.value))}
          className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm"
        >
          <option value={2}>2 quadros</option>
          <option value={3}>3 quadros</option>
          <option value={4}>4 quadros</option>
          <option value={6}>6 quadros</option>
        </select>
        <button
          type="submit"
          disabled={loading || !prompt.trim()}
          className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 rounded-xl px-4 py-2.5 text-sm font-medium"
        >
          <Wand2 className="w-4 h-4" />
          {loading ? 'A planear...' : 'Gerar Quadros'}
        </button>

        <div className="sm:col-span-2 flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <Layers className="w-4 h-4 text-cyan-400" />
          <span>Estilo:</span>
          <input
            type="text"
            value={style}
            onChange={(e) => setStyle(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-slate-200"
          />
        </div>

        <div className="sm:col-span-2 flex items-center justify-end gap-2">
          <select
            value={layout}
            onChange={(e) => setLayout(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
          >
            <option value="grid">Grade (2 colunas)</option>
            <option value="horizontal">Faixa horizontal</option>
            <option value="vertical">Coluna vertical</option>
          </select>
          <button
            type="button"
            onClick={handleExportPng}
            disabled={panels.length === 0}
            className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 rounded-lg px-3 py-1.5 text-xs font-medium"
          >
            <Download className="w-3.5 h-3.5" />
            Baixar PNG
          </button>
        </div>
      </form>

      {contextInfo && (
        <div className="text-xs text-slate-300 bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <strong className="text-cyan-300">Contexto pesquisado:</strong> {contextInfo}
        </div>
      )}

      {panels.length > 0 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {panels.map((p) => (
              <div
                key={p.id}
                className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-indigo-300">{p.title}</span>
                  <label className="inline-flex items-center gap-1 text-xs bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded-lg cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    Juntar imagem
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUploadForPanel(p.id, e.target.files?.[0])}
                    />
                  </label>
                </div>
                <p className="text-xs text-slate-400">{p.smartPrompt}</p>
              </div>
            ))}
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3 overflow-auto">
            <canvas ref={canvasRef} className="max-w-full h-auto mx-auto rounded-xl" />
          </div>
        </>
      )}
    </div>
  );
}
