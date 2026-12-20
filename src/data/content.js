/* ============================================================
   content.js — EDIT EVERYTHING HERE
   Single source of truth for the site: copy, resume data, chat answers,
   tech-graph data, AND the machine-readable outputs generated at build
   time (pre-rendered HTML, JSON-LD, llms.txt, .md pages, sitemap).
   Everything below matches the résumé "Coco_NG2027_Finalized" (Dec 2026).
   Keep it pure data: no browser APIs — vite.config.js imports this file in Node.
   ============================================================ */

/* ---- site + identity ---- */
export const SITE = {
  // Canonical origin used for <link rel="canonical">, Open Graph, sitemap and llms.txt.
  // Change this one line if you move to a custom domain.
  url: 'https://coco-web-chi.vercel.app',
  ogImage: '/og.png',
};

export const PROFILE = {
  name: 'Coco Choi',            // display name used across the site
  first: 'Coco',
  last: 'Choi',
  legalName: 'Hui (Coco) Cai',  // exactly as printed on the résumé
  altNames: ['Hui Cai', 'Coco Cai', 'Coco Choi'],
  role: 'Software Engineer',
  headline: 'Software engineer for distributed systems and network infrastructure',
  status: 'Open to 2027 new-grad SDE roles',
  heroLine: 'Finishing my M.S. in Computer Science at Northeastern (May 2027). Most recently an SDE intern on AWS Global Backbone.',
  summary:
    'New-grad software engineer (M.S. Computer Science, Northeastern, May 2027). SDE intern on AWS Global Backbone, ' +
    'where I built the scale-testing lab for the backbone traffic-engineering controller; before that, data and backend ' +
    'engineering at Audi, Mars and WPP, and research on coding agents that know when to ask.',
  location: 'Boston, MA / San Jose, CA',
  // <meta name="description"> / link previews — keep it under ~170 characters
  metaDescription:
    'New-grad software engineer (M.S. CS, Northeastern, May 2027). SDE intern on AWS Global Backbone; data and backend at Audi, Mars and WPP; research on coding agents.',
};

/* ---- links ---- */
export const LINKS = {
  github: 'https://github.com/Cocochoiii',
  linkedin: 'https://www.linkedin.com/in/cocochoi/',
  email: 'choi.coco@northeastern.edu',
  phone: '617-762-8179',
  // public/resume.pdf — lowercase on purpose: Vercel paths are case-sensitive.
  resume: '/resume.pdf',
};

/* ---- hero role rotator ("I build …") ---- */
export const HERO_WORDS = [
  'distributed systems',
  'network infrastructure',
  'streaming data pipelines',
  'agents that know when to ask',
];

/* ---- "What I build" flip cards (left column, center figure, right column) ----
   Order = reading order on mobile and the case-study prev/next order. */
export const CARDS_LEFT = [
  {
    slug: 'aws-backbone',
    no: 'Experience · Infrastructure',
    title: 'Amazon · AWS Global Backbone',
    role: 'SDE Intern · Jun–Dec 2026',
    blurb:
      'Turned a high-level proposal into the scale-testing lab for the backbone traffic-engineering controller — Rust replay tooling, a BGP emulator, and one-command infrastructure as code.',
    backTitle: 'AWS Global Backbone',
    stats: [
      { label: 'Testable scale', value: '40×', w: '100%' },
      { label: 'Placements applied', value: '150 / 151', w: '99%' },
      { label: 'Known regressions caught', value: '2 / 2', w: '100%' },
    ],
    chips: ['Rust', 'TypeScript', 'AWS CDK', 'BGP'],
  },
  {
    slug: 'audi',
    no: 'Experience · Data',
    title: 'Audi · Connected Vehicle',
    role: 'Data Engineer · 2023–24',
    blurb:
      'Full-time on Connected Vehicle & Digital Services — Kafka ingestion from 20K+ IoT sensors, Spark and Airflow ETL, and a Snowflake warehouse for 12 downstream teams.',
    backTitle: 'Audi',
    stats: [
      { label: 'Ingestion throughput', value: '3×', w: '75%' },
      { label: 'Nightly batch', value: '6h → 3.5h', w: '42%' },
      { label: 'Ingestion failures', value: '−75%', w: '75%' },
    ],
    chips: ['Kafka', 'Spark', 'Airflow', 'Snowflake'],
  },
  {
    slug: 'mars',
    no: 'Experience · Backend',
    title: 'Mars · Digital Commerce',
    role: 'Software Engineer Intern · 2022',
    blurb:
      'An e-commerce backend on AWS ECS/Fargate — GraphQL APIs with OAuth 2.0 and role-based access, plus a WebSocket layer that held 10K concurrent connections at 2× peak.',
    backTitle: 'Mars Inc.',
    stats: [
      { label: 'Daily active users', value: '5,000+', w: '60%' },
      { label: 'Concurrent connections', value: '10K', w: '80%' },
      { label: 'Search latency', value: '−65%', w: '65%' },
    ],
    chips: ['Node.js', 'GraphQL', 'Redis', 'MongoDB'],
  },
];

export const CARDS_RIGHT = [
  {
    slug: 'wpp',
    no: 'Experience · Data platform',
    title: 'WPP · GroupM Nexus',
    role: 'Data Platform Intern · 2022',
    blurb:
      'Go and Python connectors delivering 500M+ events a day to third-party conversion APIs, and entity resolution over an 80M-record identity graph.',
    backTitle: 'WPP · GroupM',
    stats: [
      { label: 'Events per day', value: '500M+', w: '90%' },
      { label: 'Delivery rate', value: '99.95%', w: '99%' },
      { label: 'Matchable sessions unified', value: '92%', w: '92%' },
    ],
    chips: ['Go', 'Python', 'Kinesis', 'S3'],
  },
  {
    slug: 'coding-agents',
    no: 'Research · AI agents',
    title: 'Coding agents that know when to ask',
    role: 'Northeastern apprenticeship · 2025',
    blurb:
      'Do coding agents notice when a task is underspecified? I measured it on HumanEval and 500 SWE-bench Verified tasks, then built a multi-agent scaffold that asks before it guesses.',
    backTitle: 'Deciding what to decide',
    stats: [
      { label: 'Lift from interacting', value: 'up to 74%', w: '74%' },
      { label: 'SWE-bench Verified tasks', value: '500', w: '90%' },
      { label: 'Replies that skipped asking', value: '60%+', w: '60%' },
    ],
    chips: ['Python', 'OpenHands', 'LLM agents'],
  },
  {
    slug: 'rag-news',
    no: 'Project · Retrieval',
    title: 'Personalized News Summarization',
    role: 'RAG platform · 2024–25',
    blurb:
      'A real-time RAG pipeline over 50K+ articles — hybrid BM25 + fine-tuned bge-large retrieval in pgvector with Cohere Rerank, and full LLM observability.',
    backTitle: 'RAG Platform',
    stats: [
      { label: 'Retrieval nDCG@10', value: '+35%', w: '70%' },
      { label: 'Answer faithfulness', value: '92%', w: '92%' },
      { label: 'Compute cost', value: '−$8K/mo', w: '60%' },
    ],
    chips: ['PyTorch', 'pgvector', 'SageMaker', 'vLLM'],
  },
];

/* ---- "By the numbers" ---- */
export const METRICS = [
  { to: 40, suffix: '×', label: 'testable scale for the backbone TE controller, ~12 → ~490 sites · AWS' },
  { to: 500, suffix: 'M+', label: 'events a day delivered at 99.95% · WPP' },
  { to: 20, suffix: 'K+', label: 'IoT sensors streamed through Kafka · Audi' },
  { to: 74, suffix: '%', label: 'max lift when coding agents ask before acting · research' },
];

/* ---- About ---- */
export const ABOUT = {
  facts: ['Northeastern · M.S. CS · GPA 3.71', 'AWS Global Backbone · SDE intern', 'Boston / San Jose'],
  principles: [
    { b: 'Reliability first.', t: 'The interesting engineering starts when traffic spikes and links fail.' },
    { b: 'Prove it in the lab.', t: 'Replay real traffic against the old build and the new one before trusting either.' },
    { b: 'Make it legible.', t: 'Clear docs, small reviewable changes, trade-offs surfaced early.' },
  ],
};

export const EDUCATION = [
  {
    school: 'Northeastern University',
    degree: 'M.S. in Computer Science',
    period: 'Sep 2024 – May 2027',
    location: 'Boston, MA / San Jose, CA',
    detail: 'GPA 3.71. Coursework: distributed systems, computer networks, cloud computing, database management systems, computer systems, machine learning, algorithms, object-oriented design, advanced software development, web development.',
  },
  {
    school: 'Franklin & Marshall College',
    degree: 'B.A. in Business, Administration and Management / Film and Media (double major)',
    period: 'Aug 2018 – Dec 2021',
    location: 'Lancaster, PA',
    detail: 'GPA 3.74.',
  },
];

export const SKILLS = [
  { group: 'Languages', items: 'Python, Java, JavaScript / TypeScript, C++, SQL, Go, Rust, Swift, C#, R, Ruby, Scala' },
  { group: 'Backend', items: 'Spring Boot, Node.js / Express, FastAPI, Flask, Django, REST, GraphQL, gRPC, microservices, OAuth 2.0 / JWT' },
  { group: 'Distributed systems', items: 'Kafka, RabbitMQ, concurrency, load balancing, sharding, rate limiting' },
  { group: 'Cloud & infra', items: 'AWS (EKS, ECS/Fargate, S3, Lambda, Kinesis, SageMaker), AWS CDK, Docker, Kubernetes, Terraform, GitHub Actions, CI/CD, Linux' },
  { group: 'Data', items: 'MySQL, PostgreSQL, MongoDB, Redis, Elasticsearch, Snowflake, DynamoDB, Spark, Airflow, dbt, Memcached' },
  { group: 'Testing & observability', items: 'JUnit, pytest, integration testing, fault injection, load testing, OpenTelemetry, Grafana' },
];

/* ============================================================
   Spline scenes — swap these URLs for your own scenes
   ============================================================ */
export const SPLINE = {
  home: 'https://prod.spline.design/gFVdS-H4gTmJlHSI/scene.splinecode',
  build: 'https://prod.spline.design/VTTUa5BnMQcOogeU/scene.splinecode',
  about: 'https://prod.spline.design/tiyyJBBTxqBgAqRt/scene.splinecode',
};

/* ============================================================
   Ask-me-anything engine data
   Answers are written by hand (no LLM), matched to questions on-device.
   When a question names two different topics, the chat asks which one
   to start with instead of guessing (see Chat.jsx).
   ============================================================ */
export const LABEL = {
  who: 'Who are you?', work: 'Where have you worked?', built: 'What have you built?',
  stack: "What's your tech stack?", study: 'Where did you study?', site: 'How did you build this site?',
  drives: 'What drives you?', teams: 'How do you work in teams?', disagree: 'Handling disagreements?',
  failed: 'A time you failed?', leadership: 'Leadership experience?', reach: 'How do I reach you?',
  research: 'Tell me about your research', amazon: 'What did you do at AWS?', why: 'Why infrastructure?',
  goals: 'What are you looking for?', strength: 'Your biggest strength?', learn: 'How do you learn new tech?',
  surprising: 'Something surprising?', proud: 'What are you most proud of?',
  audi: 'Your work at Audi?', mars: 'Your work at Mars?', wpp: 'Your work at WPP?',
  rag: 'The news-RAG project?', bot: 'Are you an AI?',
};

export const ANSWERS = {
  who: { a: "I'm Coco — Hui (Coco) Cai on my résumé, Coco Choi online. I'm a software engineer who builds distributed systems and network infrastructure, finishing my M.S. in Computer Science at Northeastern in May 2027. Most recently I was an SDE intern on Amazon's AWS Global Backbone team. I started in business and film before moving into engineering, so I care as much about how a system reads as how it runs.", follow: ['amazon', 'work', 'goals'] },
  work: { a: 'Most recently: SDE intern on AWS Global Backbone (Jun–Dec 2026), building the scale-testing lab for the backbone traffic-engineering controller. Before that: Data Engineer at Audi in Beijing (Jan 2023 – Aug 2024; Kafka ingestion at 500+ GB/day, Spark and Airflow ETL, Snowflake + dbt), Software Engineer intern at Mars in Hong Kong (Node.js GraphQL backend, 10K concurrent WebSocket connections), and Data Platform intern at WPP · GroupM Nexus (500M+ events/day, an 80M-record identity graph).', follow: ['amazon', 'audi', 'research'] },
  built: { a: "Three I'd point to: the AWS scale-test lab — testable scale from ~12 to ~490 sites without mocking core services, and it caught 2 of 2 known regressions on old builds. My coding-agent research — an interactive SWE-bench evaluation and a multi-agent scaffold that asks before it guesses. And a personalized-news RAG platform where hybrid BM25 + bge-large retrieval with Cohere rerank lifted nDCG@10 by 35%.", follow: ['amazon', 'research', 'rag'] },
  stack: { a: 'Systems work: Python, Java, Go, Rust, C++ and TypeScript. Backend: Spring Boot, Node.js, FastAPI, GraphQL and gRPC. Data and streaming: Kafka, Spark, Airflow, dbt, Snowflake, PostgreSQL, MongoDB and Redis. Infrastructure: AWS (ECS/Fargate, EKS, Lambda, Kinesis, SageMaker), AWS CDK, Terraform, Docker and Kubernetes, with OpenTelemetry and Grafana for observability. Every glowing node in the Tech Stack section is something I have shipped with.', follow: ['built', 'learn', 'site'] },
  study: { a: "M.S. in Computer Science at Northeastern (Sep 2024 – May 2027, GPA 3.71) — distributed systems, computer networks, cloud computing, databases and machine learning. Before that, a B.A. at Franklin & Marshall, double-majoring in Business and Film & Media (GPA 3.74). The liberal-arts start is where I learned to frame a problem and tell its story.", follow: ['surprising', 'research', 'reach'] },
  site: { a: "It's a React + Vite single-page app with no UI kit. The 3D characters are Spline scenes, the Tech Stack and case-study demos are Three.js, and this chat runs entirely in your browser from answers I wrote. Every page is also pre-rendered as plain HTML and Markdown at build time, so search engines and AI assistants can read it without running JavaScript.", follow: ['stack', 'built', 'reach'] },
  drives: { a: 'Systems that have to stay up under pressure. The interesting engineering starts when traffic spikes and links fail — watching an 81-minute production replay hold ±5 ms jitter, or seeing a routing oscillation caught in the lab before it ships, is the part that hooks me. I also love making complex systems legible to the people who depend on them.', follow: ['why', 'amazon', 'goals'] },
  teams: { a: 'I try to be the person who makes the work legible: clear docs, small reviewable changes, and trade-offs surfaced early. At AWS I turned a high-level proposal into a framework now built into every scale-test lab, which meant shipping it as many small code reviews — 34 CRs for the replay tooling alone. At Audi I worked with PM, UX and eight engineers under Agile, and we shipped two sprints ahead of schedule.', follow: ['disagree', 'leadership', 'strength'] },
  disagree: { a: 'I try to separate the decision from the ego: get the data on the table, state my recommendation and the reasoning behind it, and genuinely steelman the other side. If we still disagree after that and a call gets made, I disagree and commit — and move fast. Relitigating a settled decision is expensive for everyone.', follow: ['teams', 'failed', 'leadership'] },
  failed: { a: "Early on I tuned a pipeline hard for throughput and quietly raised data loss under peak load — I'd optimized the wrong metric. The lesson stuck: decide which failure mode you actually care about before you tune, and add the guardrail metric first. Now, asking what could silently go wrong is one of the first things I do.", follow: ['strength', 'drives', 'built'] },
  leadership: { a: "Mine looks like technical ownership: taking a workstream end to end and writing the doc that gets everyone aligned. At AWS that meant starting from a high-level proposal and ending with a lab every scale test now runs through, plus the baseline-vs-candidate integration tests new builds get. I'd rather earn trust by shipping and explaining clearly than lead by title.", follow: ['teams', 'goals', 'drives'] },
  reach: { a: "Email is easiest — choi.coco@northeastern.edu — and I'm on LinkedIn at linkedin.com/in/cocochoi and GitHub at github.com/Cocochoiii. I graduate in May 2027 and I'm open to new-grad software engineering roles, especially in distributed systems, infrastructure and data platforms.", follow: ['who', 'work', 'goals'] },
  research: { a: "My Northeastern apprenticeship (May–Dec 2025), Deciding What to Decide, asked whether coding agents know when to ask. I rewrote HumanEval problems with a requirements-engineering taxonomy and scored Communication and Good Question rates with an LLM judge — 60%+ of replies skipped asking, while Okanagan raised those rates by 58 and 38 points. Then I built an interactive evaluation on the OpenHands harness where a GPT-5.1 simulated user holds the full issue: across 500 SWE-bench Verified tasks agents struggled to spot missing information, yet interacting lifted performance by up to 74%. Finally I designed an uncertainty-aware multi-agent scaffold whose Intent Agent flags underspecification and asks a GPT-4o simulated user, which closed the gap with fully specified runs.", follow: ['built', 'stack', 'drives'] },
  amazon: { a: "On AWS's Global Backbone team (Jun–Dec 2026) I turned a high-level proposal into a scale-testing framework for the backbone traffic-engineering controller: testable scale went from ~12 to ~490 sites (40×) without mocking core services, and it's now built into every scale-test lab through the team's pipeline. I found why snapshot replay broke (98.7% of span paths had no writer) and built Rust libraries and a CLI (34 CRs) that replay 20-second snapshots into a 4-node replicated store with single-writer batching — an 81-minute run held ±5 ms jitter, within 0.4% of production. I also debugged an inherited GoBGP emulator until 150 of 151 replayed placements applied, and shipped the lab as AWS CDK code that stands up in 6 minutes.", follow: ['built', 'why', 'stack'] },
  why: { a: "I'm drawn to systems where reliability is the entire game — the backbone, the streaming pipeline, the service that simply cannot go down. The interesting engineering starts when traffic spikes and links fail. Distributed systems and networks scratch that itch better than anything else I've worked on.", follow: ['drives', 'amazon', 'goals'] },
  goals: { a: "A new-grad software engineering role starting after I graduate in May 2027 — ideally on distributed systems, infrastructure or data platforms, where reliability is part of the job description. Longer term I want to own the reliability of large-scale systems end to end and be the engineer a team trusts when something has to stay up.", follow: ['reach', 'drives', 'amazon'] },
  strength: { a: "Making complex systems legible. At AWS, snapshot replay kept breaking; I traced it to 98.7% of span paths having no writer and turned that into a design the team could reason about — single-writer batching into a replicated store. Taking something tangled and turning it into a clean model, a clear doc and a fix is most of what I bring.", follow: ['teams', 'failed', 'drives'] },
  learn: { a: "I learn by building something real, then reading the source when it breaks — that's when the details stick. At AWS I inherited a BGP path-signaling emulator I hadn't written and debugged it from ~10 of 180 failing placements down to 150 of 151 applying. Coming from a non-CS background, I had to get fast at landing in an unfamiliar stack and shipping.", follow: ['stack', 'surprising', 'drives'] },
  surprising: { a: "My first degree is in business and film, not CS. I came into engineering through Northeastern's Align program, which is built for career-switchers — and the film-and-business background is exactly why I care so much about how a system is explained, not just how it runs.", follow: ['study', 'who', 'drives'] },
  proud: { a: 'Probably the pivot itself — from a business-and-film degree to shipping infrastructure on AWS Global Backbone. Technically, the scale-test lab: 40× more testable scale without mocking core services, and proof it works — it caught both known regressions, a write amplification and a routing oscillation, when we replayed production hours on old builds.', follow: ['amazon', 'surprising', 'goals'] },
  audi: { a: 'At Audi in Beijing I was a full-time Data Engineer on Connected Vehicle & Digital Services (Jan 2023 – Aug 2024). I ingested 500+ GB/day from 20K+ IoT sensors through Kafka on Spring Boot and Flask microservices at 99.9% uptime; horizontal sharding and round-robin load balancing tripled throughput and cut ingestion failures 75%. I tuned Airflow + PySpark Structured Streaming jobs (shuffle partitions, broadcast joins) to take the nightly batch from 6h to 3.5h for 12 downstream teams, designed the Snowflake + dbt warehouse (+60% SQL performance), and delivered 15+ PySpark predictive-maintenance solutions associated with 25% higher retention, about $2M a year.', follow: ['mars', 'built', 'stack'] },
  mars: { a: 'At Mars in Hong Kong I was a Software Engineer intern on Digital Commerce APAC (Jun – Dec 2022). I built a Docker-containerized e-commerce backend — Node.js / Express GraphQL with OAuth 2.0 / JWT and RBAC on AWS ECS / Fargate — serving 5,000+ daily users at 99.9% uptime and supporting $300K in Q3 revenue. I scaled WebSocket messaging with Socket.IO, Redis pub/sub and RabbitMQ, using token-bucket and sliding-window rate limiting plus event sourcing to hold 10K concurrent connections at 2× peak, and cut search latency 65% with MongoDB geospatial indexes and a 90%-hit Redis cache.', follow: ['audi', 'wpp', 'stack'] },
  wpp: { a: 'At WPP · GroupM Nexus in Hong Kong I was a Data Platform intern (Jan – May 2022). I built Go and Python service connectors delivering 500M+ events a day to third-party conversion APIs, with retry, exponential backoff and partial-failure recovery for 99.95% delivery and a Kinesis Firehose fan-out landing Parquet on S3. I also implemented entity resolution over an 80M-record identity graph — deterministic key matching plus LSH blocking, scored with a Fellegi-Sunter model in Splink — unifying 92% of matchable sessions under consent-gating rules.', follow: ['audi', 'built', 'stack'] },
  bot: { a: "No — I'm a scripted assistant. Coco wrote every answer here, and your question is matched to them right in your browser, so nothing gets made up. If a question could mean two things, I ask which one you meant. For anything I can't answer, email her at choi.coco@northeastern.edu.", follow: ['who', 'site', 'reach'] },
  rag: { a: 'A personalized news-summarization platform built on RAG (Oct 2024 – Apr 2025). It retrieves across 50K+ articles by combining BM25 with bge-large embeddings in pgvector on AWS RDS plus Cohere Rerank v3, which lifted nDCG@10 by 35% at 92% answer faithfulness on 2K+ eval queries. I fine-tuned bge-large-en on 120K pairs with contrastive learning (distributed PyTorch / DeepSpeed on SageMaker, 4× A10G), cutting training from 12h to 4h for a 15% accuracy gain, and built observability with Prometheus, Grafana, OpenTelemetry, LangSmith and ELK at a 99.95% SLA while vLLM batching cut compute cost by $8K a month.', follow: ['built', 'research', 'stack'] },
};

/* Topics that name ONE specific thing. If a free-typed question hits two or
   more of these, the chat asks which one to start with instead of guessing. */
export const SPECIFIC_TOPICS = ['amazon', 'audi', 'mars', 'wpp', 'research', 'rag', 'site', 'study'];

/* how the clarifying question names each topic ("AWS or Audi?") */
export const TOPIC_NAMES = {
  amazon: 'AWS', audi: 'Audi', mars: 'Mars', wpp: 'WPP', research: 'the coding-agent research',
  rag: 'the news-RAG project', site: 'how this site works', study: 'school',
};

// free-typed question -> topics (order = specific to generic; Chat.jsx collects every hit)
export const ROUTES = [
  ['bot', ['are you an ai', 'are you ai', 'are you a bot', 'are you real', 'are you human', 'chatbot', 'is this ai', 'is this a bot', 'who wrote these', 'are these answers']],
  ['strength', ['why should we hire', 'why should i hire', 'why hire', 'why you']],
  ['reach', ['reach', 'contact', 'email', 'hire', 'connect', 'touch', 'linkedin', 'get in', 'hiring', 'phone']],
  ['amazon', ['amazon', 'backbone', 'aws', 'traffic engineering', 'traffic-engineering', 'te controller', 'bgp', 'gobgp', 'rust', 'cdk', 'scale test', 'scale-test', 'replay']],
  ['site', ['this site', 'the site', 'this website', 'build this', 'built this', 'made this', 'this page', 'how was this', 'llms.txt']],
  ['research', ['research', 'agent', 'swe-bench', 'swe bench', 'humaneval', 'openhands', 'okanagan', 'apprentice', 'clarif', 'underspecif', 'llm judge']],
  ['rag', ['rag', 'news', 'summariz', 'retrieval', 'bge', 'cohere', 'pgvector', 'vector', 'embedding', 'rerank', 'vllm', 'ndcg']],
  ['audi', ['audi', 'volkswagen', ' vw', 'connected vehicle', 'predictive maintenance', 'beijing', 'iot']],
  ['mars', ['mars', 'digital commerce', 'storefront', 'e-commerce', 'ecommerce', 'rabbitmq', 'socket.io', 'websocket', 'socket']],
  ['wpp', ['wpp', 'groupm', 'group m', 'nexus', 'identity graph', 'entity resolution', 'splink', 'conversion api', 'ad event', 'ad-event', 'adtech']],
  ['proud', ['proud', 'most proud', 'accomplish', 'achievement', 'best work']],
  ['surprising', ['surpris', 'unexpected', 'fun fact', 'outside of work', 'outside work', 'hobby', 'film', 'movie', 'liberal arts', 'non-cs', 'pivot', 'align program', 'career switch']],
  ['goals', ['goal', 'future', 'headed', 'long term', 'long-term', 'aspir', 'looking for', 'open to', 'new grad', 'new-grad', 'full time', 'full-time', 'available', 'availability', 'start date', 'ambition', 'where do you see', 'five years']],
  ['strength', ['strength', 'strong suit', 'best at', 'good at', 'superpower', 'greatest']],
  ['learn', ['learn new', 'how do you learn', 'pick up', 'new tech', 'new technolog', 'ramp up', 'up to speed', 'unfamiliar', 'get good at']],
  ['why', ['why network', 'why infra', 'why distributed', 'why systems', 'why backbone', 'networking', 'distributed']],
  ['study', ['study', 'studied', 'education', 'school', 'university', 'degree', 'northeastern', 'franklin', 'gpa', 'college', 'major', 'graduat', 'course']],
  ['built', ['built', 'build', 'project', 'portfolio', 'simulator', 'ship', 'made', 'creat']],
  ['work', ['work', 'job', 'experience', 'compan', 'intern', 'career', 'employ', 'role', 'worked']],
  ['stack', ['tech', 'stack', 'skill', 'language', 'tool', 'technolog', 'framework', 'program']],
  ['teams', ['team', 'collaborat', 'work with', 'agile', 'colleague', 'coworker']],
  ['disagree', ['disagree', 'conflict', 'argu', 'pushback', 'push back', 'tension', 'debate']],
  ['failed', ['fail', 'mistake', 'wrong', 'setback', 'weakness', 'regret']],
  ['leadership', ['lead', 'mentor', 'manage', 'ownership', 'initiative']],
  ['drives', ['drive', 'motivat', 'passion', ' why', 'love', 'enjoy', 'excite', 'interest', 'care about']],
  ['who', ['who', 'about', 'yourself', 'background', 'introduce', 'tell me about', 'your name', 'bio', 'cai', 'choi']],
];

export const TECH_WORDS = ' python java javascript typescript go golang rust c++ c# swift ruby scala sql kafka spark pyspark airflow dbt postgresql mysql mongodb redis elasticsearch snowflake dynamodb memcached rabbitmq aws cdk ecs fargate eks lambda s3 kinesis sagemaker terraform docker kubernetes linux pytorch deepspeed prometheus grafana opentelemetry langsmith elk three.js spline bm25 bge-large bge-large-en cohere pgvector rag vllm hyde spacy fastapi django flask graphql grpc node.js express socket.io websocket oauth jwt rbac bgp gobgp humaneval swe-bench openhands gpt-5.1 gpt-4o splink lsh parquet ci/cd cli react vite '
  .split(' ').reduce((o, w) => { if (w) o[w] = 1; return o; }, {});

export const ORG_WORDS = ' amazon amazon\'s aws\'s audi mars wpp groupm nexus northeastern franklin marshall okanagan '
  .split(' ').reduce((o, w) => { if (w) o[w] = 1; return o; }, {});

export const THINK = [
  'Preparing a thoughtful response…',
  'Searching through my experience…',
  'Pulling the details together…',
  'Checking my notes…',
];

/* A real conversation opens with a few inviting starters, not a wall of buttons.
   Everything else surfaces as contextual follow-ups after each answer. */
export const STARTERS = ['who', 'amazon', 'research', 'reach'];

/* Rotating input hints — signal "ask me anything" and nudge topics, no button wall. */
export const PLACEHOLDERS = [
  'Ask about the AWS scale-test lab…',
  'What did her coding-agent research find?…',
  "What's her tech stack?…",
  'Is she open to new-grad roles?…',
  'How do I reach Coco?…',
];

/* ============================================================
   Tech Stack graph data (categories + colors + tier weighting)
   Names must match the card chips above so tapping a chip finds its node.
   ============================================================ */
export const CLUSTERS = [
  { name: 'Languages', color: 0xc2b2ff, items: ['Python', 'Java', 'Go', 'Rust', 'C++', 'TypeScript', 'JavaScript', 'SQL', 'Scala', 'Swift', 'C#', 'R'] },
  { name: 'Backend & APIs', color: 0xffb0d0, items: ['Spring Boot', 'Node.js', 'Express', 'FastAPI', 'Flask', 'Django', 'REST', 'GraphQL', 'gRPC', 'Microservices', 'OAuth 2.0'] },
  { name: 'Data & streaming', color: 0x9ec0ff, items: ['Kafka', 'RabbitMQ', 'Spark', 'Airflow', 'dbt', 'Snowflake', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Elasticsearch', 'DynamoDB'] },
  { name: 'Cloud & infra', color: 0xd3b6ff, items: ['AWS', 'AWS CDK', 'ECS Fargate', 'EKS', 'Lambda', 'S3', 'Kinesis', 'Terraform', 'Docker', 'Kubernetes', 'BGP', 'CI/CD', 'Linux'] },
  { name: 'ML, agents & observability', color: 0xafcbff, items: ['PyTorch', 'DeepSpeed', 'SageMaker', 'pgvector', 'vLLM', 'OpenHands', 'LLM agents', 'OpenTelemetry', 'Grafana', 'Prometheus'] },
];
export const TIER1 = { Python: 1, Java: 1, Rust: 1, Go: 1, AWS: 1, Kafka: 1, Kubernetes: 1, Spark: 1, Snowflake: 1, PostgreSQL: 1, PyTorch: 1, 'AWS CDK': 1 };
export const TIER2 = { TypeScript: 1, 'C++': 1, 'Node.js': 1, 'Spring Boot': 1, GraphQL: 1, gRPC: 1, Redis: 1, MongoDB: 1, Airflow: 1, dbt: 1, Docker: 1, Terraform: 1, 'ECS Fargate': 1, BGP: 1, OpenHands: 1, 'LLM agents': 1, SageMaker: 1 };

/* Flat lookup for project detail routes (/work/:slug) */
export const PROJECTS = [...CARDS_LEFT, ...CARDS_RIGHT];
export function getProject(slug) {
  return PROJECTS.find((pr) => pr.slug === slug) || null;
}

/* ============================================================
   Case-study detail content (résumé-grounded)
   overview   — context + my role, in plain words
   approach   — the decisions that made the result (what I chose and why)
   highlights — the results (metric · label · one-line proof)
   stack      — grouped technologies (also feeds the 3D tech ring)
   ============================================================ */
export const DETAILS = {
  'aws-backbone': {
    role: 'Software Development Engineer Intern · AWS Global Backbone',
    period: 'Jun – Dec 2026',
    location: 'Santa Clara, CA',
    overview:
      `AWS's global backbone is the private network between AWS regions, and a traffic-engineering controller decides how traffic moves across it. New controller builds have to be tested at real scale before they ship. I turned a high-level proposal into the scale-testing framework for that controller — replay tooling in Rust, a BGP path-signaling emulator, and infrastructure as code that stands the whole lab up with one command. It is now built into every scale-test lab through the team's pipeline.`,
    /* "How it works": a reader-paced step diagram (components/StepDiagram.jsx).
       It replaces the Approach list and the 3D demo on this page; every step
       carries one of the decisions above, so nothing from the résumé is lost. */
    diagram: {
      title: 'How the scale-test lab simulates production scale, step by step',
      desc: 'One real test site runs with production state; replayers keep the inputs the rest of the network would send flowing; one peer site stands in for every remote site; two labs replay the same production hour to compare builds.',
      note: 'Simplified sketch with generic names — not AWS internals.',
      board: {
        w: 920,
        h: 504,
        groups: [{ id: 'lab', label: 'scale-test lab · minimal topology', x: 16, y: 14, w: 888, h: 476 }],
      },
      nodes: [
        { id: 'snap', t: 'Prod snapshots', s: 'every 20 s', at: [150, 372, 240, 62] },
        { id: 'demand', t: 'Demand replay', s: 'prod demand + traffic', ss: 'prod demand', at: [40, 232, 210, 66] },
        { id: 'remote', t: 'Remote-state replay', s: "remote sites' span info", ss: 'remote state', at: [282, 232, 226, 66] },
        { id: 'test', t: 'Test site', s: 'real controller · prod state', ss: 'real controller', at: [60, 60, 262, 76] },
        { id: 'peer', t: 'Peer site', s: 'stands in for every remote site', ss: 'all remote sites', at: [600, 60, 266, 76] },
        { id: 'paths', t: 'Path responder', s: 'answers as every tail end', ss: 'tail-end answers', at: [600, 232, 266, 66] },
        { id: 'cli', t: 'Replay CLI', s: 'Rust · what-if events', ss: 'Rust · what-ifs', at: [452, 372, 180, 62] },
        { id: 'diff', t: 'Build diff', s: 'baseline vs candidate', ss: 'baseline vs new', at: [680, 372, 196, 62] },
      ],
      edges: [
        ['snap', 'demand', 8], ['snap', 'remote', -6], ['demand', 'test', -6], ['remote', 'test', 10],
        ['cli', 'remote', -8], ['test', 'peer'], ['peer', 'paths'], ['paths', 'test', -26],
      ],
      steps: [
        { t: 'The lab at a glance', b: 'One real test site, one peer site standing in for the rest of the network, and replayers that keep production\u2019s inputs flowing, so a ~12-site lab behaves like ~490 sites without mocking core services. Step through it, or click any box.' },
        { t: 'Start from production state', b: 'The test site runs the real controller stack, loaded with state from a production snapshot (one every 20 s). For one tick it looks exactly like production.', n: ['snap', 'test'], focus: 'test', note: { at: 'snap', text: 'loaded into the test site' }, m: { v: '20 s', l: 'between production snapshots' } },
        { t: 'Then three inputs stop', b: 'After that first tick, nothing changes the demand, nobody answers the paths the test site signals, and the rest of the network\u2019s state stays frozen. A lab this small can\u2019t produce them, and mocking them drifts from the real code.', n: ['demand', 'remote', 'paths'], alert: ['demand', 'remote', 'paths'], focus: 'remote', note: { at: 'remote', text: 'demand · answers · remote state' }, m: { v: '~12', l: 'sites the lab could hold before' } },
        { t: 'Replay demand', b: 'A demand replayer feeds production\u2019s demand and traffic telemetry back in from the snapshots, so placements keep moving the way they did in production.', n: ['snap', 'demand', 'test'], e: ['snap>demand', 'demand>test'], focus: 'demand', note: { at: 'demand', text: 'demand keeps changing' } },
        { t: 'Replay the rest of the network', b: 'A remote-state replayer plays back every remote site\u2019s span information. The Rust CLI can also inject what-if events on top, like a span going down or losing capacity.', n: ['snap', 'remote', 'cli', 'test'], e: ['snap>remote', 'remote>test', 'cli>remote'], focus: 'remote', note: { at: 'remote', text: 'span down? one command' }, m: { v: '34', l: 'CRs of Rust replay tooling' } },
        { t: 'Answer as every tail end', b: 'The test site signals paths exactly as in production. One peer site receives them for every remote site, and a path responder answers as each tail end, returning path status and a /32 route through GoBGP.', n: ['test', 'peer', 'paths'], e: ['test>peer', 'peer>paths', 'paths>test'], focus: 'paths', note: { at: 'paths', text: '/32 route via GoBGP' }, m: { v: '40×', l: 'testable scale, ~12 → ~490 sites' } },
        { t: 'Prove it catches bugs', b: 'Two labs replay the same busy production hour, one on the baseline build and one on the candidate. Placements reacted the way production did, and both known regressions showed up: a write amplification (59K → 100K+ writes per 5 min) and a routing oscillation.', n: ['test', 'diff'], alert: ['diff'], focus: 'diff', note: { at: 'diff', text: 'same hour, two builds' }, m: { v: '2 / 2', l: 'known regressions caught' } },
        { t: 'Spin one up', b: 'One config file and one command stand the whole lab up, built by the team\u2019s pipeline, so any engineer can replay an incident hour or test a new build before it ships.', n: ['cli'], groups: ['lab'], focus: 'cli', note: { at: 'cli', text: 'one command · 6 min' }, m: { v: '6 min', l: 'to stand up a lab' } },
      ],
    },
    highlights: [
      { metric: '40×', label: 'testable scale · ~12 → ~490 sites', body: 'A scale-testing framework for the backbone traffic-engineering controller, now part of every scale-test lab via the team’s pipeline.' },
      { metric: '±5 ms', label: 'jitter over an 81-minute replay', body: 'Within 0.4% of production, replaying 20-second snapshots into a 4-node replicated store with single-writer batching.' },
      { metric: '150 / 151', label: 'replayed placements applied', body: 'After fixing a first-vs-last tie-breaking mismatch, stale paths and route withdrawals in an inherited GoBGP emulator.' },
      { metric: '2 / 2', label: 'known regressions caught', body: 'A write amplification (59K → 100K+ writes per 5 min) and a routing oscillation, found by replaying production hours on old vs. fixed builds.' },
      { metric: '6 min', label: 'one-command lab stand-up', body: 'Infrastructure as code with AWS CDK (TypeScript), Service Catalog and ECS Fargate, shipped through CI/CD.' },
    ],
    stack: [
      { group: 'Languages', items: ['Rust', 'TypeScript'] },
      { group: 'Networking', items: ['BGP', 'GoBGP'] },
      { group: 'Infrastructure', items: ['AWS CDK', 'ECS Fargate', 'Service Catalog', 'CI/CD'] },
      { group: 'Testing', items: ['Scale testing', 'Integration tests'] },
    ],
  },

  audi: {
    role: 'Data Engineer (full-time) · Connected Vehicle & Digital Services',
    period: 'Jan 2023 – Aug 2024',
    location: 'Beijing, China',
    overview:
      `Audi's connected-vehicle services run on telemetry streamed from cars in the field. On the Connected Vehicle & Digital Services team I built the ingestion and ETL for that data — Kafka streams from 20K+ IoT sensors, Spark and Airflow pipelines, and the Snowflake warehouse that 12 downstream teams relied on.`,
    approach: [
      { t: 'Scale the ingest path out', b: 'Horizontal sharding and round-robin load balancing across Spring Boot and Flask microservices tripled throughput and cut ingestion failures by 75%.' },
      { t: 'Move the heavy transforms into Spark', b: 'Tuned shuffle partitions and broadcast joins in Airflow + PySpark Structured Streaming jobs to replace Pandas / NumPy transforms, taking the nightly batch from 6h to 3.5h.' },
      { t: 'Model the warehouse', b: 'Designed the Snowflake warehouse with dbt, improving SQL performance by 60%.' },
      { t: 'Ship data like software', b: 'Terraform, Docker, Kubernetes and GitHub Actions CI/CD at 90% test coverage, working with PM, UX and 8 engineers under Agile.' },
    ],
    highlights: [
      { metric: '500+ GB/day', label: 'from 20K+ IoT sensors · 99.9% uptime', body: 'Kafka ingestion on Spring Boot / Flask microservices.' },
      { metric: '3×', label: 'ingestion throughput', body: 'Horizontal sharding and round-robin load balancing, with 75% fewer ingestion failures.' },
      { metric: '6h → 3.5h', label: 'nightly batch runtime (−42%)', body: 'Airflow + PySpark Structured Streaming over Kafka, serving 12 downstream teams.' },
      { metric: '~$2M/yr', label: 'retention impact', body: '15+ PySpark predictive-maintenance solutions associated with 25% higher customer retention (methodology available on request).' },
      { metric: '2 sprints', label: 'ahead of schedule', body: 'Infrastructure as code and CI/CD at 90% test coverage, shipped with PM, UX and 8 engineers.' },
    ],
    stack: [
      { group: 'Languages', items: ['Python', 'Java', 'SQL'] },
      { group: 'Streaming & ETL', items: ['Kafka', 'PySpark', 'Airflow'] },
      { group: 'Warehouse', items: ['Snowflake', 'dbt'] },
      { group: 'Infrastructure', items: ['Terraform', 'Docker', 'Kubernetes', 'GitHub Actions'] },
    ],
  },

  mars: {
    role: 'Software Engineer Intern · Digital Commerce APAC',
    period: 'Jun – Dec 2022',
    location: 'Hong Kong',
    overview:
      `An e-commerce backend for Mars's APAC digital commerce team: GraphQL APIs on AWS ECS / Fargate and a real-time messaging layer, built to stay fast and correct when traffic doubled.`,
    approach: [
      { t: 'Secure the API surface', b: 'Node.js / Express GraphQL with OAuth 2.0 / JWT authentication and role-based access control, containerized with Docker on ECS / Fargate with auto-scaling.' },
      { t: 'Rate-limit, then replay', b: 'Distributed rate limiting (token bucket and sliding window) plus event sourcing kept 10K concurrent WebSocket connections steady at 2× baseline peak.' },
      { t: 'Fix the query, then cache it', b: 'MongoDB geospatial and compound indexes, aggregation-pipeline tuning and schema changes, then a Redis cache at a 90% hit rate — search latency fell 65%.' },
    ],
    highlights: [
      { metric: '5,000+ DAU', label: 'at 99.9% uptime', body: 'An auto-scaling backend supporting $300K in Q3 revenue.' },
      { metric: '10K', label: 'concurrent connections', body: 'Socket.IO, Redis pub/sub and RabbitMQ at 2× baseline peak traffic.' },
      { metric: '−65%', label: 'search latency', body: 'MongoDB geospatial + compound indexes and a Redis cache at a 90% hit rate.' },
      { metric: '+30%', label: 'maintainability', body: 'Object-oriented design and separation of concerns, under Agile and Git.' },
    ],
    stack: [
      { group: 'Backend', items: ['Node.js', 'Express', 'GraphQL'] },
      { group: 'Real-time', items: ['Socket.IO', 'Redis', 'RabbitMQ'] },
      { group: 'Data', items: ['MongoDB'] },
      { group: 'Cloud & auth', items: ['Docker', 'ECS Fargate', 'OAuth 2.0', 'JWT'] },
    ],
  },

  wpp: {
    role: 'Data Platform Intern · GroupM Nexus',
    period: 'Jan – May 2022',
    location: 'Hong Kong',
    overview:
      `Ad conversion events have to reach third-party conversion APIs reliably, and the same person shows up under many identifiers. At GroupM Nexus I built the service connectors that delivered those events and the entity resolution that tied sessions together.`,
    approach: [
      { t: 'Design for partial failure', b: 'Go and Python connectors with retry, exponential backoff and partial-failure recovery sustained 99.95% delivery; a Kinesis Firehose fan-out landed Parquet on S3.' },
      { t: 'Block before you match', b: 'Deterministic key matching plus LSH blocking reduced candidate pairs from O(n²); a Fellegi-Sunter model in Splink scored what remained.' },
      { t: 'Respect consent', b: 'Matching ran under consent-gating rules, and still unified 92% of matchable sessions.' },
    ],
    highlights: [
      { metric: '500M+/day', label: 'events delivered', body: 'To third-party conversion APIs at 99.95% delivery.' },
      { metric: '80M', label: 'record identity graph', body: 'Entity resolution with deterministic keys, LSH blocking and a Fellegi-Sunter model (Splink).' },
      { metric: '92%', label: 'matchable sessions unified', body: 'Under consent-gating rules.' },
    ],
    stack: [
      { group: 'Languages', items: ['Go', 'Python'] },
      { group: 'Delivery', items: ['Kinesis Firehose', 'S3', 'Parquet'] },
      { group: 'Matching', items: ['Splink', 'LSH'] },
    ],
  },

  'coding-agents': {
    role: 'Research apprenticeship · Northeastern University',
    period: 'May – Dec 2025',
    location: 'Deciding What to Decide',
    overview:
      `Coding agents are usually graded on tasks that spell everything out. Real tickets don't. "Deciding What to Decide: Coding Agents That Know When to Ask" measured whether agents notice missing requirements and ask about them — and built a scaffold that does.`,
    approach: [
      { t: 'Measure asking, not just passing', b: 'Rewrote HumanEval problems with a requirements-engineering taxonomy and scored Communication and Good Question rates with an LLM judge.' },
      { t: 'Give agents someone to ask', b: 'Built an interactive evaluation on the OpenHands harness where a GPT-5.1 simulated user holds the full issue, run across 500 SWE-bench Verified tasks.' },
      { t: 'Separate intent from execution', b: 'Designed an uncertainty-aware multi-agent scaffold on OpenHands: an Intent Agent flags underspecification and queries a GPT-4o simulated user before work continues.' },
    ],
    highlights: [
      { metric: '60%+', label: 'of replies skipped asking', body: 'On rewritten HumanEval problems. Okanagan raised Communication and Good Question rates by 58 and 38 points.' },
      { metric: 'up to 74%', label: 'performance lift from interacting', body: 'Across 500 SWE-bench Verified tasks, agents struggled to spot missing information, but asking paid off.' },
      { metric: '9.28%', label: 'more asking on medium vs. easy tasks', body: 'The multi-agent scaffold scaled its questions with difficulty (2.43% single-agent) and closed the gap with fully specified runs.' },
    ],
    stack: [
      { group: 'Agents', items: ['OpenHands', 'LLM-as-judge'] },
      { group: 'Models', items: ['GPT-5.1', 'GPT-4o'] },
      { group: 'Benchmarks', items: ['HumanEval', 'SWE-bench Verified'] },
      { group: 'Language', items: ['Python'] },
    ],
  },

  'rag-news': {
    role: 'Project · Northeastern University',
    period: 'Oct 2024 – Apr 2025',
    location: 'Retrieval-augmented generation',
    overview:
      `A real-time news summarization platform built on retrieval-augmented generation over 50K+ articles — hybrid retrieval, a fine-tuned embedding model and full LLM observability, built end to end.`,
    approach: [
      { t: 'Combine lexical and dense retrieval', b: 'BM25 plus bge-large embeddings in pgvector on AWS RDS, re-ranked with Cohere Rerank v3.' },
      { t: 'Fine-tune the embedder', b: 'Contrastive learning on 120K pairs with distributed data-parallel PyTorch / DeepSpeed on SageMaker (4× A10G); HyDE and spaCy NER strengthened the queries.' },
      { t: 'Watch quality and cost together', b: 'Prometheus / Grafana, OpenTelemetry, LangSmith traces and the ELK stack at a 99.95% SLA (30-day rolling), with token budgeting and vLLM inference batching.' },
    ],
    highlights: [
      { metric: '+35%', label: 'retrieval nDCG@10', body: 'Hybrid BM25 + dense retrieval with Cohere Rerank v3.' },
      { metric: '92%', label: 'answer faithfulness', body: 'On 2K+ evaluation queries.' },
      { metric: '12h → 4h', label: 'training time (−67%)', body: 'Fine-tuning bge-large-en, with a 15% accuracy lift.' },
      { metric: '−$8K/mo', label: 'compute cost', body: 'Token optimization and vLLM inference batching.' },
    ],
    stack: [
      { group: 'Retrieval', items: ['BM25', 'bge-large', 'pgvector', 'Cohere Rerank'] },
      { group: 'Training', items: ['PyTorch', 'DeepSpeed', 'SageMaker'] },
      { group: 'Serving & observability', items: ['vLLM', 'Prometheus', 'Grafana', 'OpenTelemetry', 'LangSmith'] },
    ],
  },
};

export function getDetail(slug) {
  return DETAILS[slug] || null;
}

/* wrap-around previous / next project for the case-study footer nav */
export function prevNextProject(slug) {
  const i = PROJECTS.findIndex((p) => p.slug === slug);
  if (i < 0) return { prev: null, next: null };
  const n = PROJECTS.length;
  return { prev: PROJECTS[(i - 1 + n) % n], next: PROJECTS[(i + 1) % n] };
}
