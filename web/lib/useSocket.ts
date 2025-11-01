import { io, Socket } from "socket.io-client";
import { useEffect, useRef } from "react";

export function useSocket(url: string) {
  const ref = useRef<Socket | null>(null);
  useEffect(() => {
    if (!ref.current) {
      ref.current = io(url, { transports: ["websocket"] });
    }
    return () => {
    };
  }, [url]);
  return ref.current;
}
