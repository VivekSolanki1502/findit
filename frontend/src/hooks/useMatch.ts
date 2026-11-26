import { useEffect, useState } from 'react';
import type { LostItem, FoundItem, MatchResult } from '../types';

type FinditEngineModule = {
  cwrap: (name: string, returnType: string, argTypes: string[]) => (...args: unknown[]) => number;
  _malloc: (size: number) => number;
  _free: (pointer: number) => void;
  UTF8ToString: (pointer: number) => string;
  stringToUTF8: (value: string, pointer: number, maxBytes: number) => void;
  lengthBytesUTF8: (value: string) => number;
};

declare global {
  interface Window {
    createFinditEngine?: (options?: { locateFile?: (path: string) => string }) => Promise<FinditEngineModule>;
  }
}

export function useMatch() {
  const [engine, setEngine] = useState<FinditEngineModule | null>(null);

  useEffect(() => {
    let active = true;
    const script = document.createElement('script');
    script.src = '/findit_engine.js';
    script.async = true;
    script.onload = async () => {
      if (!active || !window.createFinditEngine) return;
      try {
        const module = await window.createFinditEngine({
          locateFile: (path) => `/${path}`,
        });
        if (active) setEngine(module);
      } catch (error) {
        console.error('Could not initialize the FINDIT C matching engine.', error);
      }
    };
    document.head.appendChild(script);
    return () => {
      active = false;
      script.remove();
    };
  }, []);

  const match = async (lost: LostItem, found: FoundItem): Promise<MatchResult | null> => {
    if (!engine) return null;

    const textValues = [
      lost.name,
      lost.category,
      lost.colour,
      lost.location,
      found.name,
      found.category,
      found.colour,
      found.location,
    ];
    const allocations: number[] = [];
    const allocateString = (value: string) => {
      const size = engine.lengthBytesUTF8(value) + 1;
      const pointer = engine._malloc(size);
      engine.stringToUTF8(value, pointer, size);
      allocations.push(pointer);
      return pointer;
    };

    const lostDate = Math.floor(new Date(lost.date_lost).getTime() / 1000);
    const foundDate = Math.floor(new Date(found.date_found).getTime() / 1000);
    const explanationPointer = engine._malloc(256);
    allocations.push(explanationPointer);

    try {
      const pointers = textValues.map(allocateString);
      const matchItems = engine.cwrap(
        'match_items_simple',
        'number',
        ['number', 'number', 'number', 'number', 'number', 'number', 'number', 'number', 'number', 'number', 'number', 'number'],
      );
      const score = matchItems(
        pointers[0], pointers[1], pointers[2], pointers[3], BigInt(lostDate),
        pointers[4], pointers[5], pointers[6], pointers[7], BigInt(foundDate),
        explanationPointer, 256,
      );
      return {
        score,
        explanation: engine.UTF8ToString(explanationPointer),
      };
    } finally {
      allocations.forEach((pointer) => engine._free(pointer));
    }
  };

  return { match, wasmModule: engine };
}
