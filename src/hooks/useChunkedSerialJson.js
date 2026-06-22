// src/hooks/useChunkedSerialJson.js
import { useEffect, useRef } from 'react';
import { useSerialJoinCallback } from './useJoin';

/**
 * Subscribes to a serial join that delivers a JSON **array** in chunks
 * (the same way the processor streams the device-status list) and invokes
 * `onParsed(array)` once a complete `[...]` payload has arrived.
 *
 * Mirrors the timer-debounce parser used in SettingsPage for device status:
 * trims + de-dupes each chunk, appends to a buffer, then 150 ms after the last
 * chunk attempts a parse. Robust against split / repeated chunks.
 *
 * @param {number} joinNumber           Serial join to listen on
 * @param {object} options
 * @param {(arr:any[]) => void} options.onParsed   Called with the parsed array
 * @param {(msg:string, type?:string) => void} [options.onLog]  Optional debug logger
 * @param {boolean} [options.enabled=true]          Subscribe only when true
 * @param {number}  [options.debounceMs=150]        Debounce window
 */
export function useChunkedSerialJson(
  joinNumber,
  { onParsed, onLog, enabled = true, debounceMs = 150 } = {}
) {
  const onParsedRef = useRef(onParsed);
  const onLogRef = useRef(onLog);
  onParsedRef.current = onParsed;
  onLogRef.current = onLog;

  const bufferRef = useRef('');
  const lastChunkRef = useRef('');
  const timerRef = useRef(null);

  const log = (msg, type = 'info') => onLogRef.current?.(msg, type);

  useSerialJoinCallback(enabled ? joinNumber : 0, (chunk) => {
    if (!chunk) return;
    const trimmed = chunk.trim();
    if (!trimmed || trimmed === lastChunkRef.current) return;
    lastChunkRef.current = trimmed;

    log(`📥 Chunk: "${trimmed.substring(0, 50)}${trimmed.length > 50 ? '...' : ''}"`);
    bufferRef.current += trimmed;

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      const sanitized = bufferRef.current
        .replace(/[\r\n\t]+/g, ' ')
        .replace(/\s{2,}/g, ' ')
        .trim();
      const jsonToParse = sanitized.startsWith('[') ? sanitized : '[' + sanitized;
      try {
        if (!sanitized.trimEnd().endsWith('}]') && !sanitized.trimEnd().endsWith(']')) {
          throw new Error('incomplete');
        }
        const parsed = JSON.parse(jsonToParse);
        if (!Array.isArray(parsed)) throw new Error('not an array');
        bufferRef.current = '';
        lastChunkRef.current = '';
        log(`✅ Parsed ${parsed.length} item(s) successfully`, 'success');
        onParsedRef.current?.(parsed);
      } catch {
        log(`⏳ Incomplete — waiting… (${bufferRef.current.length} chars)`, 'warning');
      }
    }, debounceMs);
  });

  // Reset buffer + cleanup timer when the join changes or on unmount.
  useEffect(() => {
    bufferRef.current = '';
    lastChunkRef.current = '';
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [joinNumber, enabled]);
}
