import { PageSwitcher } from "./components/page-switcher.tsx";
import { GithubProjects } from "./pages/github-projects.tsx";
import type { LoadedProjects } from "./projects/load-projects.ts";
import "./app.css";

const PAGES = [{ id: "github-projects", label: "GitHub projects" }] as const;

interface AppProps {
  /** Replaces the vault read, for the gallery. Must be a stable function. */
  load?: () => Promise<LoadedProjects>;
}

export function App({ load }: AppProps) {
  return (
    <div className="app">
      <header className="app-header">
        <h1>Research hub</h1>
        <PageSwitcher pages={PAGES} current="github-projects" onSelect={() => {}} />
      </header>
      <GithubProjects load={load} />
    </div>
  );
}
