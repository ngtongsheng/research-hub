// Made-up notes for the gallery, mostly the design's own sample values.

import type { CategoryId } from "../projects/categories.ts";
import type { Project } from "../projects/project.ts";

type Sample = Pick<Project, "owner" | "name" | "category" | "stars" | "license" | "tags" | "summary"> &
  Partial<Pick<Project, "url" | "about">>;

const sample = ({ url, about = "", ...note }: Sample): Project => ({
  ...note,
  about,
  url: url ?? `https://github.com/${note.owner}/${note.name}`,
  path: `research/projects/${note.owner}-${note.name}.md`,
  lastCommit: null,
});

type Row = [string, string, CategoryId, number, string, string[], string];

const ROWS: Row[] = [
  [
    "deepseek-ai",
    "deepseek-harness",
    "agent-frameworks",
    299_000,
    "MIT",
    ["agents", "plugins", "web-ui"],
    "Agent harness where every part is a plugin, with a web UI. Worth a look as an alternative way to build your own agent setup.",
  ],
  [
    "firecrawl",
    "firecrawl",
    "dev-tools",
    223_000,
    "AGPL-3.0",
    ["scraping", "markdown", "mcp"],
    "Turns web pages and whole sites into clean Markdown for agents. Ships a local binary and an MCP server.",
  ],
  [
    "DietrichGebert",
    "ponytail",
    "mcp-and-skills",
    218_000,
    "MIT",
    ["claude-code", "skill", "simplicity"],
    "Makes a coding agent behave like a lazy senior developer: reuse first, write less code. Cuts over-building.",
  ],
  [
    "n8n-io",
    "n8n",
    "agent-frameworks",
    215_000,
    "Sustainable Use",
    ["workflow", "low-code", "self-hosted"],
    "Visual workflow automation with code nodes and AI agent steps. Self-hosted or cloud.",
  ],
  [
    "stablyai",
    "orca",
    "coding-agents",
    206_000,
    "MIT",
    ["multi-agent", "desktop", "mobile"],
    "Runs a fleet of coding agents on your own subscriptions, from desktop, mobile or a remote runtime.",
  ],
  [
    "NousResearch",
    "hermes-agent",
    "agent-frameworks",
    275_000,
    "not stated",
    ["agents", "memory", "assistant"],
    "A general agent that learns as you use it. Good reference for long-running personal assistants.",
  ],
  [
    "Significant-Gravitas",
    "AutoGPT",
    "agent-frameworks",
    188_000,
    "not stated",
    ["autonomous", "teams", "self-hosted"],
    "Builds teams of AI agents for research, content and operations. Managed platform or self-hosted.",
  ],
  [
    "Graphify-Labs",
    "graphify",
    "mcp-and-skills",
    164_000,
    "Apache-2.0",
    ["knowledge-graph", "claude-code", "search"],
    "Turns a codebase with its docs, schemas and PDFs into a knowledge graph an agent can query.",
  ],
  [
    "walidboulanouar",
    "freefall",
    "speech-and-audio",
    40_000,
    "MIT",
    ["voice", "screen-agent", "macos"],
    "Voice and screen agent: you talk, it clicks. macOS only, works with any model.",
  ],
  [
    "lemomo-ai",
    "lemo-opuscar",
    "image-and-video",
    32_000,
    "not stated",
    ["video", "claude-code", "styles"],
    "Film styles made in code for Claude Code, each a style prompt plus a demo film.",
  ],
  [
    "tangency-labs",
    "solidcraft",
    "apps",
    22_000,
    "Apache-2.0",
    ["cad", "rust", "mcp"],
    "Parametric 3D CAD in pure Rust. Runs on desktop and web, scriptable through MCP.",
  ],
  [
    "erkamyaman",
    "rust-anything",
    "dev-tools",
    18_000,
    "MIT",
    ["rust", "migration", "testing"],
    "Rewrites an app in Rust piece by piece, checked against the original at every step.",
  ],
];

export const PROJECTS = ROWS.map(([owner, name, category, stars, license, tags, summary]) =>
  sample({ owner, name, category, stars, license, tags, summary }),
);

export const FIRECRAWL = sample({
  ...PROJECTS[1],
  about:
    "Connects agents to the web: search, read any page and act on it. The repo holds Firecrawl Local, the self-hosted server and the SDKs.\n\nThe cloud version adds search and paid data sources.",
});

export const LONG_NAME = sample({
  owner: "a-rather-long-organisation-name",
  name: "an-extremely-long-project-name-that-has-to-wrap-onto-more-lines",
  category: "cli-and-terminal",
  stars: 1234,
  license: "Sustainable Use",
  tags: ["terminal", "multiplexer", "self-hosted", "claude-code", "workflow"],
  summary:
    "A summary far longer than three lines, so the card has to cut it off: it goes on about panes, sessions, agents, layouts, key bindings and every other thing a terminal multiplexer can be asked to do.",
  about: "A long name wraps in the panel too.",
});

export const MISSING_VALUES = sample({
  url: "https://huggingface.co/org/model",
  owner: "org",
  name: "model",
  category: "local-inference",
  stars: null,
  license: null,
  tags: [],
  summary: "No stars, license, tags or about, and not on GitHub.",
});

export const NO_LICENSE = sample({
  owner: "someone",
  name: "odds-and-ends",
  category: "other",
  stars: 87,
  license: null,
  tags: ["misc"],
  summary: "Stars but no license.",
});
