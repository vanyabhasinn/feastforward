import { useEffect, useRef, useCallback } from "react";

type WsHandler = (data: unknown) => void;

export function useWebSocket(onMessage?: (event: string, data: unknown) => void) {
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss" : "ws";
    const ws = new WebSocket(`${protocol}://${window.location.host}/ws`);
    wsRef.current = ws;

    ws.onmessage = (msg) => {
      try {
        const { event, data } = JSON.parse(msg.data);
        onMessage?.(event, data);
      } catch (e) {
        // ignore malformed messages
      }
    };

    ws.onerror = (e) => console.warn("WebSocket error:", e);

    return () => {
      ws.close();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const send = useCallback((event: string, data: unknown) => {
    wsRef.current?.send(JSON.stringify({ event, data }));
  }, []);

  return { send };
}
