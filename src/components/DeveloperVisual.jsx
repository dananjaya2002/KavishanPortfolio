import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, Pause, Play, RotateCcw } from "lucide-react";
import useReducedMotion from "../hooks/useReducedMotion.js";
import engineeringModes from "../data/engineeringModes.json";
import { drawAtom } from "./atomScene.js";

const INITIAL_VIEW = { x: -.12, y: .21 };
const ROTATE_STEP = Math.PI / 15;
const KEYS = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
const clampTilt = (x) => Math.max(-1.32, Math.min(1.32, x));

export default function DeveloperVisual({ engineeringMode, onEngineeringModeChange, theme }) {
  const modeIndex = Math.max(0, engineeringModes.findIndex(({ id }) => id === engineeringMode));
  const [paused, setPaused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(!document.hidden);
  const [dialogOpen, setDialogOpen] = useState(() => document.body.classList.contains("modal-open"));
  const reduced = useReducedMotion();
  const sceneRef = useRef(null);
  const canvasRef = useRef(null);
  const redraw = useRef(null);
  const view = useRef({ ...INITIAL_VIEW });
  const pointer = useRef({ x: 0, y: 0 });
  const drag = useRef(null);
  const elapsed = useRef(0);
  const running = visible && pageVisible && !dialogOpen && !dragging && !paused && !reduced;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .1 });
    observer.observe(sceneRef.current);
    const onVisibilityChange = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibilityChange);
    const watchDialog = new MutationObserver(() => setDialogOpen(document.body.classList.contains("modal-open")));
    watchDialog.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    return () => {
      observer.disconnect();
      watchDialog.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    if (!context) return undefined;
    let frame = 0;
    let previous = null;
    let width = 0;
    let height = 0;
    const request = () => {
      if (!frame && width && height) frame = requestAnimationFrame(paint);
    };
    // The clock runs only while the artwork is in view. Clamp a delayed frame to avoid jumps.
    function paint(now) {
      frame = 0;
      if (running && previous !== null) elapsed.current += Math.min((now - previous) / 1000, .05);
      previous = now;
      drawAtom(context, width, height, {
        x: view.current.x + (reduced ? 0 : pointer.current.x),
        y: view.current.y + (reduced ? 0 : pointer.current.y),
      }, elapsed.current, theme === "dark");
      if (running) request();
    }
    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      const pixelWidth = Math.round(width * ratio);
      const pixelHeight = Math.round(height * ratio);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      request();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    redraw.current = request;
    resize();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      redraw.current = null;
    };
  }, [reduced, running, theme]);

  const reset = () => {
    view.current = { ...INITIAL_VIEW };
    pointer.current = { x: 0, y: 0 };
    elapsed.current = 0;
    redraw.current?.();
  };

  const rotateWithKeyboard = (event) => {
    if (event.key === "Home") { event.preventDefault(); reset(); return; }
    const step = KEYS[event.key];
    if (!step) return;
    event.preventDefault();
    pointer.current = { x: 0, y: 0 };
    view.current = { x: clampTilt(view.current.x + step[0] * ROTATE_STEP), y: view.current.y + step[1] * ROTATE_STEP };
    redraw.current?.();
  };

  const startDrag = (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    drag.current = { ...view.current, startX: event.clientX, startY: event.clientY, id: event.pointerId };
    pointer.current = { x: 0, y: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  };

  const movePointer = (event) => {
    if (event.pointerType !== "mouse") return;
    if (drag.current) {
      const start = drag.current;
      view.current = {
        x: clampTilt(start.x - (event.clientY - start.startY) * .006),
        y: start.y + (event.clientX - start.startX) * .006,
      };
    } else if (running && !event.currentTarget.matches(":focus-visible")) {
      const rect = event.currentTarget.getBoundingClientRect();
      pointer.current = {
        x: (rect.top + rect.height / 2 - event.clientY) * .0009,
        y: (event.clientX - rect.left - rect.width / 2) * .0009,
      };
    }
    redraw.current?.();
  };

  const finishDrag = (event) => {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
  };

  return (
    <div className={`developer-visual atom-visual${dragging ? " is-dragging" : ""}`}>
      <div ref={sceneRef} className="atom-scene" role="group" tabIndex={0}
        aria-label="Decorative atom illustration" aria-describedby="atom-instructions"
        data-motion={running ? "running" : "paused"} onKeyDown={rotateWithKeyboard}
        onPointerDown={startDrag} onPointerMove={movePointer} onPointerUp={finishDrag} onPointerCancel={finishDrag}
        onLostPointerCapture={finishDrag} onPointerLeave={() => {
          pointer.current = { x: 0, y: 0 };
          redraw.current?.();
        }}>
        <canvas ref={canvasRef} aria-hidden="true" />
      </div>
      <div className="holo-controls">
        <div><span className="eyebrow">Site accent</span><strong aria-live="polite">{engineeringModes[modeIndex].name}</strong></div>
        <button className="icon-button" type="button" aria-label="Next engineering mode" title="Next engineering mode" onClick={() => onEngineeringModeChange(engineeringModes[(modeIndex + 1) % engineeringModes.length].id)}><ArrowRight size={18} /></button>
        <button className="icon-button" type="button" aria-label="Pause atom animation" title={reduced ? "Reduced motion is on" : paused ? "Resume atom animation" : "Pause atom animation"} aria-pressed={paused || reduced} disabled={reduced} onClick={() => setPaused((current) => !current)}>{paused || reduced ? <Play size={17} /> : <Pause size={17} />}</button>
        <button className="icon-button" type="button" id="atom-reset" aria-label="Reset atom view" title="Reset atom view" onClick={reset}><RotateCcw size={18} /></button>
      </div>
      <p id="atom-instructions" className="atom-instructions">{reduced ? "Motion off · Arrow keys to rotate · Home to reset" : "Drag to rotate · Arrow keys to rotate · Home to reset"}</p>
    </div>
  );
}
