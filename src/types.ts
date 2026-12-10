/** Bestimmt, ob die Netzwerkoberfläche im normalen Modus oder im Monitor-Modus arbeitet. */
export type NetworkMode = 'normal' | 'monitor';

// Legt fest, zu welcher thematischen Gruppe ein Kali-Werkzeug gehört.
export type ToolCategory =
  | 'reconnaissance'
  | 'scanning'
  | 'exploitation'
  | 'password'
  | 'wireless'
  | 'sniffing'
  | 'post'
  | 'forensics'
  | 'reporting';

export interface ToolParam {
  /** Technische Schlüssel-ID, über die der Wert in Befehlsbau und Formular gefunden wird. */
  id: string;
  /** Von Menschen lesbarer Name des Eingabefeldes. */
  label: string;
  /** Legt fest, ob Text, Auswahl, Wahr/Falsch-Wert oder Zahl angezeigt wird. */
  type: 'text' | 'select' | 'boolean' | 'number';
  /** Optionaler Platzhaltertext in Text- oder Zahlfeldern. */
  placeholder?: string;
  /** Vorgabewert, der beim Öffnen des Werkzeugs vorausgefüllt wird. */
  default?: string | boolean | number;
  /** Auswahlmöglichkeiten für Parameter vom Typ "select". */
  options?: string[];
  /** Kennzeichnet einen Parameter, der vor der Ausführung ausgefüllt sein muss. */
  required?: boolean;
  /** Zusätzlicher Erklärungstext, der dem Benutzer unter dem Feld angezeigt wird. */
  hint?: string;
}

export interface FollowUpAction {
  /** Eindeutige ID der Folgeaktion innerhalb der Werkzeugdefinition. */
  id: string;
  /** Beschriftung der Schaltfläche in der Benutzeroberfläche. */
  label: string;
  /** ID des Werkzeugs, das durch die Folgeaktion geöffnet werden soll. */
  toolId: string;
  /** Maps a value from the parent result into a param of the follow-up tool */
  paramMapping?: Record<string, string>;
  /** Kurze Beschreibung, welche Arbeit das Folgewerkzeug ausführt. */
  description: string;
}

export interface KaliTool {
  /** Stabile technische ID des Werkzeugs; wird in Befehls- und Ergebnisdaten verwendet. */
  id: string;
  /** Angezeigter Werkzeugname. */
  name: string;
  /** Kategorie, in der das Werkzeug in der Seitenleiste eingeordnet wird. */
  category: ToolCategory;
  /** Beschreibung der Aufgabe und des Einsatzzwecks des Werkzeugs. */
  description: string;
  /** Name des Lucide-Icons, das für das Werkzeug verwendet wird. */
  icon: string;
  /** Grundbefehl oder Fallback-Programmname für die Shell. */
  command: string;
  /** Liste aller vom Benutzer konfigurierbaren Parameter. */
  params: ToolParam[];
  /** Requires monitor mode interface */
  requiresMonitor?: boolean;
  followUps?: FollowUpAction[];
}

export interface ExecutionResult {
  /** Eindeutige Ergebnis-ID für React-Keys und das Aufklappen von Details. */
  id: string;
  /** ID des Werkzeugs, das dieses Ergebnis erzeugt hat. */
  toolId: string;
  /** Anzeigename des ausgeführten Werkzeugs. */
  toolName: string;
  /** Tatsächlich an das Backend übergebener beziehungsweise gebildeter Shell-Befehl. */
  command: string;
  /** Vom Benutzer eingegebene Parameter der Ausführung. */
  params: Record<string, string | boolean | number>;
  /** Vereinte Standardausgabe und Standardfehlerausgabe des Befehls. */
  output: string;
  /** Kurzmeldung über Erfolg oder Fehler der Ausführung. */
  summary: string;
  /** Zeitstempel der Ausführung als JavaScript-Millisekunden. */
  timestamp: number;
  /** Tatsächliche Ausführungsdauer in Millisekunden. */
  durationMs: number;
  /** true, wenn das Backend mit Exit-Code 0 geantwortet hat. */
  success: boolean;
  /** Vom Backend gemeldete erzeugte Dateien oder Artefakte. */
  artifacts?: string[];
  /** Parsed targets that follow-up tools can consume */
  parsedTargets?: string[];
}

export interface ExecutionState {
  /** Gibt an, ob gerade ein Befehl ausgeführt wird. */
  running: boolean;
  /** ID des momentan laufenden Werkzeugs oder null außerhalb einer Ausführung. */
  currentToolId: string | null;
}
