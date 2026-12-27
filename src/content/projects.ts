import type { Project } from './types.ts';

/**
 * Displayed newest first (sorted by date automatically).
 * Set `type: 'hackathon'` (plus `event` / `award`) for hackathon builds.
 * Images: put a screenshot in assets/screenshots/<slug>.png and run scripts/generate-project-images.py (see CLAUDE.md).
 */
export const projects: Project[] = [
  {
    // In progress: add a screenshot, results and a live link when it ships, then drop `status`.
    slug: 'hiremotion',
    title: 'HireMotion',
    type: 'personal',
    context: 'Open source',
    status: 'in-progress',
    tagline: 'Open-source, self-hosted job search platform. Build LaTeX resumes, track applications and practise interviews, all on your own machine.',
    image: {
      src: '/images/projects/hiremotion.webp',
      small: '/images/projects/hiremotion-800.webp',
      alt: 'Illustration of the HireMotion app: a sidebar with Profile, Studio, Tracker, Interview and Settings, LaTeX resume source, and the compiled PDF preview',
    },
    problem: [
      'A job search is spread across separate tools: a resume editor, a spreadsheet of applications, and interview prep somewhere else, often on hosted services that keep your personal data.',
      'HireMotion brings these into one platform you run yourself, so your career data stays on your own machine.',
    ],
    approach: [
      'Built so far: a monorepo with a Python FastAPI backend (SQLModel, Alembic, PostgreSQL), a Next.js + TypeScript frontend, and Redis-backed ARQ workers, all started with Docker Compose.',
      'A Master Profile where experience, projects, education, skills, certifications, awards and custom sections are entered once, with a CRUD API, tests and an editor UI.',
      'A sandboxed LaTeX pipeline: Tectonic runs in a locked-down container with no shell-escape, no network and resource limits, and a worker compiles each document to PDF.',
      'A typed TypeScript API client generated from the OpenAPI spec, with Ruff, mypy, ESLint, Prettier and Playwright end-to-end tests running in CI.',
      'Next on the roadmap: resume templates and a live-preview Resume Studio, a Kanban job tracker, then AI-tailored resumes and an interview room with a voice-driven 3D interviewer.',
    ],
    result: [],
    tech: ['TypeScript', 'Next.js', 'Python', 'FastAPI', 'PostgreSQL', 'Redis', 'Docker', 'LaTeX', 'Tailwind CSS'],
    date: '2026-12',
    links: {
      repo: 'https://github.com/sadattanzim01/hiremotion',
    },
  },
  {
    slug: 'pr-pilot',
    title: 'PR Pilot',
    type: 'personal',
    tagline: 'An AI agent that reviews GitHub pull requests the moment they are opened.',
    image: {
      src: '/images/projects/pr-pilot.webp',
      small: '/images/projects/pr-pilot-800.webp',
      alt: 'PR Pilot production logs: a pull request event received, a Claude review generated, posted to GitHub, and saved, 20 seconds apart',
    },
    problem: [
      'Pull requests often wait hours for a first review, and routine issues such as obvious bugs, risky changes, and security concerns are easy to miss when reviewers are busy.',
      'I wanted every pull request to get structured, useful feedback automatically, right when it is opened.',
    ],
    approach: [
      'A GitHub webhook fires when a pull request opens; an Express server verifies the request with an HMAC signature before doing anything else.',
      'Octokit fetches the diff and the full contents of changed files, which are sent to Claude with a structured review prompt covering summary, strengths, bugs, suggestions, and security.',
      'The review is posted back to the pull request as a comment and saved to a PostgreSQL database (Supabase).',
      'A React + TypeScript dashboard shows review history, with GitHub OAuth 2.0 for sign-in and CI/CD deploys to Vercel.',
    ],
    result: [
      'Pull request feedback is posted in under 20 seconds of the PR being opened.',
      'Every review is logged and browsable in a live dashboard.',
      'Deployed and usable today via the live demo.',
    ],
    tech: ['React', 'TypeScript', 'Node.js', 'Express', 'PostgreSQL', 'Supabase', 'Claude API', 'Octokit', 'GitHub OAuth', 'Tailwind CSS'],
    date: '2026-08',
    links: {
      repo: 'https://github.com/sadattanzim01/pr-pilot',
      live: 'https://pr-pilot-woad.vercel.app',
    },
    featured: 1,
  },
  {
    slug: 'lumi',
    title: 'Lumi',
    type: 'personal',
    tagline: 'A live character for a 5-DOF lamp robot that sees, listens, talks, remembers, and acts on spoken goals.',
    image: {
      src: '/images/projects/lumi.webp',
      small: '/images/projects/lumi-800.webp',
      alt: 'The 5-DOF desk lamp robot rendered in the MuJoCo simulator, its shade lit and angled down',
    },
    problem: [
      'A robot with a camera, a microphone and a speaker still feels like a machine unless it notices you, reacts with personality, and can actually do what you ask.',
      'The goal was a lamp that comes alive when you look at it, holds a conversation, remembers what you show it, and carries out spoken goals about the real scene.',
    ],
    approach: [
      'Split the system into two processes over a JSON WebSocket protocol: a body that owns the MuJoCo simulation and all safety limits, and a brain that owns perception, conversation, memory and goals.',
      'Engagement uses a local face detector feeding a hysteresis state machine, so looking at the lamp works as the wake word and the mic only opens while engaged.',
      'Speech runs locally with Whisper for speech-to-text and Piper for text-to-speech; Claude drives the conversation through a structured tool that picks words, gestures, mood and light.',
      'Spoken goals ("shine your light on the book") run plan → act → re-observe → correct, and only succeed when a fresh camera frame confirms the lamp is really aimed at the object.',
      'The body enforces soft joint limits, self-collision checks, velocity and acceleration profiles, and torque within the robot description\'s limits.',
    ],
    result: [
      'Responds out loud a median 3.3 seconds after you stop speaking, with speech recognition and voice running fully on the laptop.',
      'Engaged correctly in 10 of 10 scripted look/look-away trials, with a median 1.3 second response.',
      'The goal loop caught a 24° first miss and corrected it to 2.6° before reporting success.',
      'Runs at about a quarter of a 4-core CPU on average, sending only text and an occasional camera frame to the cloud.',
    ],
    tech: ['Python', 'MuJoCo', 'Claude API', 'Whisper', 'Piper TTS', 'OpenCV', 'WebSockets', 'NumPy'],
    date: '2026-11',
    links: {
      repo: 'https://github.com/sadattanzim01/lamp-character',
    },
  },
  {
    slug: 'interstellar',
    title: 'Interstellar',
    type: 'hackathon',
    event: 'Hack the Nest 2026',
    tagline: 'Mission control on a laptop, a real FPGA flight computer, and cargo routes flown on real NASA orbits.',
    image: {
      src: '/images/projects/interstellar.webp',
      small: '/images/projects/interstellar-800.webp',
      alt: "Interstellar mission control: a 3D solar system with the Sun, Mercury, Venus, Earth, Mars and Jupiter, a shuttle's transfer path, the mission date, and a 'While out of contact' sync report",
    },
    problem: [
      'Deep-space missions lose radio contact, so a spacecraft has to fire its critical engine burns on its own schedule, and the fuel a trip needs changes with every launch date.',
      'Most space simulators skip this: one program draws the planets and also decides the ship arrives. We wanted to show the real split between mission control and the flight computer, small enough to sit on a desk.',
    ],
    approach: [
      'I built the NASA/JPL Horizons data cache and the Lambert-solver route search that finds the most fuel-efficient and the fastest launch options between planets.',
      'I built the mission-control frontend in React, TypeScript and Three.js: a 3D solar system you can fly around, a From → To route picker, launch countdown, running flight calendar, and a blackout view that shows the estimated path until the real one syncs back.',
      'The team built the shuttle computer in Verilog on a DE10-Lite FPGA, which runs the mission clock and fires the burns itself, connected through a XIAO ESP32S3 bridge to a FastAPI + WebSocket backend.',
      'Every flight cuts the link on purpose mid-way. The board keeps flying, and key values are stored in three copies that vote to survive memory faults.',
    ],
    result: [
      'Full 30-second missions completed on the real FPGA board, including the automatic mid-flight blackout.',
      'Fault protection worked on hardware: one corrupted memory copy was outvoted and the mission completed; when all three copies disagreed, the board entered safe mode.',
      '13 routes between Mercury, Venus, Earth, Mars and Jupiter, each independently re-flown numerically before being accepted, backed by over 400 automated backend tests.',
    ],
    tech: ['React', 'TypeScript', 'Three.js', 'Python', 'FastAPI', 'WebSockets', 'NumPy', 'SciPy', 'Astropy', 'Verilog', 'FPGA'],
    date: '2026-11',
    role: 'NASA data, orbital math & 3D frontend · team of 4',
    links: {},
  },
  {
    slug: 'snaprag',
    title: 'SnapRAG',
    type: 'personal',
    tagline: 'Chat with your PDFs and images: every answer cites its exact source, and new documents open as PDFs.',
    image: {
      src: '/images/projects/snaprag.webp',
      small: '/images/projects/snaprag-800.webp',
      alt: 'SnapRAG with three documents selected, a cited answer in the chat, and a generated summary PDF open in the side panel',
    },
    problem: [
      'Answers are often spread across many documents in different formats, such as PDFs, scanned pages, and images, and finding them means opening and searching each file by hand.',
      'General chatbots answer from memory and can make things up. I wanted answers that come only from my own files, with the source of every claim shown.',
    ],
    approach: [
      'A Flask API extracts text from PDFs with pdfplumber, uses Tesseract OCR for scanned pages, and reads images with Claude vision, falling back to OCR if that call fails.',
      'Text is split into 200-word chunks with 50 words of overlap, embedded with Voyage AI, and stored in Neon Postgres.',
      'Each question is embedded the same way; the top 8 chunks by cosine similarity, plus the last 6 messages, go to Claude, which answers only from those excerpts and cites them as [Source N].',
      'The React + TypeScript frontend has resizable panels, per-document selection, source previews with similarity scores, and generated documents rendered as downloadable PDFs.',
      'The frontend is deployed on Vercel and the Flask API runs as a Docker container on Render.',
    ],
    result: [
      'Live and public: upload PDFs and images, ask questions, and get answers with their sources.',
      "When the answer isn't in your files, it says so instead of guessing.",
      'Writes new documents such as summaries, study guides and comparisons, and opens them as PDFs beside the chat.',
      '44 backend tests run against a temporary database with fake AI clients, so they are fast and need no API keys.',
    ],
    tech: ['React', 'TypeScript', 'Python', 'Flask', 'Claude API', 'Voyage AI', 'PostgreSQL', 'Tailwind CSS', 'Docker', 'pdfplumber', 'Tesseract OCR'],
    date: '2026-12',
    featured: 2,
    links: {
      repo: 'https://github.com/sadattanzim01/SnapRag',
      live: 'https://snap-rag.vercel.app',
    },
  },
  {
    slug: 'classifyflow',
    title: 'ClassifyFlow',
    type: 'personal',
    tagline: 'An LLM pipeline that triages maintenance requests by urgency and trade.',
    image: {
      src: '/images/projects/classifyflow.webp',
      small: '/images/projects/classifyflow-800.webp',
      alt: 'The ClassifyFlow n8n workflow: Google Sheets rows sent through the Claude API, 51 items at every step, appended back to the sheet',
    },
    problem: [
      'Property management staff were spending 6–8 hours a week reading free-text maintenance requests, judging how urgent each one was, and routing it to the right trade by hand.',
      'The process was repetitive, error-prone, and would not scale as request volume grew.',
    ],
    approach: [
      'Built a five-node n8n workflow: Google Sheets intake, prompt construction, LLM classification, validation, and write-back.',
      'Designed the prompt so Claude classifies each request by urgency (emergency, high, routine) and trade (plumbing, electrical, HVAC, general).',
      'Parsed the response with regex and validated it against a fixed schema, so the output is always clean, schema-aligned JSON rather than free text.',
      'Wrote the structured result back to the sheet via the Google Sheets API, ready for staff to act on.',
    ],
    result: [
      'Classified 51 maintenance requests by urgency and trade.',
      'Replaced the manual triage step entirely.',
      'Produces structured data usable for routing, reporting, and further automation, not just a label.',
    ],
    tech: ['n8n', 'Claude API', 'Google Sheets API', 'Prompt Engineering', 'JSON Schema'],
    date: '2026-05',
    links: {
      repo: 'https://github.com/sadattanzim01/ClassifyFlow',
    },
    featured: 3,
  },
  {
    slug: 'myadvice',
    title: 'MyAdvice',
    type: 'personal',
    context: 'Capstone',
    tagline: 'A student advising system for the University of Windsor School of Computer Science.',
    image: {
      src: '/images/projects/myadvice.webp',
      small: '/images/projects/myadvice-800.webp',
      alt: 'myAdvice desktop app home screen with Curriculum Advising, Scheduling, Bookings, System Administration, and Reports modules',
    },
    problem: [
      'Computer Science students, faculty, and staff handled course planning, timetabling, advising appointments, and transcripts through separate processes.',
      'The goal was a single system that advises undergraduates on their program and supports everyone who manages it.',
    ],
    approach: [
      'Led a 4-person Agile/Scrum team as project manager and GUI developer.',
      'Built a Java Swing desktop client that talks to a Spring Boot REST backend over HTTP.',
      'Designed object-oriented service and data layers with Spring Data JPA across five modules: curriculum advising, scheduling, bookings, system administration, and reports.',
      'Deployed the backend to Microsoft Azure App Service and validated REST endpoints across modules with Postman.',
    ],
    result: [
      'Delivered all five modules and earned a perfect score.',
      'Students can plan courses, build timetables, and book advising appointments in one place.',
    ],
    tech: ['Java', 'Spring Boot', 'Spring Data JPA', 'Java Swing', 'REST', 'Azure App Service', 'Postman'],
    date: '2026-03',
    role: 'Team lead · 4 people',
    links: {
      repo: 'https://github.com/sadattanzim01/myAdvice',
    },
  },
  {
    slug: 'intersteller-highway',
    title: 'Intersteller Highway V2',
    type: 'hackathon',
    tagline: 'An interplanetary logistics engine that optimizes cargo routes between planets.',
    image: {
      src: '/images/projects/intersteller-highway.webp',
      small: '/images/projects/intersteller-highway-800.webp',
      alt: 'Intersteller Highway trade route planner: departure Mercury, destination Uranus, ship Behemoth, payload mass, and a Calculate routes button',
    },
    problem: [
      'In a simulated interplanetary trade economy, merchants and cargo fleets need to plan routes between planets under real constraints: cargo capacity, fuel, and travel time.',
      'Picking routes by hand does not scale as the network and fleet grow.',
    ],
    approach: [
      'Modelled the trade network as a weighted graph of planets and stations.',
      'Computed the fastest and the most fuel-efficient routes with shortest-path algorithms (Dijkstra / A*).',
      'Added multiple rocket classes with their own capacity, speed, and fuel-efficiency profiles, plus cargo weight constraints.',
      'Simulated fuel consumption, supply and demand, and time-based trade decisions.',
    ],
    result: [
      'The engine recommends a route for either speed or fuel efficiency, per rocket and cargo load.',
      'Provides a foundation for strategic fleet planning across the network.',
    ],
    tech: ['Python', 'Graph Algorithms', 'Dijkstra', 'A*', 'Simulation'],
    date: '2026-03',
    links: {
      repo: 'https://github.com/sadattanzim01/Intersteller-Highway-V2',
    },
  },
];
