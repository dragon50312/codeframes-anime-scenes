import { useEffect, useMemo, useRef, useState } from "react";
import { Download, Eraser, Grid3X3, ImagePlus, PaintBucket, Pencil, Redo2, RotateCcw, Undo2, WandSparkles } from "lucide-react";
import { createDocument, floodFill, rgbaFromHex, setPixel, type PixelDocument } from "./pixel/pixel-utils";

type Tool = "pencil" | "eraser" | "fill";
const palette = ["#20242b", "#ffffff", "#e8c69a", "#a86f4b", "#603b35", "#362b38", "#bd4545", "#e58b45", "#e6c84f", "#76a85c", "#397b54", "#356c9b", "#6e83bb", "#9b75b5", "#d58eae", "#7b8794"];

export default function App() {
  const [width, setWidth] = useState(32);
  const [height, setHeight] = useState(32);
  const [doc, setDoc] = useState<PixelDocument>(() => createDocument(32, 32));
  const [color, setColor] = useState("#397b54");
  const [tool, setTool] = useState<Tool>("pencil");
  const [showGrid, setShowGrid] = useState(true);
  const [zoom, setZoom] = useState(12);
  const [history, setHistory] = useState<PixelDocument[]>([]);
  const [future, setFuture] = useState<PixelDocument[]>([]);
  const [drawing, setDrawing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scale = useMemo(() => Math.max(3, Math.min(20, zoom)), [zoom]);

  const snapshot = (source = doc) => ({ width: source.width, height: source.height, pixels: new Uint8ClampedArray(source.pixels) });
  const commit = (next: PixelDocument) => {
    setHistory((h) => [...h.slice(-39), snapshot()]);
    setFuture([]);
    setDoc(next);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const image = new ImageData(new Uint8ClampedArray(doc.pixels), doc.width, doc.height);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.putImageData(image, 0, 0);
  }, [doc]);

  const pointFromEvent = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: Math.floor(((event.clientX - rect.left) / rect.width) * doc.width),
      y: Math.floor(((event.clientY - rect.top) / rect.height) * doc.height)
    };
  };

  const paintAt = (x: number, y: number, source: PixelDocument) => {
    const next = snapshot(source);
    if (tool === "fill") floodFill(next, x, y, rgbaFromHex(color));
    else setPixel(next, x, y, tool === "eraser" ? [0, 0, 0, 0] : rgbaFromHex(color));
    setDoc(next);
  };

  const startPaint = (event: React.PointerEvent<HTMLCanvasElement>) => {
    event.preventDefault();
    const { x, y } = pointFromEvent(event);
    if (tool === "fill") {
      const next = snapshot();
      floodFill(next, x, y, rgbaFromHex(color));
      commit(next);
      return;
    }
    setHistory((h) => [...h.slice(-39), snapshot()]);
    setFuture([]);
    setDrawing(true);
    const next = snapshot();
    setPixel(next, x, y, tool === "eraser" ? [0, 0, 0, 0] : rgbaFromHex(color));
    setDoc(next);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const movePaint = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing) return;
    const { x, y } = pointFromEvent(event);
    setDoc((current) => {
      const next = snapshot(current);
      setPixel(next, x, y, tool === "eraser" ? [0, 0, 0, 0] : rgbaFromHex(color));
      return next;
    });
  };

  const stopPaint = () => setDrawing(false);

  const resizeCanvas = () => {
    const w = Math.max(1, Math.min(512, Math.floor(width)));
    const h = Math.max(1, Math.min(512, Math.floor(height)));
    const next = createDocument(w, h);
    for (let y = 0; y < Math.min(h, doc.height); y++) {
      for (let x = 0; x < Math.min(w, doc.width); x++) {
        const from = (y * doc.width + x) * 4;
        const to = (y * w + x) * 4;
        next.pixels.set(doc.pixels.slice(from, from + 4), to);
      }
    }
    commit(next);
    setWidth(w); setHeight(h);
  };

  const undo = () => {
    if (!history.length) return;
    setFuture((f) => [snapshot(), ...f]);
    setDoc(history[history.length - 1]);
    setHistory((h) => h.slice(0, -1));
  };
  const redo = () => {
    if (!future.length) return;
    setHistory((h) => [...h, snapshot()]);
    setDoc(future[0]);
    setFuture((f) => f.slice(1));
  };

  const exportPng = () => {
    const source = document.createElement("canvas");
    source.width = doc.width; source.height = doc.height;
    const ctx = source.getContext("2d");
    if (!ctx) return;
    ctx.putImageData(new ImageData(new Uint8ClampedArray(doc.pixels), doc.width, doc.height), 0, 0);
    source.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url; link.download = `sprite-${doc.width}x${doc.height}.png`;
      link.click(); URL.revokeObjectURL(url);
    }, "image/png");
  };

  const clear = () => commit(createDocument(doc.width, doc.height));

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-mark">CF</div>
        <div className="brand-copy"><strong>CODE FRAMES <span>RPG STUDIO</span></strong><small>Pixel Art Creator · Versión 0.1.0</small></div>
        <div className="top-spacer" />
        <span className="status-dot" /> <span className="status-text">Proyecto local</span>
        <button className="primary-button" onClick={exportPng}><Download size={16}/> Exportar PNG</button>
      </header>

      <nav className="module-nav">
        <button className="nav-active"><WandSparkles size={16}/> Character Studio</button>
        <button disabled title="Próximamente">Criaturas</button>
        <button disabled title="Próximamente">Tilesets</button>
        <button disabled title="Próximamente">Edificios</button>
        <button disabled title="Próximamente">Entornos</button>
        <button disabled title="Próximamente">Efectos</button>
      </nav>

      <main className="workspace">
        <aside className="left-panel panel">
          <div className="panel-heading"><span>HERRAMIENTAS</span><small>EDITOR</small></div>
          <div className="tool-grid">
            <button className={tool === "pencil" ? "tool selected" : "tool"} onClick={() => setTool("pencil")}><Pencil/><span>Lápiz</span></button>
            <button className={tool === "eraser" ? "tool selected" : "tool"} onClick={() => setTool("eraser")}><Eraser/><span>Borrador</span></button>
            <button className={tool === "fill" ? "tool selected" : "tool"} onClick={() => setTool("fill")}><PaintBucket/><span>Relleno</span></button>
            <button className="tool" onClick={undo} disabled={!history.length}><Undo2/><span>Deshacer</span></button>
            <button className="tool" onClick={redo} disabled={!future.length}><Redo2/><span>Rehacer</span></button>
            <button className="tool" onClick={clear}><RotateCcw/><span>Limpiar</span></button>
          </div>

          <div className="section-divider"/>
          <div className="panel-heading"><span>LIENZO</span></div>
          <label className="field-label">Resolución personalizada</label>
          <div className="dimension-row">
            <label><span>Ancho</span><input type="number" min="1" max="512" value={width} onChange={(e) => setWidth(Number(e.target.value))}/></label>
            <span className="dimension-x">×</span>
            <label><span>Alto</span><input type="number" min="1" max="512" value={height} onChange={(e) => setHeight(Number(e.target.value))}/></label>
          </div>
          <div className="preset-row">
            {[16, 24, 32, 48, 64, 96, 128].map((n) => <button key={n} onClick={() => {setWidth(n);setHeight(n);}}>{n}</button>)}
          </div>
          <button className="secondary-button full" onClick={resizeCanvas}>Aplicar tamaño</button>

          <div className="section-divider"/>
          <div className="panel-heading"><span>VISTA</span></div>
          <label className="toggle-row"><span><Grid3X3 size={15}/> Cuadrícula</span><input type="checkbox" checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)}/></label>
          <label className="field-label">Zoom · {Math.round(scale * 100 / 12)}%</label>
          <input className="range" type="range" min="3" max="20" value={zoom} onChange={(e) => setZoom(Number(e.target.value))}/>
          <div className="hint">El lienzo conserva sus píxeles originales al exportar.</div>
        </aside>

        <section className="canvas-panel">
          <div className="canvas-toolbar"><div><strong>Área de dibujo</strong><span> / Personaje sin nombre</span></div><span>{doc.width} × {doc.height} px</span></div>
          <div className="canvas-stage">
            <div className="canvas-wrap" style={{width: doc.width * scale, height: doc.height * scale}}>
              <canvas ref={canvasRef} width={doc.width} height={doc.height}
                style={{width: doc.width * scale, height: doc.height * scale, imageRendering: "pixelated"}}
                className={showGrid ? "pixel-canvas with-grid" : "pixel-canvas"}
                onPointerDown={startPaint} onPointerMove={movePaint}
                onPointerUp={stopPaint} onPointerCancel={stopPaint} onLostPointerCapture={stopPaint}/>
            </div>
          </div>
          <div className="canvas-footer"><span>Fondo transparente</span><span>RGBA · {doc.width * doc.height} píxeles</span></div>
        </section>

        <aside className="right-panel panel">
          <div className="panel-heading"><span>COLOR</span><small>PALETA</small></div>
          <div className="current-color"><input type="color" value={color} onChange={(e) => setColor(e.target.value)}/><div><strong>{color.toUpperCase()}</strong><small>Color activo</small></div></div>
          <div className="swatch-grid">{palette.map((c) => <button key={c} title={c} style={{background:c}} className={color === c ? "swatch active" : "swatch"} onClick={() => setColor(c)}/>)}</div>
          <div className="section-divider"/>
          <div className="panel-heading"><span>GENERADOR</span><small>PRÓXIMAMENTE</small></div>
          <div className="coming-card"><WandSparkles size={21}/><strong>Generación procedural</strong><p>Plantillas de cuerpo, cabello, vestimenta y accesorios se incorporarán en la siguiente iteración.</p></div>
          <div className="section-divider"/>
          <div className="panel-heading"><span>CAPAS</span><small>V1</small></div>
          <div className="layer-row"><span className="layer-thumb"/> <span>Capa 1</span><small>Visible</small></div>
          <div className="hint">La edición por capas está prevista para la siguiente iteración. Esta versión trabaja sobre una capa base.</div>
        </aside>
      </main>
      <footer className="app-footer"><span>CODE FRAMES RPG STUDIO</span><span>Motor Pixel · Desarrollo inicial</span><span>Hecho para RPG 2D</span></footer>
    </div>
  );
}
