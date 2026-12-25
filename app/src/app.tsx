import { Heading } from "./design/heading.tsx";
import { Tabs } from "./design/tabs.tsx";
import { GithubProjects } from "./pages/github-projects.tsx";
import type { LoadedProjects } from "./projects/load-projects.ts";
import "./app.css";

const PAGES = [{ id: "github-projects", label: "GitHub projects" }] as const;

interface AppProps {
  /** Replaces the vault read, for the gallery. Must be a stable function. */
  load?: () => Promise<LoadedProjects>;
  /** Replaces "Sync all", for the gallery. */
  runSync?: () => Promise<string[]>;
}

export function App({ load, runSync }: AppProps) {
  return (
    <div className="app">
      <header className="app-header">
        <Heading level="page">Research hub</Heading>
        <Tabs label="Pages" options={PAGES} value="github-projects" onPick={() => {}} />
      </header>
      <GithubProjects load={load} runSync={runSync} />
    </div>
  );
}
