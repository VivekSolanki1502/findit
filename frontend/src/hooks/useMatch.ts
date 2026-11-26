import { useState, useEffect } from 'react';
import { useSupabase } from './useSupabase';
import type { LostItem, FoundItem, MatchResult } from '../types';

/**
 * Hook to call the matching edge function.
 * It tries to use the WebAssembly module if available; otherwise it falls back
 * to the Supabase edge function.
 */
export function useMatch() {
  const { supabase, user } = useSupabase();
  const [wasmModule, setWasmModule] = useState<WebAssembly.Instance | null>(null);

  // Load the WASM binary once on mount (if the file exists in public folder)
  useEffect(() => {
    const loadWasm = async () => {
      try {
        const resp = await fetch('/findit_engine.wasm');
        if (!resp.ok) return; // fallback to edge function
        const buffer = await resp.arrayBuffer();
        const { instance } = await WebAssembly.instantiate(buffer, {});
        setWasmModule(instance);
      } catch {
        // ignore – edge function will be used
      }
    };
    loadWasm();
  }, []);

  const match = async (lost: LostItem, found: FoundItem): Promise<MatchResult | null> => {
    // If we have the WASM module, we could call the exported function directly.
    // For this skeleton we just use the edge function.
    const { data, error } = await supabase.functions.invoke('match', {
      body: JSON.stringify({ lost, found }),
    });
    if (error) {
      console.error('Match edge function error', error);
      return null;
    }
    return data as MatchResult;
  };

  return { match, wasmModule };
}
