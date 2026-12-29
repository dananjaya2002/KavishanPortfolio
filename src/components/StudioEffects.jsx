import { useEffect, useRef } from "react";
import useReducedMotion from "../hooks/useReducedMotion.js";

export function useStudioPointer() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const element = ref.current;
    if (!element || reduced || !window.matchMedia("(pointer: fine)").matches) return undefined;
    let frame = 0;
    const move = (event) => {
      if (event.pointerType !== "mouse") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = element.getBoundingClientRect();
        element.style.setProperty("--pointer-x", `${event.clientX - rect.left}px`);
        element.style.setProperty("--pointer-y", `${event.clientY - rect.top}px`);
        element.style.setProperty("--spotlight-opacity", "1");
      });
    };
    const leave = () => {
      cancelAnimationFrame(frame);
      element.style.setProperty("--spotlight-opacity", "0");
    };
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerleave", leave);
    return () => {
      leave();
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerleave", leave);
    };
  }, [reduced]);
  return ref;
}

export function HeadlineText({ text, offset = 0 }) {
  let index = offset;
  return text.split(" ").map((word, wordIndex) => (
    <span className="headline-word" key={`${wordIndex}-${word}`}>
      {wordIndex > 0 && " "}
      {[...word].map((character) => {
        const characterIndex = index++;
        return <span className="headline-char" key={characterIndex} style={{ "--character-index": characterIndex }}>{character}</span>;
      })}
    </span>
  ));
}
