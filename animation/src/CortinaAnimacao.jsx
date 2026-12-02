import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Sun,
  Moon,
  Sunrise,
  Sunset,
  Wifi,
  ArrowUp,
  ArrowDown,
  Square,
  Zap,
  Hand,
  Smartphone,
  Cpu,
  Clock,
} from 'lucide-react';

const MARKERS = [
  { hour: 6.2, label: 'Amanhecer (Auto)', short: '06:12 Auto', icon: '☀️' },
  { hour: 12.5, label: 'Meio-dia (Auto)', short: '12:30 Dia', icon: '🌤️' },
  { hour: 15.0, label: 'Tarde (Manual / Filme)', short: '15:00 Filme', icon: '📱' },
  { hour: 18.4, label: 'Anoitecer (Auto)', short: '18:24 Noite', icon: '🌙' },
  { hour: 22.5, label: 'Noite (Manual / Lua)', short: '22:30 Lua', icon: '✨' },
];

const LDR_THRESHOLD = 700;

const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));

const lerp = (a, b, t) => a + (b - a) * clamp(t);

const hexToRgb = (hex) => {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const lerpColor = (hexA, hexB, t) => {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const r = Math.round(lerp(r1, r2, t));
  const g = Math.round(lerp(g1, g2, t));
  const b = Math.round(lerp(b1, b2, t));
  return `rgb(${r}, ${g}, ${b})`;
};

const formatClock = (hoursFloat) => {
  const h = Math.floor(hoursFloat) % 24;
  const m = Math.floor((hoursFloat - Math.floor(hoursFloat)) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};


function getSkyAndLight(hour) {
  const h = ((hour % 24) + 24) % 24;

  
  let sunFactor = 0;
  if (h >= 5.5 && h <= 19.0) {
    const norm = (h - 5.5) / (19.0 - 5.5); 
    sunFactor = Math.sin(norm * Math.PI);
  }

  
  const ldrRaw = 135 + Math.pow(sunFactor, 0.55) * 845;
  const ldrValue = Math.round(clamp(ldrRaw, 90, 1010));

  
  let skyTop = '#090d1e';
  let skyBottom = '#162040';
  let period = 'Noite';

  if (h >= 5.0 && h < 6.5) {
    const t = (h - 5.0) / 1.5;
    skyTop = lerpColor('#090d1e', '#4c1d95', t);
    skyBottom = lerpColor('#162040', '#fb923c', t);
    period = 'Amanhecer';
  } else if (h >= 6.5 && h < 8.5) {
    const t = (h - 6.5) / 2.0;
    skyTop = lerpColor('#4c1d95', '#0284c7', t);
    skyBottom = lerpColor('#fb923c', '#bae6fd', t);
    period = 'Manhã';
  } else if (h >= 8.5 && h < 16.0) {
    skyTop = '#0284c7';
    skyBottom = '#bae6fd';
    period = h < 12 ? 'Manhã' : 'Tarde';
  } else if (h >= 16.0 && h < 18.0) {
    const t = (h - 16.0) / 2.0;
    skyTop = lerpColor('#0284c7', '#4338ca', t);
    skyBottom = lerpColor('#bae6fd', '#f97316', t);
    period = 'Entardecer';
  } else if (h >= 18.0 && h < 19.5) {
    const t = (h - 18.0) / 1.5;
    skyTop = lerpColor('#4338ca', '#090d1e', t);
    skyBottom = lerpColor('#f97316', '#162040', t);
    period = 'Anoitecer';
  }

  return { skyTop, skyBottom, sunFactor, ldrValue, period };
}




function Character({
  x,
  y,
  shirtColor,
  pantsColor,
  hairColor,
  skinColor = '#f1c27d',
  isWalking = false,
  walkPhase = 0,
  isSitting = false,
  facing = 1, 
  prop = null, 
  name = '',
}) {
  const legSwing = isWalking ? Math.sin(walkPhase) * 18 : 0;
  const armSwing = isWalking ? Math.sin(walkPhase + Math.PI) * 16 : 0;
  const bob = isWalking ? Math.abs(Math.sin(walkPhase)) * -4 : 0;

  return (
    <g transform={`translate(${x}, ${y + bob}) scale(${facing}, 1)`}>
      {}
      {!isSitting && <ellipse cx="0" cy="72" rx="18" ry="5" fill="#000" opacity="0.25" />}

      {}
      {isSitting ? (
        <g stroke={pantsColor} strokeWidth="9" strokeLinecap="round">
          <path d="M -5 30 L 14 34 L 16 62" fill="none" />
          <path d="M 5 30 L 22 34 L 24 62" fill="none" />
        </g>
      ) : (
        <g stroke={pantsColor} strokeWidth="9" strokeLinecap="round">
          <line x1="-4" y1="30" x2={-4 + legSwing} y2="68" />
          <line x1="4" y1="30" x2={4 - legSwing} y2="68" />
        </g>
      )}

      {}
      <line
        x1="0"
        y1="2"
        x2={-6 - armSwing}
        y2="24"
        stroke={shirtColor}
        strokeWidth="7.5"
        strokeLinecap="round"
        opacity="0.85"
      />

      {}
      <rect x="-11" y="-4" width="22" height="36" rx="9" fill={shirtColor} />

      {}
      <circle cx="0" cy="-18" r="13" fill={skinColor} />
      {}
      <path d="M -13 -20 C -13 -34, 13 -34, 13 -20 C 10 -26, -8 -26, -13 -20 Z" fill={hairColor} />
      {}
      <circle cx="5" cy="-19" r="1.7" fill="#1e293b" />

      {}
      {prop === 'phone' ? (
        <g>
          <path d="M 2 2 L 16 12 L 22 2" fill="none" stroke={shirtColor} strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
          {}
          <rect x="20" y="-10" width="8" height="14" rx="2" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
          <rect x="21.5" y="-8" width="5" height="10" fill="#7dd3fc" />
        </g>
      ) : prop === 'coffee' ? (
        <g>
          <path d="M 2 2 L 16 14 L 22 10" fill="none" stroke={shirtColor} strokeWidth="7.5" strokeLinecap="round" />
          <rect x="20" y="3" width="9" height="10" rx="2" fill="#f8fafc" stroke="#cbd5e1" />
          <path d="M 23 1 Q 25 -4 23 -7" stroke="#e2e8f0" strokeWidth="1.5" fill="none" opacity="0.7" />
        </g>
      ) : prop === 'book' ? (
        <g>
          <path d="M 2 2 L 16 16" fill="none" stroke={shirtColor} strokeWidth="7.5" strokeLinecap="round" />
          <path d="M 14 14 L 28 10 L 32 22 L 18 24 Z" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
        </g>
      ) : (
        <line
          x1="2"
          y1="2"
          x2={6 + armSwing}
          y2="24"
          stroke={shirtColor}
          strokeWidth="7.5"
          strokeLinecap="round"
        />
      )}

      {}
      {name && (
        <text
          x="0"
          y="-38"
          textAnchor="middle"
          fill="#e2e8f0"
          fontSize="10"
          fontWeight="700"
          transform={`scale(${facing}, 1)`}
          opacity="0.75"
        >
          {name}
        </text>
      )}
    </g>
  );
}




export default function App() {
  
  const [timeHours, setTimeHours] = useState(5.5);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1); 

  
  const [mode, setMode] = useState('AUTO'); 
  const [curtainPos, setCurtainPos] = useState(0); 
  const [targetPos, setTargetPos] = useState(0);
  const [motorState, setMotorState] = useState('CLOSED'); 
  const [wifiPulseTime, setWifiPulseTime] = useState(0); 

  const lastFrameRef = useRef(null);
  const prevHourRef = useRef(5.5);

  const sky = useMemo(() => getSkyAndLight(timeHours), [timeHours]);

  const triggerWifi = () => {
    setWifiPulseTime(Date.now());
  };

  
  useEffect(() => {
    let rafId;
    const tick = (now) => {
      if (lastFrameRef.current !== null) {
        const dt = Math.min(0.05, (now - lastFrameRef.current) / 1000);

        if (isPlaying) {
          
          setTimeHours((prev) => (prev + dt * 0.35 * speed) % 24);
        }

        
        setCurtainPos((prev) => {
          if (targetPos === null) return prev;
          const diff = targetPos - prev;
          const step = dt * 42 * Math.max(1, speed * 0.45);
          if (Math.abs(diff) <= step) {
            return targetPos;
          }
          return prev + Math.sign(diff) * step;
        });
      }
      lastFrameRef.current = now;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, speed, targetPos]);

  
  useEffect(() => {
    if (targetPos === null) {
      setMotorState('STOPPED');
    } else if (Math.abs(curtainPos - targetPos) < 0.5) {
      if (curtainPos >= 99) setMotorState('OPENED');
      else if (curtainPos <= 1) setMotorState('CLOSED');
      else setMotorState('STOPPED');
    } else if (targetPos > curtainPos) {
      setMotorState('OPENING');
    } else {
      setMotorState('CLOSING');
    }
  }, [curtainPos, targetPos]);

  
  useEffect(() => {
    if (mode === 'AUTO') {
      if (sky.ldrValue >= LDR_THRESHOLD) {
        setTargetPos(100);
      } else {
        setTargetPos(0);
      }
    }
  }, [mode, sky.ldrValue]);

  
  useEffect(() => {
    const prev = prevHourRef.current;
    const curr = timeHours;
    prevHourRef.current = curr;

    
    if (Math.abs(curr - prev) > 1.0) return;

    const crossed = (h) => prev < h && curr >= h;

    
    if (crossed(15.0)) {
      setMode('MANUAL');
      setTargetPos(0);
      triggerWifi();
    }
    
    if (crossed(17.5)) {
      setMode('AUTO');
      triggerWifi();
    }
    
    if (crossed(22.5)) {
      setMode('MANUAL');
      setTargetPos(65);
      triggerWifi();
    }
    
    if (crossed(23.25)) {
      setMode('MANUAL');
      setTargetPos(0);
      triggerWifi();
    }
    
    if (crossed(0.15)) {
      setMode('AUTO');
    }
  }, [timeHours]);

  
  const handleManualCommand = (cmd) => {
    triggerWifi();
    if (cmd === 'OPEN') {
      setMode('MANUAL');
      setTargetPos(100);
    } else if (cmd === 'CLOSE') {
      setMode('MANUAL');
      setTargetPos(0);
    } else if (cmd === 'STOP') {
      setMode('MANUAL');
      setTargetPos(null);
    } else if (cmd === 'TOGGLE_MODE') {
      setMode((m) => (m === 'AUTO' ? 'MANUAL' : 'AUTO'));
    }
  };

  
  const jumpToHour = (h) => {
    prevHourRef.current = h;
    setTimeHours(h);
    if (h >= 15.0 && h < 17.5) {
      setMode('MANUAL');
      setTargetPos(0);
    } else if (h >= 22.5 && h < 23.25) {
      setMode('MANUAL');
      setTargetPos(65);
    } else {
      setMode('AUTO');
    }
  };

  
  
  
  const isMovieTime = timeHours >= 15.0 && timeHours < 17.5;
  const isWifiActive = Date.now() - wifiPulseTime < 1400;

  
  const chars = useMemo(() => {
    const h = timeHours;
    const walkPhase = h * 42;

    
    if (h >= 5.5 && h < 9.5) {
      const lx = 260 + Math.sin((h - 5.5) * 1.4) * 150;
      const lFacing = Math.cos((h - 5.5) * 1.4) >= 0 ? 1 : -1;
      return {
        lucas: { x: lx, y: 360, isWalking: true, walkPhase, facing: lFacing, prop: 'coffee' },
        ana: { x: 465, y: 342, isSitting: true, facing: -1, prop: 'book' },
        bubble:
          h >= 6.2 && h < 8.5
            ? { x: lx, y: 295, text: '☀️ LDR > 700: abrindo sozinha!' }
            : null,
      };
    }

    
    if (h >= 9.5 && h < 14.9) {
      const ax = 610 + Math.sin((h - 9.5) * 1.3) * 120;
      const aFacing = Math.cos((h - 9.5) * 1.3) >= 0 ? 1 : -1;
      return {
        lucas: { x: 405, y: 342, isSitting: true, facing: 1, prop: 'book' },
        ana: { x: ax, y: 360, isWalking: true, walkPhase, facing: aFacing, prop: 'coffee' },
        bubble:
          h >= 12.0 && h < 14.3
            ? { x: 420, y: 280, text: '🌤️ Sala iluminada no modo automático' }
            : null,
      };
    }

    
    if (h >= 14.9 && h < 17.6) {
      return {
        lucas: { x: 400, y: 342, isSitting: true, facing: 1, prop: 'phone' },
        ana: { x: 470, y: 342, isSitting: true, facing: 1, prop: null },
        bubble:
          h < 17.3
            ? { x: 400, y: 278, text: '📱 Fechando pelo app para ver filme' }
            : { x: 400, y: 278, text: '📱 Filme acabou! Voltando ao AUTO' },
      };
    }

    
    if (h >= 17.6 && h < 22.4) {
      return {
        lucas: { x: 405, y: 342, isSitting: true, facing: 1, prop: 'book' },
        ana: { x: 470, y: 342, isSitting: true, facing: -1, prop: 'coffee' },
        bubble:
          h >= 18.2 && h < 20.5
            ? { x: 435, y: 278, text: '🌙 Anoiteceu: modo automático fechou' }
            : null,
      };
    }

    
    if (h >= 22.4 && h < 23.6) {
      return {
        lucas: { x: 330, y: 360, isWalking: false, facing: 1, prop: 'phone' },
        ana: { x: 470, y: 342, isSitting: true, facing: -1, prop: null },
        bubble:
          h < 23.2
            ? { x: 330, y: 292, text: '📱 Abrindo pelo app para ver a lua' }
            : { x: 330, y: 292, text: '📱 Fechando pelo app. Boa noite!' },
      };
    }

    
    return {
      lucas: null,
      ana: null,
      bubble: null,
    };
  }, [timeHours]);

  
  const sunAngle = clamp((timeHours - 6.0) / 12.5, 0, 1) * Math.PI;
  const sunX = 270 + (1 - Math.cos(sunAngle)) * 180;
  const sunY = 235 - Math.sin(sunAngle) * 145;

  const moonProgress = timeHours >= 19 ? (timeHours - 19) / 10.5 : (timeHours + 5) / 10.5;
  const moonAngle = clamp(moonProgress, 0, 1) * Math.PI;
  const moonX = 280 + (1 - Math.cos(moonAngle)) * 170;
  const moonY = 225 - Math.sin(moonAngle) * 125;

  const isNight = sky.sunFactor < 0.15;
  const lampOn = isNight || (curtainPos < 25 && !isMovieTime);
  const sunBeamOpacity = sky.sunFactor * (curtainPos / 100) * 0.42;
  const roomDarkness = clamp((1 - sky.sunFactor) * 0.52 + (1 - curtainPos / 100) * sky.sunFactor * 0.25, 0, 0.58);

  
  const closedRatio = 1 - curtainPos / 100;
  const panelW = 28 + closedRatio * 182;

  
  const minuteDeg = (timeHours % 1) * 360;
  const hourDeg = ((timeHours % 12) / 12) * 360;

  const hitOpen = curtainPos >= 99;
  const hitClosed = curtainPos <= 1;

  const PeriodIcon =
    sky.period === 'Amanhecer'
      ? Sunrise
      : sky.period === 'Entardecer' || sky.period === 'Anoitecer'
      ? Sunset
      : isNight
      ? Moon
      : Sun;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-sky-500/30">
      <style>{`
        @keyframes wifiRing {
          0% { transform: scale(0.7); opacity: 0.95; }
          100% { transform: scale(1.7); opacity: 0; }
        }
        .wifi-ring {
          transform-origin: center;
          animation: wifiRing 0.9s ease-out infinite;
        }
      `}</style>

      {}
      <header className="border-b border-slate-800/80 bg-slate-900/80 backdrop-blur px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-white tracking-tight">
              Cortina Automatizada — Time-Lapse 24h na Sala
            </h1>
            <p className="text-xs text-slate-400">
              Arduino Uno · ESP-01 · 28BYJ-48 · Fins de curso D2/D3 · Sensor LDR A1
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-full text-xs font-semibold">
            <PeriodIcon className="w-4 h-4 text-amber-400" />
            <span>{sky.period}</span>
            <span className="text-slate-500">·</span>
            <span className="font-mono text-sky-300 text-sm font-bold">{formatClock(timeHours)}</span>
          </div>
          <div
            className={`px-3 py-1.5 rounded-full text-xs font-bold border flex items-center gap-1.5 ${
              mode === 'AUTO'
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : 'bg-violet-500/15 border-violet-500/40 text-violet-300'
            }`}
          >
            {mode === 'AUTO' ? <Zap className="w-3.5 h-3.5" /> : <Hand className="w-3.5 h-3.5" />}
            MODO {mode}
          </div>
        </div>
      </header>

      {}
      <div className="flex-1 max-w-[1440px] w-full mx-auto p-3 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {}
        <div className="lg:col-span-8 flex flex-col gap-3">
          {}
          <div className="relative w-full aspect-video rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl overflow-hidden">
            <svg viewBox="0 0 900 506" className="w-full h-full block select-none">
              <defs>
                {}
                <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={sky.skyTop} />
                  <stop offset="100%" stopColor={sky.skyBottom} />
                </linearGradient>

                {}
                <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fde047" stopOpacity="0.65" />
                  <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                </radialGradient>

                {}
                <linearGradient id="sunBeam" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fef08a" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#fef08a" stopOpacity="0.02" />
                </linearGradient>

                {}
                <clipPath id="windowClip">
                  <rect x="240" y="75" width="420" height="225" rx="4" />
                </clipPath>
              </defs>

              {}
              <rect x="0" y="0" width="900" height="380" fill="#2c3545" />
              {}
              <rect x="0" y="368" width="900" height="12" fill="#1e2430" />
              {}
              <rect x="0" y="380" width="900" height="126" fill="#4a3728" />
              <line x1="0" y1="415" x2="900" y2="415" stroke="#3b2b1f" strokeWidth="1.5" />
              <line x1="0" y1="455" x2="900" y2="455" stroke="#3b2b1f" strokeWidth="1.5" />

              {}
              <ellipse cx="450" cy="442" rx="235" ry="38" fill="#334155" stroke="#475569" strokeWidth="3" />
              <ellipse cx="450" cy="442" rx="210" ry="28" fill="none" stroke="#64748b" strokeWidth="1.5" strokeDasharray="6 6" />

              {}
              <g clipPath="url(#windowClip)">
                <rect x="240" y="75" width="420" height="225" fill="url(#skyGrad)" />

                {}
                {isNight && (
                  <g fill="#ffffff" opacity={clamp((0.2 - sky.sunFactor) * 5, 0, 0.9)}>
                    {[
                      [275, 105], [320, 125], [370, 95], [420, 130], [490, 98],
                      [540, 120], [600, 102], [630, 145], [300, 165], [575, 160],
                    ].map(([sx, sy], i) => (
                      <circle key={i} cx={sx} cy={sy} r={i % 2 === 0 ? 1.8 : 1.2} />
                    ))}
                  </g>
                )}

                {}
                {sky.sunFactor > 0 && (
                  <g transform={`translate(${sunX}, ${sunY})`}>
                    <circle r="34" fill="#fef08a" opacity="0.25" />
                    <circle r="20" fill="#fde047" />
                  </g>
                )}

                {}
                {isNight && (
                  <g transform={`translate(${moonX}, ${moonY})`}>
                    <circle r="18" fill="#e2e8f0" />
                    <circle cx="7" cy="-4" r="15" fill={sky.skyTop} />
                  </g>
                )}

                {}
                <g opacity={0.3 + sky.sunFactor * 0.55} fill="#ffffff">
                  <g transform={`translate(${240 + ((timeHours * 38) % 520) - 60}, 125)`}>
                    <ellipse cx="0" cy="0" rx="28" ry="11" />
                    <ellipse cx="18" cy="-6" rx="20" ry="10" />
                    <ellipse cx="-16" cy="-4" rx="16" ry="8" />
                  </g>
                  <g transform={`translate(${240 + ((timeHours * 24 + 220) % 520) - 60}, 165)`}>
                    <ellipse cx="0" cy="0" rx="24" ry="9" />
                    <ellipse cx="15" cy="-5" rx="16" ry="8" />
                  </g>
                </g>

                {}
                <path d="M 240 275 Q 330 225 430 265 T 660 250 L 660 300 L 240 300 Z" fill={isNight ? '#0f172a' : '#1e3a5f'} opacity="0.8" />
                <path d="M 240 288 Q 370 255 510 282 T 660 275 L 660 300 L 240 300 Z" fill={isNight ? '#064e3b' : '#15803d'} opacity="0.85" />
              </g>

              {}
              <rect x="240" y="75" width="420" height="225" rx="4" fill="none" stroke="#94a3b8" strokeWidth="6" />
              <line x1="450" y1="75" x2="450" y2="300" stroke="#94a3b8" strokeWidth="4" />
              <line x1="240" y1="190" x2="660" y2="190" stroke="#94a3b8" strokeWidth="3" />

              {}
              <g transform="translate(646, 286)">
                <rect x="-8" y="-8" width="16" height="16" rx="3" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.5" />
                <circle cx="0" cy="0" r="4.5" fill={sky.ldrValue >= LDR_THRESHOLD ? '#fde047' : '#78350f'} />
                <text x="16" y="4" fill="#fbbf24" fontSize="9.5" fontWeight="700">
                  LDR
                </text>
              </g>

              {}
              {sunBeamOpacity > 0.02 && (
                <polygon
                  points={`${240 + panelW},300 ${660 - panelW},300 ${730 - panelW},465 ${170 + panelW},465`}
                  fill="url(#sunBeam)"
                  opacity={sunBeamOpacity}
                />
              )}

              {}
              {}
              <g>
                <rect x="240" y="68" width={panelW} height="242" fill="#4f46e5" stroke="#6366f1" strokeWidth="1.5" />
                {}
                {[0.25, 0.5, 0.75].map((r, i) => (
                  <line
                    key={i}
                    x1={240 + panelW * r}
                    y1="70"
                    x2={240 + panelW * r}
                    y2="308"
                    stroke="#3730a3"
                    strokeWidth="2"
                    opacity="0.65"
                  />
                ))}
              </g>

              {}
              <g>
                <rect x={660 - panelW} y="68" width={panelW} height="242" fill="#4f46e5" stroke="#6366f1" strokeWidth="1.5" />
                {[0.25, 0.5, 0.75].map((r, i) => (
                  <line
                    key={i}
                    x1={660 - panelW + panelW * r}
                    y1="70"
                    x2={660 - panelW + panelW * r}
                    y2="308"
                    stroke="#3730a3"
                    strokeWidth="2"
                    opacity="0.65"
                  />
                ))}
              </g>

              {}
              <rect x="220" y="62" width="460" height="10" rx="5" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.5" />

              {}
              {}
              <g transform="translate(668, 44)">
                <rect x="0" y="0" width="66" height="36" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
                <text x="33" y="14" textAnchor="middle" fill="#7dd3fc" fontSize="8.5" fontWeight="800">
                  ESP-01
                </text>
                {}
                <g transform={`translate(18, 25) rotate(${(curtainPos * 18) % 360})`}>
                  <circle r="6" fill="#d97706" stroke="#fbbf24" strokeWidth="1" />
                  <line x1="-5" y1="0" x2="5" y2="0" stroke="#fff" strokeWidth="1.5" />
                </g>
                {}
                <circle cx="46" cy="25" r="3.5" fill={isWifiActive ? '#38bdf8' : '#1e3a8a'} />

                {}
                {isWifiActive && (
                  <g transform="translate(33, -6)">
                    <circle r="14" fill="none" stroke="#38bdf8" strokeWidth="2" className="wifi-ring" />
                    <circle r="22" fill="none" stroke="#7dd3fc" strokeWidth="1.5" className="wifi-ring" />
                  </g>
                )}
              </g>

              {}
              <g transform="translate(228, 52)">
                <circle r="5" fill={hitOpen ? '#22c55e' : '#1e293b'} stroke="#4ade80" strokeWidth="1.5" />
                <text x="-4" y="-9" textAnchor="middle" fill={hitOpen ? '#4ade80' : '#64748b'} fontSize="8.5" fontWeight="700">
                  D2
                </text>
              </g>
              {}
              <g transform="translate(450, 52)">
                <circle r="5" fill={hitClosed ? '#f59e0b' : '#1e293b'} stroke="#fbbf24" strokeWidth="1.5" />
                <text x="0" y="-9" textAnchor="middle" fill={hitClosed ? '#fbbf24' : '#64748b'} fontSize="8.5" fontWeight="700">
                  D3
                </text>
              </g>

              {}
              <g transform="translate(120, 130)">
                <circle r="34" fill="#f8fafc" stroke="#475569" strokeWidth="4" />
                <circle r="2.5" fill="#0f172a" />
                {}
                <line x1="0" y1="-28" x2="0" y2="-23" stroke="#334155" strokeWidth="2" />
                <line x1="28" y1="0" x2="23" y2="0" stroke="#334155" strokeWidth="2" />
                <line x1="0" y1="28" x2="0" y2="23" stroke="#334155" strokeWidth="2" />
                <line x1="-28" y1="0" x2="-23" y2="0" stroke="#334155" strokeWidth="2" />
                {}
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="-15"
                  stroke="#0f172a"
                  strokeWidth="3"
                  strokeLinecap="round"
                  transform={`rotate(${hourDeg})`}
                />
                {}
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="-23"
                  stroke="#ef4444"
                  strokeWidth="2"
                  strokeLinecap="round"
                  transform={`rotate(${minuteDeg})`}
                />
              </g>

              {}
              {}
              <g transform="translate(115, 215)">
                {lampOn && <circle cx="0" cy="18" r="125" fill="url(#lampGlow)" />}
                <rect x="-2" y="25" width="4" height="150" fill="#64748b" />
                <ellipse cx="0" cy="175" rx="22" ry="6" fill="#475569" />
                <polygon
                  points="-24,30 24,30 16,-4 -16,-4"
                  fill={lampOn ? '#fef08a' : '#64748b'}
                  stroke="#94a3b8"
                  strokeWidth="2"
                />
              </g>

              {}
              <g transform="translate(715, 325)">
                <path d="M 0 0 C -18 -25, -26 -45, -10 -58 C -2 -40, 0 -20, 0 0" fill="#16a34a" />
                <path d="M 0 0 C 18 -28, 28 -42, 14 -56 C 4 -38, 0 -18, 0 0" fill="#22c55e" />
                <path d="M 0 0 C -4 -30, 4 -55, 0 -68 C 8 -48, 6 -20, 0 0" fill="#15803d" />
                <polygon points="-18,0 18,0 13,42 -13,42" fill="#b45309" stroke="#78350f" strokeWidth="2" />
              </g>

              {}
              <g transform="translate(765, 245)">
                {}
                <rect x="0" y="90" width="110" height="45" rx="4" fill="#334155" stroke="#475569" strokeWidth="2" />
                {}
                <rect x="12" y="10" width="86" height="62" rx="4" fill="#0f172a" stroke="#64748b" strokeWidth="3" />
                {isMovieTime ? (
                  <g>
                    <rect x="16" y="14" width="78" height="54" fill="#1d4ed8" />
                    <circle cx="55" cy="40" r="14" fill="#38bdf8" opacity="0.8" />
                    <polygon points="50,33 64,40 50,47" fill="#ffffff" />
                  </g>
                ) : (
                  <rect x="16" y="14" width="78" height="54" fill="#020617" />
                )}
                <rect x="46" y="72" width="18" height="18" fill="#475569" />
              </g>

              {}
              <g transform="translate(345, 318)">
                {}
                <rect x="10" y="0" width="170" height="48" rx="12" fill="#3b4963" stroke="#475569" strokeWidth="2" />
                {}
                <rect x="8" y="38" width="174" height="28" rx="8" fill="#475569" />
                {}
                <rect x="0" y="24" width="20" height="46" rx="8" fill="#334155" />
                <rect x="170" y="24" width="20" height="46" rx="8" fill="#334155" />
                {}
                <rect x="14" y="70" width="8" height="10" fill="#1e293b" />
                <rect x="168" y="70" width="8" height="10" fill="#1e293b" />
              </g>

              {}
              {chars.ana && (
                <Character
                  {...chars.ana}
                  shirtColor="#ec4899"
                  pantsColor="#1e293b"
                  hairColor="#451a03"
                  name="Ana"
                />
              )}
              {chars.lucas && (
                <Character
                  {...chars.lucas}
                  shirtColor="#0ea5e9"
                  pantsColor="#334155"
                  hairColor="#0f172a"
                  name="Lucas"
                />
              )}

              {}
              <g transform="translate(390, 412)">
                <rect x="0" y="0" width="110" height="12" rx="4" fill="#78350f" stroke="#92400e" strokeWidth="1.5" />
                <rect x="10" y="12" width="6" height="22" fill="#451a03" />
                <rect x="94" y="12" width="6" height="22" fill="#451a03" />
              </g>

              {}
              <rect
                x="0"
                y="0"
                width="900"
                height="506"
                fill="#020617"
                opacity={roomDarkness}
                pointerEvents="none"
              />

              {}
              {chars.bubble && (
                <g transform={`translate(${clamp(chars.bubble.x, 160, 740)}, ${chars.bubble.y})`}>
                  <rect
                    x="-132"
                    y="-22"
                    width="264"
                    height="32"
                    rx="16"
                    fill="#0f172a"
                    fillOpacity="0.92"
                    stroke="#38bdf8"
                    strokeWidth="1.5"
                  />
                  <text
                    x="0"
                    y="-2"
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="12"
                    fontWeight="700"
                  >
                    {chars.bubble.text}
                  </text>
                </g>
              )}
            </svg>
          </div>

          {}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col gap-3">
            {}
            <div>
              <div className="flex justify-between text-[11px] font-mono text-slate-400 mb-1.5">
                <span>00:00</span>
                <span>06:00</span>
                <span>12:00</span>
                <span>18:00</span>
                <span>23:59</span>
              </div>
              <div
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const ratio = clamp((e.clientX - rect.left) / rect.width, 0, 1);
                  jumpToHour(ratio * 24);
                }}
                className="relative h-3.5 bg-slate-800 rounded-full cursor-pointer overflow-hidden"
              >
                {}
                <div
                  className="absolute inset-0 opacity-35"
                  style={{
                    background:
                      'linear-gradient(90deg, #1e1b4b 0%, #f97316 25%, #38bdf8 50%, #ea580c 75%, #1e1b4b 100%)',
                  }}
                />
                {}
                <div
                  className="relative h-full bg-sky-400/90 rounded-full"
                  style={{ width: `${(timeHours / 24) * 100}%` }}
                />
              </div>

              {}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 mt-2.5">
                {MARKERS.map((m) => (
                  <button
                    key={m.hour}
                    onClick={() => jumpToHour(m.hour)}
                    className="text-[11px] py-1.5 px-2 rounded-lg bg-slate-950/80 hover:bg-slate-800 border border-slate-800 text-slate-300 font-medium transition cursor-pointer truncate text-left"
                    title={m.label}
                  >
                    {m.icon} {m.short}
                  </button>
                ))}
              </div>
            </div>

            {}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-800/80">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsPlaying((p) => !p)}
                  className="w-10 h-10 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 flex items-center justify-center transition cursor-pointer shadow-lg shadow-sky-500/20"
                  title={isPlaying ? 'Pausar' : 'Reproduzir'}
                >
                  {isPlaying ? (
                    <Pause className="w-5 h-5 fill-current" />
                  ) : (
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  )}
                </button>
                <button
                  onClick={() => {
                    jumpToHour(5.5);
                    setIsPlaying(true);
                  }}
                  className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition cursor-pointer"
                  title="Reiniciar dia (05:30)"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <div className="ml-2 flex items-center gap-1.5 text-xs text-slate-400">
                  <Clock className="w-3.5 h-3.5 text-sky-400" />
                  <span>Time-Lapse</span>
                </div>
              </div>

              {}
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                {[1, 2, 4, 8].map((s) => (
                  <button
                    key={s}
                    onClick={() => setSpeed(s)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                      speed === s
                        ? 'bg-sky-500 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {}
        <aside className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col gap-4 shadow-xl">
          {}
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white">App Cortina Smart</h2>
                <p className="text-[11px] text-slate-400">Controle Wi-Fi · ESP-01</p>
              </div>
            </div>
            <Wifi
              className={`w-5 h-5 transition ${
                isWifiActive ? 'text-sky-400 scale-110' : 'text-emerald-400'
              }`}
            />
          </div>

          {}
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
              <span>Posição da Cortina</span>
              <span className="font-mono font-bold text-white text-sm">
                {Math.round(curtainPos)}%
              </span>
            </div>
            <div className="h-2.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-sky-400 transition-[width] duration-75"
                style={{ width: `${curtainPos}%` }}
              />
            </div>
            <div className="flex items-center justify-between mt-3 text-xs">
              <span className="text-slate-400">Estado do Motor:</span>
              <span className="font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-sky-300">
                {motorState}
              </span>
            </div>
          </div>

          {}
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleManualCommand('OPEN')}
              className="flex flex-col items-center justify-center gap-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition cursor-pointer shadow-md"
            >
              <ArrowUp className="w-4 h-4" />
              ABRIR
            </button>
            <button
              onClick={() => handleManualCommand('STOP')}
              className="flex flex-col items-center justify-center gap-1 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition cursor-pointer shadow-md"
            >
              <Square className="w-3.5 h-3.5" />
              PARAR
            </button>
            <button
              onClick={() => handleManualCommand('CLOSE')}
              className="flex flex-col items-center justify-center gap-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition cursor-pointer shadow-md"
            >
              <ArrowDown className="w-4 h-4" />
              FECHAR
            </button>
          </div>

          {}
          <button
            onClick={() => handleManualCommand('TOGGLE_MODE')}
            className={`w-full py-3 px-4 rounded-xl border text-xs font-bold flex items-center justify-between transition cursor-pointer ${
              mode === 'AUTO'
                ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                : 'bg-violet-500/15 border-violet-500/50 text-violet-300'
            }`}
          >
            <span className="flex items-center gap-2">
              {mode === 'AUTO' ? <Zap className="w-4 h-4" /> : <Hand className="w-4 h-4" />}
              {mode === 'AUTO' ? 'MODO AUTOMÁTICO (LDR)' : 'MODO MANUAL (APP)'}
            </span>
            <span className="text-[10px] uppercase tracking-wider opacity-80">Alternar</span>
          </button>

          {}
          <div className="border-t border-slate-800 pt-3.5 space-y-3">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Telemetria em Tempo Real
            </h3>

            {}
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3">
              <div className="flex justify-between items-center text-xs mb-1.5">
                <span className="text-slate-300 flex items-center gap-1.5">
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  Sensor LDR (A1)
                </span>
                <span className="font-mono font-bold text-amber-300">
                  {sky.ldrValue} / 1023
                </span>
              </div>
              <div className="relative h-3 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-[width] duration-100 ${
                    sky.ldrValue >= LDR_THRESHOLD ? 'bg-amber-400' : 'bg-indigo-500'
                  }`}
                  style={{ width: `${(sky.ldrValue / 1023) * 100}%` }}
                />
                {}
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-white"
                  style={{ left: `${(LDR_THRESHOLD / 1023) * 100}%` }}
                  title="Limiar 700"
                />
              </div>
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>Escuro (&lt;700)</span>
                <span className="text-white font-semibold">Limiar: 700</span>
                <span>Claro (≥700)</span>
              </div>
            </div>

            {}
            <div className="grid grid-cols-2 gap-2">
              <div
                className={`rounded-xl border p-2.5 text-xs ${
                  hitOpen
                    ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                    : 'bg-slate-950/70 border-slate-800 text-slate-400'
                }`}
              >
                <div className="font-mono font-bold">D2 · ABERTA</div>
                <div className="text-[11px] mt-0.5">
                  {hitOpen ? '● LOW (Acionado)' : '○ HIGH (Livre)'}
                </div>
              </div>
              <div
                className={`rounded-xl border p-2.5 text-xs ${
                  hitClosed
                    ? 'bg-amber-950/60 border-amber-500/50 text-amber-300'
                    : 'bg-slate-950/70 border-slate-800 text-slate-400'
                }`}
              >
                <div className="font-mono font-bold">D3 · FECHADA</div>
                <div className="text-[11px] mt-0.5">
                  {hitClosed ? '● LOW (Acionado)' : '○ HIGH (Livre)'}
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}