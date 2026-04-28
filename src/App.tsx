/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Terminal as TerminalIcon, ShieldCheck, AlertTriangle, Monitor, Cpu, Activity, Database, Network } from 'lucide-react';
import { LEVELS, LevelStatus } from './types';

export default function App() {
  const [currentLevelIndex, setCurrentLevelIndex] = useState(0);
  const [sla, setSla] = useState(100);
  const [gameState, setGameState] = useState<'START' | 'PLAYING' | 'SUCCESS' | 'FAILURE'>('START');
  const [logs, setLogs] = useState<string[]>(["SISTEMA EN ESPERA...", "ESPERANT ORDRE DE ROOT RECOVERY..."]);
  const [currentCode, setCurrentCode] = useState("");
  const [showEditor, setShowEditor] = useState(false);

  const level = LEVELS[currentLevelIndex];

  const addLog = useCallback((msg: string) => {
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`].slice(-10));
  }, []);

  useEffect(() => {
    if (gameState === 'PLAYING') {
      setCurrentCode(LEVELS[currentLevelIndex].initialCode);
      addLog(`Misión Iniciada: ${LEVELS[currentLevelIndex].title}`);
      addLog(`Objetivo: ${LEVELS[currentLevelIndex].task}`);
    }
  }, [currentLevelIndex, gameState, addLog]);

  const handleSlaPenalty = useCallback(() => {
    setSla(prev => {
      const next = prev - 10;
      if (next <= 0) {
        setGameState('FAILURE');
        return 0;
      }
      return next;
    });
  }, []);

  const handleSubmitValue = (code: string) => {
    let isCorrect = false;
    const cleanCode = code.trim();

    switch (level.id) {
      case 1: // Netplan: check for the specific IP and indentation of version
        isCorrect = cleanCode.includes("192.168.100.10/24") && 
                    cleanCode.includes("\n  version: 2");
        break;
      case 2: // LDAP: check for the name xavier
        isCorrect = cleanCode.toLowerCase().includes("cn: xavier") && 
                    cleanCode.toLowerCase().includes("sn: tartera");
        break;
      case 3: // SSSD: check for the commenting out of the insecure line
        isCorrect = cleanCode.includes("# ldap_auth_disable_tls_never_use_in_production = true") ||
                    !cleanCode.includes("ldap_auth_disable_tls_never_use_in_production = true");
        break;
      case 4: // Autofs: check for the correct mount point
        isCorrect = cleanCode.includes("/home/usuari") && 
                    cleanCode.includes("-fstype=nfs");
        break;
      default:
        isCorrect = cleanCode === level.solution.trim();
    }

    if (isCorrect) {
      addLog("VERIFICACIÓ CORRECTA. SISTEMA RECUPERANT-SE...");
      const nextSla = Math.min(100, sla + 5); // Reward for correct answer
      setSla(nextSla);
      
      if (currentLevelIndex < LEVELS.length - 1) {
        setTimeout(() => {
          setCurrentLevelIndex(prev => prev + 1);
        }, 1500);
      } else {
        setTimeout(() => {
          setGameState('SUCCESS');
        }, 1000);
      }
    } else {
      addLog("ERROR DE CONFIGURACIÓ. SLA BAIXANT.");
      handleSlaPenalty();
    }
  };

  if (gameState === 'START') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cyber-bg relative overflow-hidden p-6 border-4 border-cyber-border">
        <div className="absolute inset-0 pointer-events-none opacity-10 crt-overlay"></div>
        <div className="scanline"></div>
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center z-30 p-12 border border-cyber-border bg-cyber-panel shadow-2xl relative"
        >
          <div className="absolute top-2 left-2 flex gap-1">
             <div className="w-2 h-2 rounded-full bg-cyber-red"></div>
             <div className="w-2 h-2 rounded-full bg-[#f1c40f]"></div>
             <div className="w-2 h-2 rounded-full bg-cyber-green"></div>
          </div>
          <h1 className="text-6xl font-extrabold mb-4 glitch-text text-cyber-green-neon tracking-tighter">ROOT RECOVERY</h1>
          <div className="h-px bg-cyber-border mb-8"></div>
          <p className="text-sm mb-12 text-cyber-text-muted max-w-md mx-auto leading-relaxed border-l-2 border-cyber-green pl-4 text-left italic">
            "A critical system failure has been detected in the core infrastructure. System level agreement is dropping. Restore connectivity before total collapse."
          </p>
          <button 
            onClick={() => setGameState('PLAYING')}
            className="w-full py-4 bg-cyber-green hover:bg-cyber-green-neon text-cyber-bg font-black text-xl transition-all hover:scale-[1.02] active:scale-95 shadow-[0_0_15px_rgba(35,134,54,0.4)] uppercase tracking-[0.2em]"
          >
            Sudo Access Granted
          </button>
        </motion.div>
      </div>
    );
  }

  if (gameState === 'FAILURE') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cyber-red/20 relative">
        <div className="absolute inset-0 crt-overlay"></div>
        <div className="text-center z-30">
          <h1 className="text-7xl font-bold text-cyber-red-neon mb-4">SISTEMA COL·LAPSAT</h1>
          <p className="text-2xl mb-8">L'SLA ha caigut al 0%. La infraestructura ha fallat.</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-8 py-4 bg-cyber-red hover:bg-cyber-red-neon text-white font-bold"
          >
            REINTENTAR RECOVERY
          </button>
        </div>
      </div>
    );
  }

  if (gameState === 'SUCCESS') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cyber-green/20 relative">
        <div className="absolute inset-0 crt-overlay"></div>
        <div className="text-center z-30">
          <ShieldCheck className="w-24 h-24 text-cyber-green-neon mx-auto mb-6" />
          <h1 className="text-7xl font-bold text-cyber-green-neon mb-4">ROOT RESTORED</h1>
          <p className="text-2xl mb-8 text-white">Has salvat la infraestructura amb un SLA del {sla}%.</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-8 py-4 bg-cyber-green hover:bg-cyber-green-neon text-white font-bold"
          >
            NOVA MISSIÓ
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-cyber-bg text-cyber-text relative font-mono text-sm overflow-hidden border-4 border-cyber-border">
      <div className="absolute inset-0 crt-overlay pointer-events-none"></div>
      {/* Header */}
      <header className="h-10 border-b border-cyber-border bg-cyber-panel flex items-center justify-between px-6 z-40">
        <div className="flex items-center gap-4">
          <div className="w-2 h-2 rounded-full bg-cyber-green shadow-[0_0_8px_#238636]"></div>
          <h1 className="text-[11px] tracking-widest font-black text-cyber-green uppercase">ROOT RECOVERY // SYSTEM ACTIVE</h1>
        </div>
        <div className="flex gap-6 text-[10px] text-cyber-text-muted">
          <span>HOST: <span className="text-cyber-text">SRV-UBUNTU-24</span></span> 
          <div className="hidden md:flex gap-4">
            <span>USER: <span className="text-cyber-text">XAVIER@ROOT</span></span> 
            <span>UPTIME: <span className="text-cyber-text">04:12:44</span></span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden p-4 gap-4 z-30">
        {/* Left: Terminal & Editor */}
        <section className="w-2/3 flex flex-col gap-4">
          <div className="flex-1 flex flex-col border border-cyber-border bg-cyber-terminal relative overflow-hidden shrink-0 min-h-0 shadow-inner">
            <div className="h-7 bg-cyber-panel/50 border-b border-cyber-border flex items-center justify-between px-3 text-[10px] opacity-70">
              <span className="font-bold text-cyber-green uppercase tracking-tighter">TERMINAL v2.4 // system-logs.err</span>
              <span className="text-cyber-text-muted italic">root@recovery:~$</span>
            </div>
            
            <div className="flex-1 p-4 overflow-y-auto font-mono text-cyber-green-neon/80 space-y-1.5 scroller text-[12px]">
              {logs.map((log, i) => (
                <div key={i} className="flex gap-2">
                  <span className="text-cyber-green/40 flex-shrink-0">[{new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit', second:'2-digit'})}]</span>
                  <span className={log.includes("ERROR") ? "text-cyber-red-neon font-bold" : ""}>
                    {log.includes("ERROR") ? "[ERR] " : log.includes("VERIFICACIÓ") ? "[OK] " : "> " }
                    {log.split('] ')[1] || log}
                  </span>
                </div>
              ))}
              <div className="flex gap-2 items-center pt-2">
                <span className="text-cyber-green-neon font-bold">root@recovery:~$</span>
                <span className="w-1.5 h-4 bg-cyber-green-neon inline-block animate-[blink_1s_infinite]"></span>
              </div>
            </div>
          </div>

          <div className="h-2/5 flex flex-col border border-cyber-border bg-cyber-terminal relative rounded overflow-hidden">
             <div className="h-7 bg-cyber-panel border-b border-cyber-border flex items-center justify-between px-3 text-[10px]">
                <div className="flex items-center gap-4">
                  <span className="text-cyber-text-muted uppercase">nano editor 2.9</span>
                  <div className="w-px h-3 bg-cyber-border"></div>
                  <span className="text-cyber-text-muted">/etc/{level.id === 1 ? 'netplan/01-netcfg.yaml' : level.id === 2 ? 'ldap/user.ldif' : level.id === 3 ? 'sssd/sssd.conf' : 'auto.master'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-cyber-green uppercase font-bold tracking-tighter">Status: Modified</span>
                </div>
             </div>
             
             <div className="flex-1 p-4 relative overflow-hidden bg-cyber-terminal/50 text-[13px]">
                <textarea 
                  className="w-full h-full bg-transparent border-none outline-none text-cyber-text font-mono resize-none leading-relaxed placeholder:text-cyber-text/20"
                  value={currentCode}
                  onChange={(e) => setCurrentCode(e.target.value)}
                  spellCheck={false}
                />
             </div>

             <div className="h-8 bg-cyber-panel border-t border-cyber-border grid grid-cols-4 gap-px text-[9px] font-bold uppercase overflow-hidden">
                <div className="border-r border-cyber-border flex items-center justify-center text-cyber-text-muted hover:bg-cyber-panel/80 cursor-default">
                  <span>^G Help</span>
                </div>
                <div className="border-r border-cyber-border flex items-center justify-center text-cyber-text-muted hover:bg-cyber-panel/80 cursor-default">
                  <span>^R Read</span>
                </div>
                <div className="border-r border-cyber-border flex items-center justify-center text-cyber-text-muted hover:bg-cyber-panel/80 cursor-default">
                  <span>^O Write</span>
                </div>
                <div className="flex items-center justify-center text-cyber-text-muted hover:bg-cyber-panel/80 cursor-default">
                  <span>^K Cut</span>
                </div>
             </div>
          </div>
        </section>

        {/* Right: Status Panel */}
        <aside className="w-1/3 flex flex-col gap-4 overflow-y-auto scroller">
          {/* SLA Card */}
          <div className="border border-cyber-border bg-cyber-panel p-6 flex flex-col items-center justify-center relative shrink-0">
            <h3 className="text-[10px] font-black text-cyber-text-muted uppercase mb-6 tracking-widest text-center">Service Level Agreement</h3>
            
            <div className="relative w-44 h-44">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="88"
                  cy="88"
                  r="80"
                  stroke="#30363d"
                  strokeWidth="8"
                  fill="transparent"
                />
                <motion.circle
                  cx="88"
                  cy="88"
                  r="80"
                  stroke={sla > 50 ? "#238636" : sla > 20 ? "#e3b341" : "#da3633"}
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={502}
                  animate={{ strokeDashoffset: 502 - (502 * sla) / 100 }}
                  className="drop-shadow-[0_0_5px_currentColor]"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-black">{sla}%</span>
                <span className={`text-[10px] font-bold uppercase tracking-widest animate-pulse ${sla > 80 ? 'text-cyber-green' : 'text-cyber-red-neon'}`}>
                  {sla > 90 ? 'Optimal' : sla > 70 ? 'Stable' : sla > 50 ? 'Degraded' : 'CRITICAL'}
                </span>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4 w-full">
               <div className="bg-cyber-bg p-2 border border-cyber-border text-center">
                  <div className="text-[9px] text-cyber-text-muted uppercase mb-1">Packet Loss</div>
                  <div className={`text-xs font-bold ${sla > 80 ? 'text-cyber-green' : 'text-cyber-red-neon'}`}>{(100 - sla) / 20}%</div>
               </div>
               <div className="bg-cyber-bg p-2 border border-cyber-border text-center">
                  <div className="text-[9px] text-cyber-text-muted uppercase mb-1">Latency</div>
                  <div className="text-xs font-bold text-cyber-green">{120 - sla}ms</div>
               </div>
            </div>
          </div>

          {/* Action Button */}
          <div className="flex flex-col gap-2">
            <button 
              onClick={() => handleSubmitValue(currentCode)}
              className="w-full bg-cyber-green text-cyber-bg p-4 rounded flex flex-col items-center gap-1 font-black uppercase cursor-pointer hover:bg-cyber-green-neon transition-all hover:scale-[1.02] shadow-[0_0_10px_rgba(35,134,54,0.3)]"
            >
              <span className="text-lg">APPLY CHANGES</span>
              <span className="text-[9px] tracking-widest">Sudo {level.id === 1 ? 'Netplan' : level.id === 2 ? 'Ldapadd' : level.id === 3 ? 'Systemctl' : 'Mount'} Apply</span>
            </button>
            
            <button 
              onClick={() => addLog(`REVEAL: La solució esperada conté: "${level.solution}"`)}
              className="w-full border border-cyber-accent/30 text-cyber-accent/50 py-2 text-[9px] uppercase font-bold hover:bg-cyber-accent/10 transition-colors"
            >
              DEBUG: VEURE SOLUCIÓ
            </button>
          </div>

          {/* Mission Info */}
          <div className="flex-1 border border-cyber-border bg-cyber-panel p-5 flex flex-col gap-4">
             <div className="space-y-4">
                <div>
                  <div className="text-[10px] text-cyber-text-muted uppercase mb-2 tracking-tighter">Level Progress</div>
                  <div className="w-full bg-cyber-bg h-1.5 rounded-full overflow-hidden border border-cyber-border">
                    <motion.div 
                      animate={{ width: `${((currentLevelIndex + 1) / LEVELS.length) * 100}%` }}
                      className="bg-cyber-green h-full"
                    />
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-[10px] font-bold uppercase text-cyber-accent">0{currentLevelIndex + 1} {level.title.split(': ')[0]}</span>
                    <span className="text-[9px] text-cyber-text-muted/60 underline uppercase cursor-pointer hover:text-cyber-text transition-colors">Skip Tutorial</span>
                  </div>
                </div>

                <div className="h-px bg-cyber-border"></div>

                <div>
                   <h3 className="text-[11px] font-black text-cyber-text uppercase mb-2 tracking-widest flex items-center gap-2">
                     <Activity className="w-3 h-3 text-cyber-accent" />
                     Objective
                   </h3>
                   <p className="text-[11px] text-cyber-text-muted leading-relaxed">
                     {level.description}
                   </p>
                </div>

                <div className="p-3 bg-cyber-bg/50 border border-cyber-border rounded text-[10px]">
                   <span className="text-cyber-red-neon font-bold uppercase block mb-1">ERROR DETECTED:</span>
                   <span className="text-cyber-text/80">{level.task}</span>
                </div>
             </div>

             <div className="mt-auto pt-4 space-y-3">
                <h4 className="text-[10px] font-black text-cyber-text-muted uppercase mb-2 tracking-tighter border-b border-cyber-border pb-1">Hint Database</h4>
                <ul className="text-[10px] space-y-2">
                   {level.hints.map((hint, i) => (
                     <li key={i} className="flex gap-2 text-cyber-text-muted/80 italic">
                        <span className="text-cyber-green/50">◈</span>
                        <span>{hint}</span>
                     </li>
                   ))}
                </ul>
             </div>
          </div>

          {/* System Telemetry */}
          <div className="border border-cyber-border bg-cyber-panel p-4 shrink-0">
             <div className="flex justify-between items-center text-[9px] uppercase font-bold text-cyber-text-muted mb-2">
                <span>Core Hardware Telemetry</span>
                <span className="text-cyber-green">Secure</span>
             </div>
             <div className="space-y-2">
                <div>
                   <div className="flex justify-between items-center mb-1 text-[8px] text-cyber-text-muted">
                      <span>CPU_CORE_01</span>
                      <span>{(100 - sla) * 0.8}%</span>
                   </div>
                   <div className="h-1 bg-cyber-bg rounded-full overflow-hidden">
                      <motion.div animate={{ width: `${(100 - sla) * 0.8}%` }} className="bg-cyber-red h-full" />
                   </div>
                </div>
                <div>
                   <div className="flex justify-between items-center mb-1 text-[8px] text-cyber-text-muted">
                      <span>MEMORY_USAGE</span>
                      <span>{2.4 + (100-sla)/100} GB</span>
                   </div>
                   <div className="h-1 bg-cyber-bg rounded-full overflow-hidden">
                      <motion.div animate={{ width: `45%` }} className="bg-cyber-accent h-full" />
                   </div>
                </div>
             </div>
          </div>
        </aside>
      </main>

      <footer className="h-8 border-t border-cyber-border bg-cyber-panel flex items-center justify-between px-4 z-40 text-[9px] text-cyber-text-muted">
         <div>ROOT_RECOVERY_v1.0.4 // UBUNTU_24_ENGINE</div>
         <div className="flex gap-6 uppercase tracking-widest font-bold">
            <span className="flex items-center gap-1.5 font-bold"><div className="w-1.5 h-1.5 rounded-full bg-cyber-green"></div> NETWORK: STABLE</span>
            <span className="flex items-center gap-1.5 font-bold"><div className="w-1.5 h-1.5 rounded-full bg-cyber-accent"></div> ENCRYPTION: AES-256</span>
         </div>
         <div className="hidden sm:flex gap-4">
            <span>TEMP: 42°C</span>
            <span>MEM: 2.4GB</span>
         </div>
      </footer>
    </div>
  );
}
