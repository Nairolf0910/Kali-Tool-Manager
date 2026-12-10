import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type { NetworkMode } from './types';

// Beschreibt sämtliche Daten und Aktionen, die innerhalb einer aktiven UI-Sitzung
// von jedem React-Baustein gemeinsam genutzt werden können.
interface SessionState {
  /** Steuert, ob die Dashboardansicht oder der Loginbildschirm angezeigt wird. */
  authenticated: boolean;
  /** Für die Laufzeit der Sitzung gespeicherte Sudo-Identifikation. */
  password: string;
  /** Aktuell gewählte Netzwerkbetriebsart. */
  networkMode: NetworkMode;
  /** Tatsächliche Monitor-Schnittstelle, die durch airmon-ng gesetzt wird. */
  monitorInterface: string | null;
  /** Lokaler Zielordner für Berichte und Aufzeichnungen. */
  savePath: string;
  /** React-Setter zum Umschalten des Loginstatus. */
  setAuthenticated: (v: boolean) => void;
  /** React-Setter für das Passwort im Arbeitsspeicher. */
  setPassword: (p: string) => void;
  /** React-Setter für normalen oder Monitor-Netzwerkmodus. */
  setNetworkMode: (m: NetworkMode) => void;
  /** React-Setter für die ausgewählte WLAN-Schnittstelle. */
  setMonitorInterface: (iface: string | null) => void;
  /** React-Setter für den Ausgabeordner. */
  setSavePath: (p: string) => void;
  /** Setzt alle Sitzungswerte auf den nicht authentifizierten Ausgangszustand zurück. */
  logout: () => void;
}

const SessionContext = createContext<SessionState | null>(null);

/**
 * Verwaltet alle sitzungsbezogenen Daten und stellt sie per Context allen
 * untergeordneten Komponenten zur Verfügung.
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  // Authentifizierungszustand und eingegebenes Sudo-Passwort.
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  // Aktiver Funkmodus sowie erkannte beziehungsweise gesetzte Monitor-Schnittstelle.
  const [networkMode, setNetworkMode] = useState<NetworkMode>('normal');
  const [monitorInterface, setMonitorInterface] = useState<string | null>(null);
  // Zielverzeichnis, in dem Back-End-Ergebnisse abgelegt werden sollen.
  const [savePath, setSavePath] = useState('/root/kali-ui-exports');

  // Setzt die Sitzung zurück, falls sich der Benutzer abmeldet oder sperrt.
  const logout = useCallback(() => {
    setAuthenticated(false);
    setPassword('');
    setNetworkMode('normal');
    setMonitorInterface(null);
  }, []);

  return (
    <SessionContext.Provider
      value={{
        authenticated,
        password,
        networkMode,
        monitorInterface,
        savePath,
        setAuthenticated,
        setPassword,
        setNetworkMode,
        setMonitorInterface,
        setSavePath,
        logout,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionContext);
  // Ein fehlender Provider ist ein Programmfehler; die Prüfung verhindert
  // unvorhersehbare undefinierte Zustände in Kindkomponenten.
  if (!ctx) throw new Error('useSession must be used within SessionProvider');
  return ctx;
}
