import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext.jsx';
import { useToast } from './ToastContext.jsx';
import { isStaffRole } from '../config/brand.js';

const SocketContext = createContext(null);

function playAlertChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.setValueAtTime(660, ctx.currentTime + 0.18);
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.36);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.65);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.65);
  } catch {
    // Browser autoplay policies may block audio before interaction.
  }
}

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const socketRef = useRef(null);
  const [socket, setSocket] = useState(null);
  const [liveSosBanner, setLiveSosBanner] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!user) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
        setSocket(null);
        setConnected(false);
      }
      setLiveSosBanner(null);
      return undefined;
    }

    const s = io('/', {
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });
    socketRef.current = s;
    setSocket(s);

    s.on('connect', () => setConnected(true));
    s.on('disconnect', () => setConnected(false));

    if (isStaffRole(user.role)) {
      s.on('sos:new', (alert) => {
        playAlertChime();
        setLiveSosBanner(alert);
        showToast(
          `URGENT SOS from ${alert.studentId?.name || 'a student'} (${alert.alertId})`,
          'danger',
          10000
        );
      });
      s.on('complaint:new', (payload) => {
        showToast(
          `New ${payload.priority} complaint: ${payload.complaintId} (${payload.category})`,
          'info',
          6000
        );
      });
    } else {
      s.on('complaint:updated', (payload) => {
        showToast(
          `Complaint ${payload.complaintId} updated to ${payload.status}.`,
          'success',
          6000
        );
      });
      s.on('sos:updated', (alert) => {
        showToast(`SOS ${alert.alertId} status: ${alert.status}`, 'info', 7000);
      });
    }

    return () => {
      s.disconnect();
      socketRef.current = null;
      setSocket(null);
      setConnected(false);
    };
  }, [user, showToast]);

  return (
    <SocketContext.Provider
      value={{
        socket,
        connected,
        liveSosBanner,
        dismissSosBanner: () => setLiveSosBanner(null),
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
