#!/usr/bin/env python3
"""
Generator for:
1. src/constants/roadmap55ProjectsData.ts (55 projects across Micro, Core, Production, Elite)
2. src/constants/careerRolesData.ts (8 career tracks)
3. src/constants/openSkillsDirectory.ts (12 groups with unlocked skills)
"""

import json
import os

# ==========================================
# 1. 55 PORTFOLIO PROJECTS
# ==========================================

MICRO_PROJECTS = [
    ("proj-micro-1", "CLI Habit & Task Tracker with Rich/Typer", "Productivity & CLI", "Beginner",
     "Terminal-based habit tracking tool with ANSI color formatting, SQLite persistence, and streak calculations.",
     "Functional CLI tool executable with 'python -m tracker' that tracks daily task completion.",
     ["Python", "Typer", "Rich", "SQLite"], ["Python", "SQL", "CLI Applications"], 4, 60),

    ("proj-micro-2", "Markdown to HTML Static Site Generator", "Web & Tooling", "Beginner",
     "Custom static site generator that parses frontmatter YAML and converts markdown files into styled HTML.",
     "Lightweight generator building static blog pages with templates and syntax highlighting.",
     ["Python", "Jinja2", "Markdown", "HTML/CSS"], ["Python", "Technical Writing"], 6, 60),

    ("proj-micro-3", "Git Commit History Visualizer", "Developer Tooling", "Beginner",
     "Inspects local Git repositories and plots daily commit distributions and author metrics in terminal.",
     "CLI utility that outputs ASCII git contribution heatmaps and commit velocity metrics.",
     ["Python", "GitPython", "Rich"], ["Git", "Linux"], 4, 50),

    ("proj-micro-4", "Personal Portfolio Site with Responsive CSS", "Web & Branding", "Beginner",
     "Modern responsive portfolio site with dark-mode aesthetic, project showcases, and contact form.",
     "Hosted personal portfolio live on GitHub Pages or Vercel with clean Lighthouse scores.",
     ["HTML5", "CSS3", "JavaScript"], ["Portfolio", "Technical Communication"], 8, 75),

    ("proj-micro-5", "Multi-format File Converter (CSV, JSON, Parquet)", "Data Engineering", "Beginner",
     "High-throughput CLI tool converting datasets between CSV, JSON, and Apache Parquet formats.",
     "Fast conversion tool with schema inference and memory efficiency diagnostics.",
     ["Python", "Pandas", "PyArrow", "DuckDB"], ["Data Engineering", "Parquet"], 5, 60),

    ("proj-micro-6", "SQLite Expense Tracker with SQL Views", "Databases & SQL", "Beginner",
     "Financial transaction logger with automated category aggregation views and monthly budget reports.",
     "Clean SQLite schema with triggers, indexing, and aggregate reporting views.",
     ["SQL", "SQLite", "Python"], ["SQL", "Databases"], 6, 65),

    ("proj-micro-7", "Async Web Scraper with Rate Limiting & BeautifulSoup", "Web Scraping", "Beginner",
     "Asynchronous web scraper with token bucket rate limiting, robots.txt compliance, and retry logic.",
     "Resilient scraper extracting structured articles or product listings into JSON.",
     ["Python", "httpx", "BeautifulSoup4", "asyncio"], ["Python", "Web Scraping"], 6, 70),

    ("proj-micro-8", "Linear Regression Scratch Estimator with Gradient Descent", "Machine Learning", "Intermediate",
     "Pure Python and NumPy implementation of multivariate linear regression with MSE loss and gradient descent.",
     "Class implementing fit, predict, score, and loss-curve visualization matching scikit-learn API.",
     ["Python", "NumPy", "Matplotlib"], ["Machine Learning", "Mathematics"], 6, 75),

    ("proj-micro-9", "Logistic Regression Binary Classifier with Decision Boundary Plot", "Machine Learning", "Intermediate",
     "Binary classification from scratch using sigmoid activation, binary cross-entropy loss, and L2 regularization.",
     "Interactive plot showing decision boundary separation across 2D synthetic features.",
     ["Python", "NumPy", "Matplotlib"], ["Machine Learning", "Mathematics"], 6, 75),

    ("proj-micro-10", "K-Means Clustering Visualizer with Matplotlib", "Machine Learning", "Intermediate",
     "Unsupervised K-Means clustering algorithm built from scratch with animated centroid convergence steps.",
     "Step-by-step matplotlib animation illustrating Lloyd's algorithm and Voronoi tessellation.",
     ["Python", "NumPy", "Matplotlib"], ["Machine Learning", "Data Visualization"], 5, 70),

    ("proj-micro-11", "Interactive EDA Streamlit App for Kaggle Datasets", "Data Analytics", "Beginner",
     "Web application that accepts uploaded CSV/Parquet files and automatically generates interactive profiling reports.",
     "Live Streamlit dashboard rendering missing value heatmaps, distributions, and correlation matrices.",
     ["Python", "Streamlit", "Pandas", "Seaborn"], ["EDA", "Data Visualization"], 6, 65),

    ("proj-micro-12", "Automated Weather Notification CLI with OpenWeather API", "APIs & Automation", "Beginner",
     "Command-line weather utility that calls OpenWeatherMap REST API and sends desktop notifications.",
     "Robust script handling API keys, network errors, JSON deserialization, and OS notifications.",
     ["Python", "requests", "pydantic"], ["APIs", "Python"], 4, 50),

    ("proj-micro-13", "Micro-FastAPI Service with Pydantic Validation & Swagger", "Backend Engineering", "Beginner",
     "REST API service with strict request/response schema validation, dependency injection, and Swagger docs.",
     "Working FastAPI server with automated interactive documentation and custom exception handlers.",
     ["Python", "FastAPI", "Pydantic", "Uvicorn"], ["FastAPI", "REST APIs"], 5, 65),

    ("proj-micro-14", "Dockerized Flask App with Multi-stage Build", "DevOps & Containers", "Beginner",
     "Lightweight Flask web application packaged using multi-stage Dockerfile achieving minimal image footprint (<80MB).",
     "Production container configuration with non-root security user and healthcheck directive.",
     ["Docker", "Flask", "Linux"], ["Docker", "DevOps"], 5, 60),

    ("proj-micro-15", "Redis Caching Layer Demonstration", "Backend Engineering", "Intermediate",
     "FastAPI endpoint caching expensive database query results in Redis with TTL expiration and cache invalidation.",
     "Benchmark report showing latency drop from 250ms to 4ms with Redis caching.",
     ["Python", "Redis", "FastAPI"], ["Redis", "Caching"], 5, 65),

    ("proj-micro-16", "Simple Sentiment Analysis Classifier with TF-IDF & Naive Bayes", "Natural Language Processing", "Beginner",
     "Text classification pipeline parsing customer reviews, extracting n-grams, and classifying sentiment.",
     "Scikit-learn pipeline achieving >88% F1-score with confusion matrix and classification report.",
     ["Python", "scikit-learn", "nltk"], ["NLP", "Machine Learning"], 5, 60),

    ("proj-micro-17", "Document Question-Answering Script with OpenAI Embeddings", "Generative AI", "Beginner",
     "Semantic search script that indexes PDF text chunks with text-embedding-3-small and answers queries.",
     "Python script calculating cosine similarity over embeddings and querying LLM for concise answers.",
     ["Python", "OpenAI SDK", "NumPy"], ["LLMs", "Embeddings"], 5, 70),

    ("proj-micro-18", "Two-Tower Semantic Search over Local Documents", "Search & Retrieval", "Intermediate",
     "Embedding-based search engine comparing user queries against local markdown notes using sentence-transformers.",
     "Fast top-k retrieval utility returning relevant excerpts with similarity confidence scores.",
     ["Python", "sentence-transformers", "ChromaDB"], ["Vector Search", "Embeddings"], 6, 75),

    ("proj-micro-19", "Single-Agent Tool User with Function Calling", "AI Agents", "Intermediate",
     "LLM agent that dynamically executes mathematical calculations, web lookups, and time conversions.",
     "Working agent loop parsing tool calls, executing Python functions, and synthesizing final answers.",
     ["Python", "OpenAI API", "Pydantic"], ["AI Agents", "Function Calling"], 6, 75),

    ("proj-micro-20", "MCP Echo & System Health Server", "Model Context Protocol", "Intermediate",
     "Standard Model Context Protocol server exposing CPU usage, disk space, and memory metrics to Claude/Gemini.",
     "Compliant MCP server communicating over stdio transport and tested with MCP Inspector.",
     ["TypeScript/Python", "FastMCP", "psutil"], ["MCP", "Systems Engineering"], 6, 75),

    ("proj-micro-21", "PyTorch Multi-layer Perceptron on MNIST from Scratch", "Deep Learning", "Intermediate",
     "Feedforward neural network trained on MNIST handwritten digits without high-level abstractions.",
     "Training loop demonstrating loss reduction, validation accuracy (>97%), and confusion matrix.",
     ["PyTorch", "torchvision", "Matplotlib"], ["Deep Learning", "PyTorch"], 6, 70),

    ("proj-micro-22", "OpenCV Face and Object Detection Script", "Computer Vision", "Beginner",
     "Computer vision pipeline detecting faces and key bounding boxes in webcam feed or static images.",
     "Script rendering labeled bounding boxes with real-time FPS counter.",
     ["Python", "OpenCV"], ["Computer Vision"], 4, 55),

    ("proj-micro-23", "Audio Transcription Utility with Whisper", "Audio AI", "Beginner",
     "Local CLI tool using OpenAI's open-source Whisper model to transcribe audio files into SRT subtitles.",
     "CLI that transcribes MP3/WAV files with timestamps and speaker segments.",
     ["Python", "whisper", "ffmpeg"], ["Audio AI", "Whisper"], 5, 65),

    ("proj-micro-24", "Experiment Tracker with MLflow Tracking UI", "MLOps", "Intermediate",
     "Trains multiple scikit-learn models, logging parameters, metrics (ROC-AUC), and model artifacts to local MLflow.",
     "Comparative experiment dashboard in MLflow UI showing hyperparameter tuning curves.",
     ["Python", "MLflow", "scikit-learn"], ["MLOps", "MLflow"], 5, 70),

    ("proj-micro-25", "CI/CD GitHub Actions Pipeline for Python Package", "DevOps & CI/CD", "Beginner",
     "Automated workflow testing Python package on multiple Python versions (3.10, 3.11, 3.12) with Ruff and Pytest.",
     "Green CI badge on GitHub repo with automated linting, typechecking, and test reports.",
     ["GitHub Actions", "YAML", "Pytest", "Ruff"], ["CI/CD", "DevOps"], 4, 60),
]

CORE_PROJECTS = [
    ("proj-core-1", "Modern Data Stack: dbt + DuckDB + Evidence.dev Analytics Platform", "Analytics Engineering", "Intermediate",
     "End-to-end analytics platform ingesting raw parquet, building dimensional models with dbt, and publishing reports.",
     "Automated pipeline with star schema, data tests, and code-driven reactive markdown dashboard.",
     ["dbt-duckdb", "DuckDB", "Evidence.dev", "Parquet"], ["dbt", "Analytics Engineering", "SQL"], 25, 175),

    ("proj-core-2", "End-to-End E-Commerce Customer Churn Prediction & Survival Analysis", "Machine Learning", "Intermediate",
     "Predictive ML pipeline calculating customer churn risk and survival probabilities using lifelines and LightGBM.",
     "Production pipeline with leakage prevention, SHAP explainability plots, and expected customer lifetime value.",
     ["Python", "LightGBM", "lifelines", "SHAP", "scikit-learn"], ["Machine Learning", "Feature Engineering"], 30, 180),

    ("proj-core-3", "High-Throughput RESTful Machine Learning Inference API with FastAPI & Celery", "Backend & ML", "Advanced",
     "Asynchronous prediction service decoupling incoming HTTP requests from heavy ML inference via Redis/Celery queue.",
     "High-throughput microservice handling 500+ concurrent requests with task ID polling and status tracking.",
     ["FastAPI", "Celery", "Redis", "Docker", "PyTorch"], ["FastAPI", "Backend", "MLOps"], 35, 200),

    ("proj-core-4", "Production RAG System with Hybrid Search (BM25 + Dense) & Cross-Encoder Reranking", "Generative AI", "Advanced",
     "Retrieval-Augmented Generation system combining lexical BM25 and dense vector search with cross-encoder reranking.",
     "Enterprise document search with hallucination checks, grounded citations, and Ragas evaluation scores (>0.85).",
     ["Python", "Qdrant/Chroma", "sentence-transformers", "OpenAI SDK", "Ragas"], ["RAG", "LLMs", "Vector Search"], 35, 200),

    ("proj-core-5", "Autonomous Multi-Agent Research Assistant with LangGraph & Human-in-the-Loop", "AI Agents", "Advanced",
     "Stateful multi-agent system where Planner, Researcher, and Editor agents collaborate to author comprehensive reports.",
     "LangGraph workflow with cyclic state transitions, web search tool integration, and human approval pause nodes.",
     ["LangGraph", "LangChain", "Tavily API", "Pydantic"], ["AI Agents", "LangGraph"], 30, 190),

    ("proj-core-6", "Full-Featured Model Context Protocol (MCP) Server for Database & Tool Integration", "Model Context Protocol", "Intermediate",
     "Production-ready MCP server exposing PostgreSQL/DuckDB query execution, schema introspection, and data export.",
     "Fully tested MCP server compatible with Claude Desktop and Cursor with granular read/write permission scopes.",
     ["TypeScript/Python", "FastMCP", "PostgreSQL", "DuckDB"], ["MCP", "Databases", "APIs"], 25, 175),

    ("proj-core-7", "Full-Stack Computer Vision Inspection System with YOLO & Streamlit Dashboard", "Computer Vision", "Intermediate",
     "Object detection application detecting manufacturing defects or retail inventory items with live video streams.",
     "Interactive web dashboard with real-time bounding boxes, confidence threshold sliders, and defect summary counts.",
     ["YOLOv8", "OpenCV", "Streamlit", "PyTorch"], ["Computer Vision", "Deep Learning"], 30, 180),

    ("proj-core-8", "Streaming Data Pipeline with Kafka, Faust/Spark Streaming, and TimescaleDB", "Data Engineering", "Advanced",
     "Real-time event streaming pipeline processing synthetic financial market ticks or IoT sensor telemetry.",
     "End-to-end streaming architecture with message deduplication, tumbling window aggregations, and Grafana dashboard.",
     ["Apache Kafka", "PySpark Streaming", "TimescaleDB", "Docker Compose"], ["Kafka", "Data Engineering", "Streaming"], 35, 200),

    ("proj-core-9", "Fine-Tuned Domain LLM with LoRA/QLoRA on Medical/Technical Corpus", "Generative AI", "Advanced",
     "Parameter-efficient fine-tuning of Llama 3 or Mistral 7B on domain-specific question-answering dataset using PEFT/TRL.",
     "Quantized GGUF/AWQ model weights with benchmark evaluation comparing base vs fine-tuned perplexity and accuracy.",
     ["PyTorch", "Hugging Face TRL", "PEFT", "BitsAndBytes"], ["Fine-Tuning", "LLMs"], 35, 200),

    ("proj-core-10", "MLOps Automated Training & Deployment Pipeline with MLflow & Docker Compose", "MLOps", "Intermediate",
     "End-to-end continuous training pipeline that triggers retraining on data drift, registers model, and serves via BentoML.",
     "Reproducible repository with DVC data tracking, MLflow model registry, and automated smoke test deployments.",
     ["MLflow", "DVC", "BentoML", "Docker Compose"], ["MLOps", "DevOps"], 30, 185),

    ("proj-core-11", "Audio Diarization & Intelligent Meeting Minutes Summarizer with Whisper & LLM", "Multimodal AI", "Intermediate",
     "Audio pipeline performing speaker diarization with pyannote.audio, transcribing via Whisper, and generating structured minutes.",
     "Application outputting speaker-labeled transcripts, action item checklists, and executive summaries from MP3 recordings.",
     ["pyannote.audio", "Whisper", "OpenAI/Claude API", "Python"], ["Audio AI", "LLMs"], 25, 170),

    ("proj-core-12", "Vector Database Benchmarking Suite comparing Chroma, Qdrant, and pgvector", "AI Platform", "Intermediate",
     "Performance benchmarking harness measuring indexing time, query latency (p50/p95/p99), and recall@k across vector stores.",
     "Comprehensive technical benchmark report with interactive Plotly charts across 100k+ embedding vectors.",
     ["pgvector", "Qdrant", "ChromaDB", "Plotly", "Python"], ["Vector Databases", "Benchmarking"], 25, 175),

    ("proj-core-13", "Causal Impact & A/B Experimentation Engine for Pricing Elasticity", "Causal Inference", "Advanced",
     "Synthetic control and difference-in-differences analysis measuring true revenue impact of product pricing adjustments.",
     "Jupyter notebook case study with causal graphs (DAGs), propensity score matching, and sensitivity analysis.",
     ["DoWhy", "CausalImpact", "Statsmodels", "Seaborn"], ["Causal Inference", "Statistics"], 28, 180),

    ("proj-core-14", "Real-Time Model Drift & Observability Dashboard with Evidently & Prometheus", "MLOps", "Intermediate",
     "Monitoring service detecting covariate shift and prediction drift on live production ML traffic, triggering alerts.",
     "Live Grafana dashboard backed by Prometheus displaying PSI metrics, data drift alerts, and Kolmogorov-Smirnov p-values.",
     ["Evidently AI", "Prometheus", "Grafana", "FastAPI"], ["Monitoring", "MLOps"], 30, 185),

    ("proj-core-15", "Production Recommendation Engine with Two-Tower Retrieval & Matrix Factorization", "Recommender Systems", "Advanced",
     "Candidate generation and ranking pipeline recommending movies or articles to users using implicit feedback.",
     "Two-stage recommendation architecture with approximate nearest neighbor (ANN) retrieval and ranking model.",
     ["Implicit", "LightFM", "FAISS", "Python"], ["Recommender Systems", "Machine Learning"], 32, 190),
]

PRODUCTION_PROJECTS = [
    ("proj-prod-1", "Enterprise Multimodal Knowledge Retrieval Engine with Citations & Table Extraction", "Generative AI", "Advanced",
     "Production knowledge base indexing complex PDFs containing embedded tables, diagrams, and scanned text.",
     "Scalable retrieval platform with layout-aware chunking, OCR fallback, cross-encoder reranking, and citation links.",
     ["Unstructured", "Qdrant", "FastAPI", "React", "Docker"], ["RAG", "Computer Vision", "Backend"], 70, 400),

    ("proj-prod-2", "Distributed Lakehouse Architecture with Apache Iceberg, PySpark, and Trino", "Data Engineering", "Expert",
     "Enterprise-grade Lakehouse storage layer on object storage featuring ACID transactions, schema evolution, and time-travel.",
     "Production Lakehouse processing 10M+ rows with partition pruning, compaction jobs, and sub-second Trino SQL queries.",
     ["Apache Iceberg", "PySpark", "Trino", "MinIO / S3"], ["Data Engineering", "Big Data", "Lakehouse"], 80, 450),

    ("proj-prod-3", "Multi-Tenant AI Agent Orchestration Platform with Tool Permission Guardrails", "AI Agents", "Expert",
     "Enterprise platform allowing teams to create, deploy, and monitor custom autonomous agents with strict RBAC.",
     "Full-stack agent orchestration backend with sandbox code execution, token limits, and audit logs.",
     ["LangGraph", "FastAPI", "PostgreSQL", "Docker", "Next.js"], ["AI Agents", "System Architecture", "Security"], 75, 420),

    ("proj-prod-4", "End-to-End MLOps Platform with Feast Feature Store, MLflow, and Kubernetes", "MLOps & Cloud", "Expert",
     "Complete MLOps infrastructure featuring centralized feature definitions, point-in-time joins, and K8s model serving.",
     "Kubernetes (k3s/Kind) deployment with Helm charts, automated drift retraining triggers, and blue-green rollouts.",
     ["Feast", "MLflow", "Kubernetes", "Helm", "Terraform"], ["MLOps", "Kubernetes", "Cloud"], 85, 480),

    ("proj-prod-5", "Real-Time Fraud Detection Engine with Kafka, Redis, and XGBoost Classifier", "Machine Learning & Streaming", "Expert",
     "Sub-15ms fraud detection pipeline evaluating financial credit card transactions in real-time stream.",
     "Low-latency streaming architecture with feature aggregation in Redis, Kafka pipeline, and containerized model.",
     ["Apache Kafka", "Redis", "XGBoost", "FastAPI", "Docker"], ["Streaming", "Machine Learning", "System Design"], 70, 400),

    ("proj-prod-6", "Automated Code Review & Security Audit Agent using AST & LLM Multi-Pass Analysis", "Developer Tools", "Advanced",
     "GitHub App that intercepts pull requests, performs static AST analysis, and applies LLM verification for security flaws.",
     "Production webhook service delivering formatted markdown review comments directly on GitHub PR diffs.",
     ["Python", "Tree-sitter", "Claude/GPT-4 API", "GitHub API"], ["AI Agents", "Software Engineering", "Security"], 65, 380),

    ("proj-prod-7", "High-Performance LLM Serving Gateway with Semantic Cache, Fallbacks & Token Metering", "LLMOps & Infra", "Expert",
     "Enterprise gateway routing LLM requests across OpenAI, Anthropic, and local vLLM instances with semantic caching.",
     "Fast reverse-proxy delivering 40% cost reduction via embedding cache, automatic model failovers, and per-user quotas.",
     ["Rust/Go/FastAPI", "Redis", "pgvector", "Prometheus"], ["LLMOps", "Backend", "Observability"], 75, 420),

    ("proj-prod-8", "Medical Imaging Diagnostic Assistant with U-Net Segmentation & Explainability (Grad-CAM)", "Deep Learning & Vision", "Expert",
     "Clinical assistant segmenting lung lesions or tumors from CT/MRI scans with uncertainty estimation and heatmap attribution.",
     "Validated deep learning pipeline with Dice coefficient >0.88, Grad-CAM attention overlays, and DICOM parser.",
     ["PyTorch", "MONAI", "U-Net", "OpenCV", "Streamlit"], ["Computer Vision", "Deep Learning", "Healthcare AI"], 80, 450),

    ("proj-prod-9", "Automated Financial News Event Extraction & Market Sentiment Knowledge Graph", "NLP & Knowledge Graphs", "Advanced",
     "Information extraction system processing thousands of financial articles, extracting entities, relations, and sentiment.",
     "Neo4j graph database storing company-event relationships with Cypher query interface and timeline analysis.",
     ["Neo4j", "spaCy", "Transformers", "FastAPI", "Plotly"], ["Knowledge Graphs", "NLP", "Finance"], 70, 390),

    ("proj-prod-10", "Distributed Deep Learning Training Pipeline with PyTorch DDP & Ray Train", "AI Platform", "Expert",
     "Scalable training harness orchestrating multi-node, multi-GPU training jobs with gradient checkpointing and ZeRO-DP.",
     "Benchmarked distributed training setup showing linear scaling efficiency across multiple GPUs.",
     ["PyTorch DDP", "Ray Train", "DeepSpeed", "Weights & Biases"], ["Deep Learning", "Distributed Systems"], 75, 420),
]

ELITE_PROJECTS = [
    ("proj-elite-1", "Sovereign Local AI Assistant: Fully Offline Multimodal Agent with Local LLM & Voice", "Autonomous Systems", "Expert",
     "Completely air-gapped, sovereign personal AI assistant running locally on hardware with voice input, local LLM, and tools.",
     "Zero-cloud autonomous system with whisper.cpp voice transcription, llama.cpp quantized inference, and local tool execution.",
     ["llama.cpp", "whisper.cpp", "FastAPI", "SQLite", "Python"], ["Local AI", "System Architecture", "Edge AI"], 150, 850),

    ("proj-elite-2", "Autonomous Software Engineer: Multi-Agent System Capable of Bug Fixing & PR Generation", "Autonomous AI Agents", "Expert",
     "Complex multi-agent harness that accepts GitHub issue URLs, reproduces errors in isolated docker containers, and drafts fixes.",
     "Autonomous SWE system achieving measurable benchmark pass rate on SWE-bench Lite with automated regression testing.",
     ["LangGraph", "Docker SDK", "Tree-sitter", "GitPython", "LLMs"], ["AI Agents", "Software Engineering", "Autonomous Systems"], 180, 950),

    ("proj-elite-3", "Production Enterprise Search & RAG Appliance with Custom Fine-Tuned Embedding Model", "Enterprise AI & Search", "Expert",
     "Full-scale enterprise search appliance featuring custom Matryoshka embeddings fine-tuned on corporate documents with hard negatives.",
     "Turnkey search platform indexing 1M+ documents with sub-50ms latency, personalized reranking, and SOC2 audit trails.",
     ["sentence-transformers", "Qdrant", "Elasticsearch", "FastAPI", "React"], ["RAG", "Embeddings", "System Architecture"], 160, 900),

    ("proj-elite-4", "Real-Time Video Analytics Pipeline at Scale with DeepStream, TensorRT & Kafka", "Computer Vision & Edge", "Expert",
     "High-throughput edge-to-cloud computer vision pipeline processing 16+ simultaneous 1080p RTSP camera streams.",
     "Optimized TensorRT inference engine running on edge hardware with Kafka event streaming and centralized Grafana metrics.",
     ["NVIDIA DeepStream", "TensorRT", "Kafka", "Python/C++", "Docker"], ["Computer Vision", "Streaming", "Edge AI"], 170, 920),

    ("proj-elite-5", "Research Reproduction: Implementing & Benchmarking a Recent NeurIPS/ICLR Paper with Ablations", "AI Research", "Expert",
     "Meticulous reproduction of a breakthrough AI research paper from scratch with comprehensive ablation studies and public preprint.",
     "Published open-source reproduction repository with automated seed verification, WandB benchmark logs, and technical paper report.",
     ["PyTorch", "Weights & Biases", "LaTeX", "ArXiv Tools"], ["AI Research", "Deep Learning", "Technical Writing"], 200, 1000),
]

ALL_55_RAW = MICRO_PROJECTS + CORE_PROJECTS + PRODUCTION_PROJECTS + ELITE_PROJECTS

def format_project(proj_tuple, tier):
    p_id, title, cat, diff, desc, outcome, stack, skills, hours, xp = proj_tuple
    checklist = [
        {"id": f"{p_id}-c1", "title": "System Architecture & Requirements Document"},
        {"id": f"{p_id}-c2", "title": "Core Implementation & Algorithm Logic"},
        {"id": f"{p_id}-c3", "title": "Unit Tests & Integration Test Suite"},
        {"id": f"{p_id}-c4", "title": "Production README, Architecture Diagram & Demo"}
    ]
    return {
        "id": p_id,
        "title": title,
        "tier": tier,
        "category": cat,
        "difficulty": diff,
        "description": desc,
        "expectedOutcome": outcome,
        "suggestedStack": stack,
        "linkedSkills": skills,
        "checklist": checklist,
        "xpReward": xp,
        "estimatedHours": hours,
        "status": "not_started",
        "isCompleted": False,
        "githubUrl": None,
        "liveDemoUrl": None,
        "documentationUrl": None,
        "architectureDiagram": None,
        "evidenceNotes": None,
        "completedAt": None,
        "createdAt": "2026-01-01T00:00:00.000Z",
        "updatedAt": "2026-01-01T00:00:00.000Z"
    }

ALL_55_PROCESSED = []
for p in MICRO_PROJECTS:
    ALL_55_PROCESSED.append(format_project(p, "Micro"))
for p in CORE_PROJECTS:
    ALL_55_PROCESSED.append(format_project(p, "Core"))
for p in PRODUCTION_PROJECTS:
    ALL_55_PROCESSED.append(format_project(p, "Production"))
for p in ELITE_PROJECTS:
    ALL_55_PROCESSED.append(format_project(p, "Elite"))

# ==========================================
# 2. 8 CAREER ROLE TRACKS
# ==========================================

CAREER_ROLES = [
    {
        "id": "role-data-analyst",
        "title": "Data Analyst",
        "description": "Extracts insights from structured datasets, creates executive BI dashboards, and models business funnels.",
        "icon": "📊",
        "color": "#38BDF8",
        "marketDemand": "High",
        "primaryFocus": "SQL, Business Intelligence, Data Storytelling, Product Funnels",
        "isTarget": False,
        "requiredSkills": ["SQL", "Spreadsheets", "Tableau/Power BI", "EDA", "Statistics"],
        "recommendedStages": [0, 1, 2],
        "recommendedProjects": ["proj-micro-6", "proj-micro-11", "proj-core-1"],
        "interviewTopics": ["Advanced SQL Window Functions", "Cohort Retention", "Metric Decomposition", "Executive Presentations"],
        "readinessRubric": [
            {"level": "Getting Started", "minPercentage": 0, "description": "Learning SQL aggregations and spreadsheet fundamentals."},
            {"level": "Developing", "minPercentage": 25, "description": "Writing complex multi-table joins, CTEs, and basic Power BI dashboards."},
            {"level": "Progressing", "minPercentage": 55, "description": "Building full dbt models, funnel analyses, and executive summaries."},
            {"level": "Well Prepared", "minPercentage": 80, "description": "Portfolio of 4+ production dashboards and end-to-end case studies."}
        ]
    },
    {
        "id": "role-analytics-engineer",
        "title": "Analytics Engineer",
        "description": "Bridges data engineering and analysis by building robust dbt transformation pipelines and semantic data models.",
        "icon": "🧱",
        "color": "#2DD4BF",
        "marketDemand": "Very High",
        "primaryFocus": "dbt, SQL, Dimensional Modeling, Data Quality, Lineage",
        "isTarget": False,
        "requiredSkills": ["dbt", "SQL", "DuckDB/Snowflake", "Git", "Dimensional Modeling"],
        "recommendedStages": [1, 2, 5],
        "recommendedProjects": ["proj-micro-5", "proj-core-1", "proj-prod-2"],
        "interviewTopics": ["Star vs Snowflake Schemas", "dbt Incremental Models", "Data Lineage & Testing", "CI/CD for Data"],
        "readinessRubric": [
            {"level": "Getting Started", "minPercentage": 0, "description": "Familiar with relational schemas and basic SQL transformations."},
            {"level": "Developing", "minPercentage": 25, "description": "Building modular dbt models with generic schema tests."},
            {"level": "Progressing", "minPercentage": 55, "description": "Implementing incremental models, Jinja macros, and snapshot tables."},
            {"level": "Well Prepared", "minPercentage": 80, "description": "Production dbt project with documentation, CI checks, and semantic layer."}
        ]
    },
    {
        "id": "role-data-scientist",
        "title": "Data Scientist",
        "description": "Combines statistical hypothesis testing, machine learning algorithms, and domain expertise to solve complex problems.",
        "icon": "🔬",
        "color": "#A78BFA",
        "marketDemand": "High",
        "primaryFocus": "Classical ML, A/B Testing, Feature Engineering, Explainability",
        "isTarget": False,
        "requiredSkills": ["Python", "Pandas", "scikit-learn", "Statistics", "A/B Testing", "SHAP"],
        "recommendedStages": [1, 2, 3],
        "recommendedProjects": ["proj-micro-8", "proj-core-2", "proj-core-13"],
        "interviewTopics": ["Bias-Variance Trade-off", "Experiment Design & P-Values", "Feature Importance", "Cross-Validation"],
        "readinessRubric": [
            {"level": "Getting Started", "minPercentage": 0, "description": "Understanding linear regression and basic scikit-learn models."},
            {"level": "Developing", "minPercentage": 25, "description": "Building leakage-free pipelines and gradient boosting models."},
            {"level": "Progressing", "minPercentage": 55, "description": "Executing A/B tests with sample-size calculations and SHAP analyses."},
            {"level": "Well Prepared", "minPercentage": 80, "description": "Demonstrated causal inference models, survival analyses, and deployed ML APIs."}
        ]
    },
    {
        "id": "role-data-engineer",
        "title": "Data Engineer",
        "description": "Architects resilient, scalable data pipelines, streaming infrastructure, and enterprise Lakehouse repositories.",
        "icon": "🏗️",
        "color": "#F59E0B",
        "marketDemand": "Critical",
        "primaryFocus": "Spark, Kafka, Airflow, SQL, Data Architecture, Storage Formats",
        "isTarget": False,
        "requiredSkills": ["Python", "SQL", "Apache Spark", "Apache Kafka", "Airflow", "Docker"],
        "recommendedStages": [1, 5],
        "recommendedProjects": ["proj-micro-5", "proj-core-8", "proj-prod-2"],
        "interviewTopics": ["Spark Shuffles & Partitioning", "Kafka Consumer Offsets", "Idempotent DAGs", "Lakehouse ACID Guarantees"],
        "readinessRubric": [
            {"level": "Getting Started", "minPercentage": 0, "description": "Writing basic ETL scripts with SQLAlchemy and PostgreSQL."},
            {"level": "Developing", "minPercentage": 25, "description": "Orchestrating scheduled pipelines with Airflow DAGs."},
            {"level": "Progressing", "minPercentage": 55, "description": "Building PySpark jobs and Kafka streaming consumer groups."},
            {"level": "Well Prepared", "minPercentage": 80, "description": "Distributed Lakehouse with Iceberg, PySpark, and Trino query engine."}
        ]
    },
    {
        "id": "role-ml-engineer",
        "title": "Machine Learning Engineer",
        "description": "Transforms ML models into low-latency, scalable production software deployed across cloud and edge hardware.",
        "icon": "🤖",
        "color": "#F43F5E",
        "marketDemand": "Critical",
        "primaryFocus": "Model Serving, PyTorch, FastAPI, Optimization, MLOps",
        "isTarget": False,
        "requiredSkills": ["Python", "PyTorch", "FastAPI", "Docker", "MLflow", "Model Optimization"],
        "recommendedStages": [1, 3, 4, 7],
        "recommendedProjects": ["proj-core-3", "proj-core-10", "proj-prod-5"],
        "interviewTopics": ["ML System Design", "Low-Latency Serving", "Quantization & ONNX", "Feature Stores"],
        "readinessRubric": [
            {"level": "Getting Started", "minPercentage": 0, "description": "Training PyTorch neural nets and deploying simple Flask endpoints."},
            {"level": "Developing", "minPercentage": 25, "description": "Packaging FastAPI services with Celery async queues and Docker."},
            {"level": "Progressing", "minPercentage": 55, "description": "Automating MLflow tracking, model registries, and ONNX exports."},
            {"level": "Well Prepared", "minPercentage": 80, "description": "High-throughput ML system with sub-15ms latency and full CI/CD deployment."}
        ]
    },
    {
        "id": "role-genai-engineer",
        "title": "LLM / GenAI Engineer",
        "description": "Architects production RAG systems, autonomous AI agents, and Model Context Protocol (MCP) ecosystems.",
        "icon": "⚡",
        "color": "#EC4899",
        "marketDemand": "Extreme",
        "primaryFocus": "RAG, Agents, LangGraph, MCP, Prompt Security, Fine-tuning",
        "isTarget": False,
        "requiredSkills": ["Python", "LangGraph", "Vector Databases", "MCP", "OpenAI/Claude API", "LoRA"],
        "recommendedStages": [1, 5, 6],
        "recommendedProjects": ["proj-core-4", "proj-core-5", "proj-core-6", "proj-prod-1"],
        "interviewTopics": ["Hybrid RAG Architectures", "Cyclic Agent State Management", "MCP Transport Protocols", "Prompt Injection Defense"],
        "readinessRubric": [
            {"level": "Getting Started", "minPercentage": 0, "description": "Calling LLM APIs with structured Pydantic outputs."},
            {"level": "Developing", "minPercentage": 25, "description": "Building vector search RAG systems with dense embeddings."},
            {"level": "Progressing", "minPercentage": 55, "description": "Constructing multi-agent LangGraph workflows and MCP servers."},
            {"level": "Well Prepared", "minPercentage": 80, "description": "Enterprise multimodal RAG, LoRA fine-tuning, and automated evals."}
        ]
    },
    {
        "id": "role-mlops-engineer",
        "title": "MLOps Engineer",
        "description": "Builds robust infrastructure for model tracking, CI/CD, Kubernetes orchestration, and continuous observability.",
        "icon": "🔄",
        "color": "#06B6D4",
        "marketDemand": "Very High",
        "primaryFocus": "Kubernetes, MLflow, Monitoring, CI/CD, Terraform, Drift",
        "isTarget": False,
        "requiredSkills": ["Docker", "Kubernetes", "MLflow", "Terraform", "Prometheus/Grafana", "CI/CD"],
        "recommendedStages": [1, 5, 7],
        "recommendedProjects": ["proj-core-10", "proj-core-14", "proj-prod-4"],
        "interviewTopics": ["Data Drift Detection", "Kubernetes GPU Scheduling", "Blue-Green Model Deployments", "Infrastructure as Code"],
        "readinessRubric": [
            {"level": "Getting Started", "minPercentage": 0, "description": "Containerizing Python applications with Docker and GitHub Actions."},
            {"level": "Developing", "minPercentage": 25, "description": "Tracking experiments with MLflow and setting up DVC versioning."},
            {"level": "Progressing", "minPercentage": 55, "description": "Deploying Evidently AI monitoring and Prometheus dashboards."},
            {"level": "Well Prepared", "minPercentage": 80, "description": "Kubernetes-orchestrated MLOps platform with automated drift retraining."}
        ]
    },
    {
        "id": "role-ai-researcher",
        "title": "AI Research Engineer",
        "description": "Conducts empirical research, reproduces frontier conference papers, and explores mechanistic interpretability.",
        "icon": "🔮",
        "color": "#8B5CF6",
        "marketDemand": "High",
        "primaryFocus": "Deep Learning Math, Paper Reproduction, Ablation Studies, Safety",
        "isTarget": False,
        "requiredSkills": ["PyTorch", "Linear Algebra", "Calculus", "Paper Reading", "Distributed Training"],
        "recommendedStages": [1, 4, 6, 8],
        "recommendedProjects": ["proj-core-9", "proj-prod-10", "proj-elite-5"],
        "interviewTopics": ["Attention Circuit Derivation", "Loss Landscapes & Optimization", "Mechanistic Interpretability", "Ablation Protocols"],
        "readinessRubric": [
            {"level": "Getting Started", "minPercentage": 0, "description": "Reading arXiv papers and understanding core mathematical foundations."},
            {"level": "Developing", "minPercentage": 25, "description": "Implementing baseline deep learning architectures from scratch in PyTorch."},
            {"level": "Progressing", "minPercentage": 55, "description": "Executing formal ablation studies and documenting reproducibility logs."},
            {"level": "Well Prepared", "minPercentage": 80, "description": "Full paper reproduction with public codebase, benchmark logs, and technical writeup."}
        ]
    }
]

# ==========================================
# 3. 12-GROUP OPEN SKILL DIRECTORY
# ==========================================

SKILL_GROUPS = [
    "Programming",
    "Computer Science",
    "Mathematics and Statistics",
    "Data Science",
    "Machine Learning",
    "Deep Learning",
    "Generative AI",
    "Engineering",
    "Production AI",
    "Research",
    "Career",
    "Fitness and Personal Development"
]

OPEN_SKILLS = [
    # Programming
    {"id": "skill-prog-python", "name": "Python", "groupName": "Programming", "icon": "🐍", "color": "#38BDF8", "description": "Core language for data science, machine learning, and high-performance backend systems."},
    {"id": "skill-prog-c", "name": "C", "groupName": "Programming", "icon": "⚙️", "color": "#94A3B8", "description": "Low-level systems programming, memory management, and hardware interfacing."},
    {"id": "skill-prog-cpp", "name": "C++", "groupName": "Programming", "icon": "⚡", "color": "#60A5FA", "description": "High-performance compute, graphics, game engines, and CUDA acceleration."},
    {"id": "skill-prog-java", "name": "Java", "groupName": "Programming", "icon": "☕", "color": "#F97316", "description": "Enterprise software engineering, Spring microservices, and Apache Big Data ecosystem."},
    {"id": "skill-prog-js", "name": "JavaScript", "groupName": "Programming", "icon": "📜", "color": "#FACC15", "description": "Web client interactivity, Node.js runtimes, and event-driven architectures."},
    {"id": "skill-prog-ts", "name": "TypeScript", "groupName": "Programming", "icon": "🔷", "color": "#3B82F6", "description": "Type-safe JavaScript for production frontends, full-stack applications, and MCP servers."},
    {"id": "skill-prog-r", "name": "R", "groupName": "Programming", "icon": "📈", "color": "#2563EB", "description": "Statistical computing, bioinformatics, and academic data visualization."},
    {"id": "skill-prog-sql", "name": "SQL", "groupName": "Programming", "icon": "🗄️", "color": "#06B6D4", "description": "Declarative relational data querying, aggregation, window functions, and analytics."},

    # Computer Science
    {"id": "skill-cs-dsa", "name": "DSA", "groupName": "Computer Science", "icon": "🧩", "color": "#A78BFA", "description": "Data structures and algorithms: arrays, trees, graphs, heaps, and dynamic programming."},
    {"id": "skill-cs-os", "name": "OS", "groupName": "Computer Science", "icon": "💻", "color": "#818CF8", "description": "Operating system internals: processes, threads, virtual memory, and filesystems."},
    {"id": "skill-cs-networks", "name": "Networks", "groupName": "Computer Science", "icon": "🌐", "color": "#38BDF8", "description": "Computer networks: TCP/IP, DNS, HTTP/HTTPS, TLS, WebSockets, and OSI layers."},
    {"id": "skill-cs-dbms", "name": "DBMS", "groupName": "Computer Science", "icon": "🗃️", "color": "#2DD4BF", "description": "Database management systems: ACID transactions, indexing, MVCC, and query optimization."},
    {"id": "skill-cs-oop", "name": "OOP", "groupName": "Computer Science", "icon": "🧱", "color": "#34D399", "description": "Object-oriented programming: encapsulation, polymorphism, inheritance, and design patterns."},
    {"id": "skill-cs-swe", "name": "Software Engineering", "groupName": "Computer Science", "icon": "🏛️", "color": "#F59E0B", "description": "Clean code architecture, SOLID principles, testing, and continuous refactoring."},
    {"id": "skill-cs-sysdesign", "name": "System Design", "groupName": "Computer Science", "icon": "🗺️", "color": "#F43F5E", "description": "Large-scale distributed systems, load balancing, caching, sharding, and fault tolerance."},

    # Mathematics and Statistics
    {"id": "skill-math-linalg", "name": "Linear Algebra", "groupName": "Mathematics and Statistics", "icon": "📐", "color": "#60A5FA", "description": "Vectors, matrices, eigenvalues, eigenvectors, and singular value decomposition."},
    {"id": "skill-math-calc", "name": "Calculus", "groupName": "Mathematics and Statistics", "icon": "∫", "color": "#818CF8", "description": "Multivariate calculus, partial derivatives, gradients, and optimization surfaces."},
    {"id": "skill-math-prob", "name": "Probability", "groupName": "Mathematics and Statistics", "icon": "🎲", "color": "#A78BFA", "description": "Probability theory, conditional probability, Bayes theorem, and distributions."},
    {"id": "skill-math-stats", "name": "Statistics", "groupName": "Mathematics and Statistics", "icon": "📊", "color": "#C084FC", "description": "Inferential statistics, hypothesis testing, p-values, and confidence intervals."},
    {"id": "skill-math-opt", "name": "Optimisation", "groupName": "Mathematics and Statistics", "icon": "🎯", "color": "#F472B6", "description": "Convex optimization, gradient descent variants, learning rate schedules, and loss functions."},
    {"id": "skill-math-exp", "name": "Experimental Design", "groupName": "Mathematics and Statistics", "icon": "🧪", "color": "#FB7185", "description": "Randomized controlled trials, A/B testing design, power analysis, and sample sizing."},

    # Data Science
    {"id": "skill-ds-numpy", "name": "NumPy", "groupName": "Data Science", "icon": "🔢", "color": "#38BDF8", "description": "High-performance multidimensional arrays, vectorization, and mathematical broadcasting."},
    {"id": "skill-ds-pandas", "name": "Pandas", "groupName": "Data Science", "icon": "🐼", "color": "#2DD4BF", "description": "Tabular data manipulation, time-series resampling, pivot tables, and data cleaning."},
    {"id": "skill-ds-polars", "name": "Polars", "groupName": "Data Science", "icon": "⚡", "color": "#34D399", "description": "Blazing-fast multi-threaded columnar DataFrames written in Rust."},
    {"id": "skill-ds-eda", "name": "EDA", "groupName": "Data Science", "icon": "🔍", "color": "#FBBF24", "description": "Exploratory data analysis, outlier detection, distribution analysis, and data profiling."},
    {"id": "skill-ds-bi", "name": "BI", "groupName": "Data Science", "icon": "📊", "color": "#F97316", "description": "Business intelligence, executive reporting, KPI tracking, and semantic modeling."},
    {"id": "skill-ds-dataviz", "name": "Data Visualisation", "groupName": "Data Science", "icon": "📈", "color": "#EF4444", "description": "Interactive data storytelling using Matplotlib, Seaborn, Plotly, and Streamlit."},
    {"id": "skill-ds-analyticseng", "name": "Analytics Engineering", "groupName": "Data Science", "icon": "🧱", "color": "#EC4899", "description": "Dimensional modeling, dbt transformation pipelines, and data quality testing."},

    # Machine Learning
    {"id": "skill-ml-supervised", "name": "Supervised Learning", "groupName": "Machine Learning", "icon": "🎯", "color": "#38BDF8", "description": "Regression and classification models: linear, logistic, decision trees, and ensembles."},
    {"id": "skill-ml-unsupervised", "name": "Unsupervised Learning", "groupName": "Machine Learning", "icon": "🌌", "color": "#818CF8", "description": "Clustering (K-Means, DBSCAN), dimensionality reduction (PCA, t-SNE), and anomaly detection."},
    {"id": "skill-ml-feateng", "name": "Feature Engineering", "groupName": "Machine Learning", "icon": "⚙️", "color": "#A78BFA", "description": "Feature transformations, encodings, interactions, scaling, and leakage-safe pipelines."},
    {"id": "skill-ml-modeleval", "name": "Model Evaluation", "groupName": "Machine Learning", "icon": "⚖️", "color": "#C084FC", "description": "Cross-validation, ROC-AUC, PR curves, calibration, and hyperparameter tuning with Optuna."},
    {"id": "skill-ml-explain", "name": "Explainability", "groupName": "Machine Learning", "icon": "💡", "color": "#F472B6", "description": "Model interpretation using SHAP, LIME, partial dependence plots, and fairness metrics."},
    {"id": "skill-ml-recsys", "name": "Recommender Systems", "groupName": "Machine Learning", "icon": "🎪", "color": "#FB7185", "description": "Collaborative filtering, matrix factorization, two-tower retrieval, and ranking algorithms."},
    {"id": "skill-ml-causal", "name": "Causal Inference", "groupName": "Machine Learning", "icon": "🔬", "color": "#F59E0B", "description": "Estimating true causal effects, DAGs, propensity matching, and difference-in-differences."},

    # Deep Learning
    {"id": "skill-dl-nn", "name": "Neural Networks", "groupName": "Deep Learning", "icon": "🧠", "color": "#38BDF8", "description": "Perceptrons, backpropagation, activation functions, regularizations, and loss surfaces."},
    {"id": "skill-dl-pytorch", "name": "PyTorch", "groupName": "Deep Learning", "icon": "🔥", "color": "#F97316", "description": "Deep learning framework: autograd, nn.Module, DataLoaders, and training loops."},
    {"id": "skill-dl-cnns", "name": "CNNs", "groupName": "Deep Learning", "icon": "🖼️", "color": "#2DD4BF", "description": "Convolutional architectures: ResNet, ConvNeXt, feature maps, and transfer learning."},
    {"id": "skill-dl-transformers", "name": "Transformers", "groupName": "Deep Learning", "icon": "🤖", "color": "#A78BFA", "description": "Self-attention, multi-head attention, positional encodings, and encoder-decoder designs."},
    {"id": "skill-dl-cv", "name": "Computer Vision", "groupName": "Deep Learning", "icon": "👁️", "color": "#EC4899", "description": "Object detection (YOLO), semantic segmentation (U-Net), OCR, and OpenCV image processing."},
    {"id": "skill-dl-audio", "name": "Audio AI", "groupName": "Deep Learning", "icon": "🎙️", "color": "#8B5CF6", "description": "Speech recognition with Whisper, text-to-speech, audio spectrograms, and speaker diarization."},
    {"id": "skill-dl-multimodal", "name": "Multimodal AI", "groupName": "Deep Learning", "icon": "🌌", "color": "#06B6D4", "description": "Joint image-text representations, CLIP, SigLIP, and vision-language model prompting."},

    # Generative AI
    {"id": "skill-genai-llms", "name": "LLMs", "groupName": "Generative AI", "icon": "🤖", "color": "#EC4899", "description": "Large language models: pretraining objectives, context windows, and commercial/open-source APIs."},
    {"id": "skill-genai-prompt", "name": "Prompt Engineering", "groupName": "Generative AI", "icon": "✍️", "color": "#F43F5E", "description": "System directives, few-shot prompting, chain-of-thought, structured JSON, and jailbreak defense."},
    {"id": "skill-genai-rag", "name": "RAG", "groupName": "Generative AI", "icon": "📚", "color": "#38BDF8", "description": "Retrieval-augmented generation: document parsing, chunking, dense/sparse retrieval, and citations."},
    {"id": "skill-genai-embeddings", "name": "Embeddings", "groupName": "Generative AI", "icon": "🧭", "color": "#818CF8", "description": "Dense vector representations, text-embedding models, semantic similarity, and dimensionality."},
    {"id": "skill-genai-vectorsearch", "name": "Vector Search", "groupName": "Generative AI", "icon": "🔍", "color": "#A78BFA", "description": "Approximate nearest neighbors, HNSW indexing, pgvector, Qdrant, and ChromaDB."},
    {"id": "skill-genai-reranking", "name": "Reranking", "groupName": "Generative AI", "icon": "🎯", "color": "#C084FC", "description": "Cross-encoder scoring, Colbert, and semantic relevance re-ordering over top-k candidates."},
    {"id": "skill-genai-finetuning", "name": "Fine-tuning", "groupName": "Generative AI", "icon": "🎛️", "color": "#F59E0B", "description": "Supervised instruction tuning, parameter-efficient LoRA/QLoRA, and DPO alignment."},
    {"id": "skill-genai-agents", "name": "Agents", "groupName": "Generative AI", "icon": "🕵️", "color": "#10B981", "description": "Autonomous agents: planning, tools, memory, reflection, and LangGraph cyclic workflows."},
    {"id": "skill-genai-mcp", "name": "MCP", "groupName": "Generative AI", "icon": "🔌", "color": "#06B6D4", "description": "Model Context Protocol: exposing tools, databases, and resources safely to AI clients."},
    {"id": "skill-genai-eval", "name": "Evaluation", "groupName": "Generative AI", "icon": "⚖️", "color": "#E11D48", "description": "Evaluating generative systems: golden datasets, Ragas, faithfulness, and LLM-as-a-judge."},

    # Engineering
    {"id": "skill-eng-fastapi", "name": "FastAPI", "groupName": "Engineering", "icon": "⚡", "color": "#2DD4BF", "description": "Modern, fast Python web framework with automatic OpenAPI docs and async support."},
    {"id": "skill-eng-flask", "name": "Flask", "groupName": "Engineering", "icon": "🧪", "color": "#94A3B8", "description": "Lightweight WSGI Python web microframework for microservices and utilities."},
    {"id": "skill-eng-django", "name": "Django", "groupName": "Engineering", "icon": "🎸", "color": "#10B981", "description": "Batteries-included web framework with built-in ORM, admin panel, and auth."},
    {"id": "skill-eng-rest", "name": "REST APIs", "groupName": "Engineering", "icon": "🌐", "color": "#38BDF8", "description": "RESTful API design conventions, status codes, pagination, versioning, and idempotency."},
    {"id": "skill-eng-docker", "name": "Docker", "groupName": "Engineering", "icon": "🐳", "color": "#60A5FA", "description": "Container virtualization, multi-stage Dockerfiles, Docker Compose, and image hardening."},
    {"id": "skill-eng-databases", "name": "Databases", "groupName": "Engineering", "icon": "🗄️", "color": "#818CF8", "description": "PostgreSQL, DuckDB, Redis, connection pooling, and ORMs (SQLAlchemy, Prisma)."},
    {"id": "skill-eng-backend", "name": "Backend", "groupName": "Engineering", "icon": "⚙️", "color": "#F59E0B", "description": "Service architecture, background workers (Celery), message queues, and caching."},
    {"id": "skill-eng-dataeng", "name": "Data Engineering", "groupName": "Engineering", "icon": "🏗️", "color": "#F97316", "description": "Data pipelines, ETL/ELT, schema evolution, and cloud object storage integrations."},
    {"id": "skill-eng-kafka", "name": "Kafka", "groupName": "Engineering", "icon": "🌊", "color": "#EF4444", "description": "Distributed event streaming platform, topics, partitions, and consumer groups."},
    {"id": "skill-eng-spark", "name": "Spark", "groupName": "Engineering", "icon": "🌪️", "color": "#E11D48", "description": "Unified analytics engine for large-scale distributed data processing and Spark SQL."},

    # Production AI
    {"id": "skill-prodai-mlops", "name": "MLOps", "groupName": "Production AI", "icon": "🔄", "color": "#06B6D4", "description": "End-to-end lifecycle management, model versioning, reproducibility, and deployment."},
    {"id": "skill-prodai-llmops", "name": "LLMOps", "groupName": "Production AI", "icon": "🔭", "color": "#38BDF8", "description": "Prompt registries, token cost optimization, semantic caching, and model routing."},
    {"id": "skill-prodai-mlflow", "name": "MLflow", "groupName": "Production AI", "icon": "📊", "color": "#60A5FA", "description": "Experiment tracking, model registry, artifact storage, and model deployment."},
    {"id": "skill-prodai-cicd", "name": "CI/CD", "groupName": "Production AI", "icon": "🚀", "color": "#34D399", "description": "Automated testing, linting, packaging, and deployment pipelines with GitHub Actions."},
    {"id": "skill-prodai-cloud", "name": "Cloud", "groupName": "Production AI", "icon": "☁️", "color": "#FBBF24", "description": "Cloud infrastructure (AWS/GCP), IAM, compute instances, object storage, and serverless."},
    {"id": "skill-prodai-monitoring", "name": "Monitoring", "groupName": "Production AI", "icon": "📈", "color": "#F97316", "description": "Prometheus, Grafana, OpenTelemetry, and data/concept drift detection with Evidently."},
    {"id": "skill-prodai-k8s", "name": "Kubernetes", "groupName": "Production AI", "icon": "☸️", "color": "#3B82F6", "description": "Container orchestration, Helm charts, scaling, and GPU workload scheduling."},
    {"id": "skill-prodai-serving", "name": "Model Serving", "groupName": "Production AI", "icon": "⚡", "color": "#EC4899", "description": "High-throughput inference with BentoML, TorchServe, vLLM, and NVIDIA Triton."},
    {"id": "skill-prodai-respai", "name": "Responsible AI", "groupName": "Production AI", "icon": "⚖️", "color": "#8B5CF6", "description": "Algorithmic fairness, bias mitigation, privacy, PII protection, and AI governance."},

    # Research
    {"id": "skill-res-paperreading", "name": "Paper Reading", "groupName": "Research", "icon": "📑", "color": "#38BDF8", "description": "Critical analysis of research papers, abstracts, methodology, and empirical claims."},
    {"id": "skill-res-repro", "name": "Reproduction", "groupName": "Research", "icon": "🔬", "color": "#818CF8", "description": "Replicating published scientific results from scratch with open-source code."},
    {"id": "skill-res-benchmarking", "name": "Benchmarking", "groupName": "Research", "icon": "⏱️", "color": "#A78BFA", "description": "Standardized benchmark evaluations, baseline comparisons, and statistical significance."},
    {"id": "skill-res-ablation", "name": "Ablation", "groupName": "Research", "icon": "✂️", "color": "#C084FC", "description": "Designing controlled experiments isolating the impact of individual model components."},
    {"id": "skill-res-writing", "name": "Research Writing", "groupName": "Research", "icon": "✍️", "color": "#F472B6", "description": "Technical writing for academic preprints, blogs, and conference submissions."},
    {"id": "skill-res-advai", "name": "Advanced AI", "groupName": "Research", "icon": "🔮", "color": "#FB7185", "description": "Mechanistic interpretability, activation probing, AI alignment, and synthetic data."},

    # Career
    {"id": "skill-car-resume", "name": "Resume", "groupName": "Career", "icon": "📄", "color": "#38BDF8", "description": "ATS-compliant engineering resumes highlighting quantified business metrics and impact."},
    {"id": "skill-car-portfolio", "name": "Portfolio", "groupName": "Career", "icon": "💼", "color": "#2DD4BF", "description": "Professional web portfolio with interactive demos, GitHub links, and architecture docs."},
    {"id": "skill-car-interview", "name": "Interview Preparation", "groupName": "Career", "icon": "🎯", "color": "#34D399", "description": "Coding rounds, SQL live queries, ML system design, and behavioural STAR answers."},
    {"id": "skill-car-networking", "name": "Networking", "groupName": "Career", "icon": "🤝", "color": "#FBBF24", "description": "Professional outreach, warm referrals, open-source community engagement, and conferences."},
    {"id": "skill-car-comm", "name": "Technical Communication", "groupName": "Career", "icon": "📢", "color": "#F97316", "description": "Explaining complex technical concepts clearly to both technical and executive audiences."},

    # Fitness and Personal Development
    {"id": "skill-fit-strength", "name": "Strength", "groupName": "Fitness and Personal Development", "icon": "⚔️", "color": "#F43F5E", "description": "Compound barbell training, progressive overload, neuromuscular recruitment, and power."},
    {"id": "skill-fit-endurance", "name": "Endurance", "groupName": "Fitness and Personal Development", "icon": "🛡️", "color": "#38BDF8", "description": "Aerobic conditioning, mitochondrial density, VO2 max, and muscular stamina."},
    {"id": "skill-fit-running", "name": "Running", "groupName": "Fitness and Personal Development", "icon": "🏃", "color": "#2DD4BF", "description": "Zone 2 base building, tempo pacing, cadence optimization, and recovery runs."},
    {"id": "skill-fit-mobility", "name": "Mobility", "groupName": "Fitness and Personal Development", "icon": "🤸", "color": "#34D399", "description": "Joint mobility, active flexibility, postural alignment, and injury prevention."},
    {"id": "skill-fit-nutrition", "name": "Nutrition", "groupName": "Fitness and Personal Development", "icon": "🥗", "color": "#FBBF24", "description": "Macronutrient balancing, evidence-based supplementation, hydration, and meal timing."},
    {"id": "skill-fit-skincare", "name": "Skincare", "groupName": "Fitness and Personal Development", "icon": "✨", "color": "#EC4899", "description": "Dermatologist-backed AM/PM skincare regimens, SPF protection, and barrier health."},
    {"id": "skill-fit-grooming", "name": "Grooming", "groupName": "Fitness and Personal Development", "icon": "✂️", "color": "#8B5CF6", "description": "Haircare, beard grooming, oral hygiene, and professional aesthetics."},
    {"id": "skill-fit-discipline", "name": "Discipline", "groupName": "Fitness and Personal Development", "icon": "⚡", "color": "#F59E0B", "description": "Consistent daily habits, emotional regulation, deep work endurance, and perseverance."}
]

# Write Projects File
with open("src/constants/roadmap55ProjectsData.ts", "w") as f:
    f.write("""/**
 * SYSTEM — 55 Portfolio Projects across 4 Tiers (Micro, Core, Production, Elite)
 * All projects are 100% unlocked from Day 1. Zero Korean / Hangul characters.
 */

import type { PortfolioProjectRecord } from '../types/roadmap10Stages.ts';

export const ALL_55_PROJECTS: PortfolioProjectRecord[] = """)
    f.write(json.dumps(ALL_55_PROCESSED, indent=2))
    f.write(""";

export const MICRO_PROJECTS = ALL_55_PROJECTS.filter((p) => p.tier === 'Micro');
export const CORE_PROJECTS = ALL_55_PROJECTS.filter((p) => p.tier === 'Core');
export const PRODUCTION_PROJECTS = ALL_55_PROJECTS.filter((p) => p.tier === 'Production');
export const ELITE_PROJECTS = ALL_55_PROJECTS.filter((p) => p.tier === 'Elite');
""")

# Write Career Roles File
with open("src/constants/careerRolesData.ts", "w") as f:
    f.write("""/**
 * SYSTEM — 8 Career Role Tracks with Unlocked Informational Readiness
 * No locked statuses. 100% English Solo Leveling HUD terminology.
 */

import type { CareerRoleRecord } from '../types/roadmap10Stages.ts';

export const CAREER_ROLES_DATA: CareerRoleRecord[] = """)
    f.write(json.dumps(CAREER_ROLES, indent=2))
    f.write(""";
""")

# Write Open Skills Directory File
formatted_skills = []
for s in OPEN_SKILLS:
    formatted_skills.append({
        "id": s["id"],
        "name": s["name"],
        "groupName": s["groupName"],
        "description": s["description"],
        "icon": s["icon"],
        "color": s["color"],
        "isActive": False,
        "isFavorite": False,
        "status": "not_started",
        "practiceSessionsCount": 0,
        "totalFocusMinutes": 0,
        "earnedXp": 0,
        "relatedTopicIds": [],
        "relatedSkillIds": [],
        "personalNotes": None
    })

with open("src/constants/openSkillsDirectory.ts", "w") as f:
    f.write("""/**
 * SYSTEM — 12-Group Open Skill Directory
 * All skills are 100% unlocked immediately from Day 1. Zero prerequisite gates.
 */

import type { OpenSkillRecord, SkillGroupName } from '../types/roadmap10Stages.ts';

export const SKILL_GROUPS: SkillGroupName[] = """)
    f.write(json.dumps(SKILL_GROUPS, indent=2))
    f.write(""";

export const OPEN_SKILLS_DIRECTORY: OpenSkillRecord[] = """)
    f.write(json.dumps(formatted_skills, indent=2))
    f.write(""";
""")

print("Successfully compiled roadmap55ProjectsData.ts, careerRolesData.ts, and openSkillsDirectory.ts!")
