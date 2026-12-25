import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./design/base.css";
import { GithubProjects } from "./pages/github-projects.tsx";

const root = document.getElementById("root");
if (!root) throw new Error("index.html has no #root element");

createRoot(root).render(
  <StrictMode>
    <GithubProjects />
  </StrictMode>,
);
