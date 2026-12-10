import { useState, useCallback } from 'react';
import { SessionProvider, useSession } from './session';
import { SudoLogin } from './components/SudoLogin';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { ToolList } from './components/ToolList';
import { ResultsPanel } from './components/ResultsPanel';
import { buildCommand, createResult } from './commandExecutor';
import { getTool } from './kaliTools';
import type { NetworkMode, ToolCategory, KaliTool, ExecutionResult } from './types';

/**
 * Verknüpft Sitzungsdaten, Navigation, Werkzeugauswahl und Ergebnisanzeige.
 * Diese Komponente enthält den zentralen Ablauf zum Ausführen eines Werkzeugs.
 */
function Dashboard() {
  // Hinweis: Falls dein Sudo-Passwort in useSession() gespeichert wird (z. B. als sudoPassword oder password),
  // kannst du es hier mit auslesen und unten im fetch-Body mitschicken.
  const {
    authenticated,
    networkMode,
    savePath,
    password,
    monitorInterface,
    setMonitorInterface,
    setNetworkMode,
  } = useSession();
  const sudoPassword = password;

  // Aktuell ausgewählte Kategorie; "all" hebt die Kategorienfilterung auf.
  const [activeCategory, setActiveCategory] = useState<ToolCategory | 'all'>('all');
  // Chronologische Liste aller abgeschlossenen beziehungsweise fehlgeschlagenen Ausführungen.
  const [results, setResults] = useState<ExecutionResult[]>([]);
  // Sperrt weitere Starts, solange bereits ein Werkzeug ausgeführt wird.
  const [running, setRunning] = useState(false);
  // Merkt sich die laufende Tool-ID, damit die Ergebnisseite den aktiven Zustand anzeigen kann.
  const [runningToolId, setRunningToolId] = useState<string | null>(null);
  // Folgewerkzeug und vorbefüllte Werte werden aus einem Ergebnis übernommen.
  const [prefillTool, setPrefillTool] = useState<KaliTool | null>(null);
  const [prefillParams, setPrefillParams] = useState<Record<string, string | boolean | number> | null>(null);

  // Führt ein ausgewähltes Werkzeug aus, ruft das lokale Backend auf und
  // wandelt dessen Antwort in einen Eintrag für die Ergebnisliste um.
  const handleExecute = useCallback(
    async (tool: KaliTool, params: Record<string, string | boolean | number>) => {
      if (running) return;
      setRunning(true);
      setRunningToolId(tool.id);
      const startTime = Date.now();

      const command = buildCommand(tool, params, savePath);

      try {
        // Echter Aufruf an deine script.js auf Port 3001
        const response = await fetch('http://localhost:3001/api/execute', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            command,
            sudoPassword,
          }),
        });

        const backendData = await response.json();

        const result = createResult(tool, params, command, {
          stdout: backendData.stdout || '',
          stderr: backendData.stderr || '',
          exitCode: typeof backendData.exitCode === 'number' ? backendData.exitCode : 1,
          durationMs: typeof backendData.durationMs === 'number' ? backendData.durationMs : Date.now() - startTime,
        });

        // Aktualisiert den Modus erst, wenn airmon-ng die Aktion erfolgreich bestätigt.
        if (tool.id === 'airmon-ng' && result.success) {
          const action = String(params.action || '').split(' ')[0];
          if (action === 'start') {
            const outputInterface = String(backendData.stdout || '').match(
              /\bon\s+(?:\[[^\]]+\])?([^\s]+)/i,
            )?.[1];
            setNetworkMode('monitor');
            setMonitorInterface(outputInterface || null);
          } else if (action === 'stop') {
            setNetworkMode('normal');
            setMonitorInterface(null);
          }
        }

        setResults((prev) => [result, ...prev]);
      } catch (err: unknown) {
        // Falls node script.js nicht läuft oder nicht erreichbar ist
        const errorMessage = err instanceof Error ? err.message : String(err);
        const errorResult = createResult(tool, params, command, {
          stdout: '',
          stderr: `Backend nicht erreichbar (läuft 'node script.js'?): ${errorMessage}`,
          exitCode: 1,
          durationMs: Date.now() - startTime,
        });

        setResults((prev) => [errorResult, ...prev]);
      } finally {
        // Entfernt den laufenden Zustand erst, nachdem die reale Antwort angekommen ist.
        setRunning(false);
        setRunningToolId(null);
      }
    },
    [running, savePath, setMonitorInterface, setNetworkMode, sudoPassword],
  );

  // Öffnet airmon-ng zur Bestätigung und Konfiguration, führt es aber nicht automatisch aus.
  const handleNetworkModeChange = useCallback(
    (mode: NetworkMode) => {
      if (mode === networkMode) return;

      const airmonTool = getTool('airmon-ng');
      if (!airmonTool) return;

      setPrefillTool(airmonTool);
      setPrefillParams({
        action: mode === 'monitor' ? 'start' : 'stop',
        interface: mode === 'monitor' ? '' : monitorInterface || '',
      });
      setActiveCategory(airmonTool.category);
    },
    [monitorInterface, networkMode],
  );

  const handleFollowUp = useCallback(
    // Speichert ein Folgewerkzeug und dessen vorausgefüllte Parameter.
    (tool: KaliTool, prefill: Record<string, string | boolean | number>) => {
      setPrefillTool(tool);
      setPrefillParams(prefill);
      setActiveCategory(tool.category);
    },
    [],
  );

  const handleClear = useCallback(() => {
    // Entfernt alle bislang angezeigten Ausführungsergebnisse.
    setResults([]);
  }, []);

  if (!authenticated) {
    return <SudoLogin />;
  }

  return (
    <div className="h-screen flex flex-col bg-zinc-950">
      <Header onNetworkModeChange={handleNetworkModeChange} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar activeCategory={activeCategory} setActiveCategory={setActiveCategory} />
        <ToolList
          activeCategory={activeCategory}
          onExecute={handleExecute}
          running={running}
          prefillTool={prefillTool}
          prefillParams={prefillParams}
        />
        <ResultsPanel
          results={results}
          onFollowUp={handleFollowUp}
          onClear={handleClear}
          runningToolId={runningToolId}
        />
      </div>
    </div>
  );
}

function App() {
  // Oberster Provider erlaubt allen Kindkomponenten den gemeinsamen Zugriff
  // auf authentifizierte Sitzungsdaten.
  return (
    <SessionProvider>
      <Dashboard />
    </SessionProvider>
  );
}

export default App;
