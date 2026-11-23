/**
 * SYSTEM — Career Track Archetypes & Progression Rubrics
 *
 * All 8 primary career tracks completely unlocked with comprehensive
 * interview topics, project recommendations, and readiness rubrics.
 *
 * 100% in English with Solo Leveling HUD terminology.
 * Zero Korean / Hangul characters. Zero placeholders.
 */

export interface CareerReadinessLevel {
  level: 'Getting Started' | 'Developing' | 'Progressing' | 'Well Prepared';
  minPercentage: number;
  description: string;
}

export interface CareerRoleItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  marketDemand: string;
  primaryFocus: string;
  isTarget: boolean;
  requiredSkills: string[];
  recommendedStages: number[];
  recommendedProjects: string[];
  interviewTopics: string[];
  readinessRubric: CareerReadinessLevel[];
}

export const CAREER_ROLES_DATA: CareerRoleItem[] = [
  {
    "id": "role-data-analyst",
    "title": "Data Analyst",
    "description": "Extract actionable business insights from structured datasets, design executive KPI dashboards, and communicate quantitative trends to leadership with high impact.",
    "icon": "bar-chart",
    "color": "#38bdf8",
    "marketDemand": "High",
    "primaryFocus": "Business Intelligence, Advanced SQL Analytics, Exploratory Data Analysis, and KPI Storytelling",
    "requiredSkills": [
      "SQL",
      "Python",
      "Pandas",
      "EDA",
      "BI",
      "Data Visualisation",
      "Statistics",
      "Technical Communication"
    ],
    "recommendedStages": [
      1,
      2,
      3
    ],
    "recommendedProjects": [
      "proj-micro-2",
      "proj-micro-6",
      "proj-micro-7",
      "proj-micro-12",
      "proj-core-1"
    ],
    "interviewTopics": [
      "Advanced SQL: Window Functions, CTEs, and Complex Grouping Sets",
      "Product & Business Metrics: LTV, CAC, Churn, and Cohort Retention",
      "A/B Testing: Hypothesis Formulation, Sample Size Calculation, and Statistical Power",
      "Data Cleaning & Anomaly Detection: Missing Value Handling and Outlier Treatment",
      "Executive Dashboard Design Principles: Visual Hierarchy and Action-Oriented Reporting"
    ],
    "readinessRubric": [
      {
        "level": "Getting Started",
        "minPercentage": 0,
        "description": "Hunter Rank E: Basic understanding of SQL queries, spreadsheet functions, and core business metrics."
      },
      {
        "level": "Developing",
        "minPercentage": 25,
        "description": "Hunter Rank D: Capable of writing multi-table SQL joins, cleaning datasets in Pandas, and creating standard charts."
      },
      {
        "level": "Progressing",
        "minPercentage": 50,
        "description": "Hunter Rank B: Proficient with window functions, cohort retention models, statistical significance tests, and interactive dashboards."
      },
      {
        "level": "Well Prepared",
        "minPercentage": 75,
        "description": "Hunter Rank S: Fully battle-ready for senior analytics interviews, executive strategy reviews, and automated BI pipeline development."
      }
    ],
    "isTarget": false
  },
  {
    "id": "role-analytics-engineer",
    "title": "Analytics Engineer",
    "description": "Bridge the gap between raw data engineering and business analysis by building clean, tested, documented, and modular data models using modern data stack tooling.",
    "icon": "git-branch",
    "color": "#818cf8",
    "marketDemand": "Very High",
    "primaryFocus": "Dimensional Data Modeling, dbt Transformations, Semantic Layers, Data Quality Testing, and Analytics CI/CD",
    "requiredSkills": [
      "SQL",
      "Analytics Engineering",
      "Data Engineering",
      "Databases",
      "Python",
      "Docker",
      "CI/CD"
    ],
    "recommendedStages": [
      2,
      3,
      4
    ],
    "recommendedProjects": [
      "proj-micro-7",
      "proj-micro-21",
      "proj-core-2",
      "proj-core-12",
      "proj-prod-8"
    ],
    "interviewTopics": [
      "Dimensional Modeling: Kimball Star Schema vs Inmon Normalized Architecture",
      "dbt Best Practices: Staging/Intermediate/Marts Layers, Incremental Models, and Tests",
      "Cloud Data Warehouses: Snowflake vs BigQuery Clustering, Partitioning, and Cost Optimization",
      "Data Quality Frameworks: Automated Invariant Testing and Anomaly Alerting",
      "Version Control & CI/CD for Analytics: Branch Protection and Slim CI Runs"
    ],
    "readinessRubric": [
      {
        "level": "Getting Started",
        "minPercentage": 0,
        "description": "Hunter Rank E: Foundational SQL literacy, understanding of table schemas, and basic version control concepts."
      },
      {
        "level": "Developing",
        "minPercentage": 25,
        "description": "Hunter Rank D: Familiarity with dbt models, ref() macros, schema.yml test assertions, and dimensional modeling basics."
      },
      {
        "level": "Progressing",
        "minPercentage": 50,
        "description": "Hunter Rank B: Hands-on mastery of incremental models, custom dbt tests, Jinja macros, and dimensional star schema design."
      },
      {
        "level": "Well Prepared",
        "minPercentage": 75,
        "description": "Hunter Rank S: Production-proven architect capable of building enterprise semantic layers, data catalogs, and automated data quality CI/CD."
      }
    ],
    "isTarget": false
  },
  {
    "id": "role-data-scientist",
    "title": "Data Scientist",
    "description": "Solve complex business and scientific challenges through mathematical modeling, advanced statistical inference, machine learning experimentation, and hypothesis testing.",
    "icon": "flask",
    "color": "#a855f7",
    "marketDemand": "High",
    "primaryFocus": "Predictive Modeling, Statistical Inference, Causal Analysis, Feature Engineering, and Scientific Experimentation",
    "requiredSkills": [
      "Python",
      "Mathematics and Statistics",
      "Machine Learning",
      "Data Science",
      "Supervised Learning",
      "Feature Engineering",
      "Model Evaluation",
      "Explainability"
    ],
    "recommendedStages": [
      2,
      3,
      4,
      5
    ],
    "recommendedProjects": [
      "proj-micro-6",
      "proj-micro-8",
      "proj-micro-9",
      "proj-core-1",
      "proj-core-7",
      "proj-prod-5"
    ],
    "interviewTopics": [
      "Bias-Variance Tradeoff, Regularization (L1/L2), and Model Generalization Bounds",
      "Statistical Inference: P-Values, Multiple Testing Corrections, and Non-Parametric Tests",
      "Feature Engineering: Target Encoding, Interaction Terms, and Leakage Prevention",
      "Model Interpretability: SHAP Values, Partial Dependence Plots, and Feature Attribution",
      "Causal Inference & Quasi-Experiments: Difference-in-Differences and Propensity Score Matching"
    ],
    "readinessRubric": [
      {
        "level": "Getting Started",
        "minPercentage": 0,
        "description": "Hunter Rank E: Basic Python scripting, scikit-learn model fitting, and descriptive statistics."
      },
      {
        "level": "Developing",
        "minPercentage": 25,
        "description": "Hunter Rank D: Competent in cross-validation setups, classification metrics, hyperparameter grid search, and feature scaling."
      },
      {
        "level": "Progressing",
        "minPercentage": 50,
        "description": "Hunter Rank B: Proficient in gradient boosting (XGBoost/LightGBM), time-series modeling, SHAP explainability, and causal inference."
      },
      {
        "level": "Well Prepared",
        "minPercentage": 75,
        "description": "Hunter Rank S: Elite scientific intuition, end-to-end predictive pipelines, publication-grade experimentation, and business case mastery."
      }
    ],
    "isTarget": false
  },
  {
    "id": "role-data-engineer",
    "title": "Data Engineer",
    "description": "Architect and maintain scalable, reliable, and fault-tolerant distributed data storage, batch processing, and real-time streaming pipelines.",
    "icon": "server",
    "color": "#10b981",
    "marketDemand": "Very High",
    "primaryFocus": "Distributed Systems, Streaming Ingestion, ETL/ELT Orchestration, Lakehouse Storage, and Data Reliability",
    "requiredSkills": [
      "Python",
      "SQL",
      "Data Engineering",
      "Kafka",
      "Spark",
      "Databases",
      "Docker",
      "Cloud",
      "System Design"
    ],
    "recommendedStages": [
      3,
      4,
      5
    ],
    "recommendedProjects": [
      "proj-micro-3",
      "proj-micro-13",
      "proj-core-2",
      "proj-core-8",
      "proj-core-12",
      "proj-core-15",
      "proj-prod-3",
      "proj-prod-8"
    ],
    "interviewTopics": [
      "Distributed Storage Formats: Parquet Columnar Layout, Snappy Compression, and Partition Pruning",
      "Stream Processing Internals: Exactly-Once Processing, Watermarks, and Kafka Consumer Groups",
      "Data Lakehouse Architectures: Apache Iceberg ACID Metadata Commits and Snapshot Isolation",
      "Pipeline Orchestration: Airflow DAG Idempotency, Backfilling, and Dynamic Task Mapping",
      "High-Throughput Database Design: Sharding, Replication, Indexing, and WAL Durability"
    ],
    "readinessRubric": [
      {
        "level": "Getting Started",
        "minPercentage": 0,
        "description": "Hunter Rank E: Basic SQL queries, CSV ingestion scripts, and fundamental relational database schemas."
      },
      {
        "level": "Developing",
        "minPercentage": 25,
        "description": "Hunter Rank D: Able to author batch ETL scripts, write Docker compose environments, and execute basic Airflow DAGs."
      },
      {
        "level": "Progressing",
        "minPercentage": 50,
        "description": "Hunter Rank B: Strong command of Spark distributed jobs, Kafka event streaming, Lakehouse table formats, and cloud storage."
      },
      {
        "level": "Well Prepared",
        "minPercentage": 75,
        "description": "Hunter Rank S: Master data architect capable of designing petabyte-scale distributed streaming engines, zero-downtime migrations, and resilient cloud infrastructure."
      }
    ],
    "isTarget": false
  },
  {
    "id": "role-ml-engineer",
    "title": "Machine Learning Engineer",
    "description": "Transition machine learning prototypes into high-performance, robust, and scalable production inference services with automated retraining and monitoring.",
    "icon": "hardware-chip",
    "color": "#f59e0b",
    "marketDemand": "Very High",
    "primaryFocus": "Model Optimization, Production Serving, Feature Stores, ML Pipelines, and Low-Latency Inference",
    "requiredSkills": [
      "Python",
      "Machine Learning",
      "Deep Learning",
      "PyTorch",
      "Model Serving",
      "MLOps",
      "FastAPI",
      "Docker",
      "Feature Engineering"
    ],
    "recommendedStages": [
      3,
      4,
      5,
      6
    ],
    "recommendedProjects": [
      "proj-micro-11",
      "proj-micro-22",
      "proj-core-1",
      "proj-core-6",
      "proj-core-10",
      "proj-prod-1",
      "proj-prod-5",
      "proj-prod-9"
    ],
    "interviewTopics": [
      "Low-Latency Serving: ONNX Runtime, TensorRT Quantization (FP16/INT8), and Triton Inference Server",
      "Training-Serving Parity: Feature Store Architecture (Feast) and Point-in-Time Correctness",
      "Production Telemetry: Data Drift vs Concept Drift Detection and Retraining Triggers",
      "High-Throughput API Architecture: Asynchronous Worker Pools, Batch Scheduling, and GPU Pinned Memory",
      "Distributed Training Basics: Data Parallelism (DDP) and Gradient Accumulation Mechanics"
    ],
    "readinessRubric": [
      {
        "level": "Getting Started",
        "minPercentage": 0,
        "description": "Hunter Rank E: Can train baseline ML models and serialize weights with pickle or joblib."
      },
      {
        "level": "Developing",
        "minPercentage": 25,
        "description": "Hunter Rank D: Experience wrapping models in FastAPI endpoints and containerizing applications with Docker."
      },
      {
        "level": "Progressing",
        "minPercentage": 50,
        "description": "Hunter Rank B: Proficient with ONNX optimization, Redis feature caching, automated evaluation pipelines, and drift detection."
      },
      {
        "level": "Well Prepared",
        "minPercentage": 75,
        "description": "Hunter Rank S: Production titan capable of deploying sub-10ms GPU inference engines, automated retraining orchestrations, and large-scale recommendation towers."
      }
    ],
    "isTarget": false
  },
  {
    "id": "role-genai-engineer",
    "title": "LLM / GenAI Engineer",
    "description": "Engineer intelligent enterprise applications utilizing Large Language Models, advanced Retrieval-Augmented Generation (RAG), vector databases, tool-using agents, and fine-tuning.",
    "icon": "sparkles",
    "color": "#ec4899",
    "marketDemand": "Explosive",
    "primaryFocus": "Advanced RAG Architectures, Vector Search, Prompt Engineering, Agentic Tool Use, Fine-Tuning, and LLM Guardrails",
    "requiredSkills": [
      "Python",
      "Generative AI",
      "LLMs",
      "RAG",
      "Embeddings",
      "Vector Search",
      "Fine-tuning",
      "Agents",
      "Evaluation",
      "FastAPI"
    ],
    "recommendedStages": [
      4,
      5,
      6
    ],
    "recommendedProjects": [
      "proj-micro-14",
      "proj-micro-23",
      "proj-core-4",
      "proj-core-5",
      "proj-core-14",
      "proj-prod-2",
      "proj-prod-4",
      "proj-prod-6",
      "proj-elite-2"
    ],
    "interviewTopics": [
      "Advanced RAG Strategies: HyDE, Parent-Child Chunking, Multi-Query Expansion, and Cross-Encoder Reranking",
      "Vector Database Topologies: HNSW Graph Mechanics, Inverted File Indexes, and Hybrid Sparse-Dense Fusion",
      "Agentic Architectures: ReAct Pattern, State Graphs (LangGraph), and Model Context Protocol (MCP)",
      "LLM Guardrails & Security: Prompt Injection Defense, PII Redaction, and Output Schema Validation",
      "Parameter-Efficient Fine-Tuning: LoRA, QLoRA, Quantization (4-bit/8-bit), and Instruction Datasets"
    ],
    "readinessRubric": [
      {
        "level": "Getting Started",
        "minPercentage": 0,
        "description": "Hunter Rank E: Basic familiarity with LLM API calls, prompt templates, and basic embedding lookups."
      },
      {
        "level": "Developing",
        "minPercentage": 25,
        "description": "Hunter Rank D: Capable of building basic RAG applications with LangChain or LlamaIndex and vector stores."
      },
      {
        "level": "Progressing",
        "minPercentage": 50,
        "description": "Hunter Rank B: Skilled in hybrid search, cross-encoder reranking, agentic tool calling, semantic caching, and RAG triad evaluation."
      },
      {
        "level": "Well Prepared",
        "minPercentage": 75,
        "description": "Hunter Rank S: Frontier architect capable of building autonomous multi-agent swarms, enterprise multi-tenant RAG backends, and fine-tuned domain models."
      }
    ],
    "isTarget": false
  },
  {
    "id": "role-mlops-engineer",
    "title": "MLOps Engineer",
    "description": "Construct robust platform infrastructure, continuous integration, continuous deployment, and telemetry for machine learning systems across their complete lifecycle.",
    "icon": "infinite",
    "color": "#06b6d4",
    "marketDemand": "High",
    "primaryFocus": "CI/CD for ML, Model Registry, Kubernetes Orchestration, Telemetry, Drift Monitoring, and Infrastructure as Code",
    "requiredSkills": [
      "Production AI",
      "MLOps",
      "LLMOps",
      "MLflow",
      "Docker",
      "Kubernetes",
      "CI/CD",
      "Monitoring",
      "Cloud",
      "Engineering"
    ],
    "recommendedStages": [
      4,
      5,
      6
    ],
    "recommendedProjects": [
      "proj-micro-13",
      "proj-core-10",
      "proj-prod-1",
      "proj-prod-4",
      "proj-prod-10",
      "proj-elite-1"
    ],
    "interviewTopics": [
      "Model Registry & Governance: Semantic Versioning, Model Staging, and Approval Gates",
      "Kubernetes Infrastructure: Custom Resource Definitions (CRDs), GPU Operator, and Horizontal Pod Autoscalers",
      "Deployment Strategies: Canary Deployments, Blue/Green Routing, and Shadow Testing",
      "ML Observability: OpenTelemetry Distributed Tracing, Prometheus Metrics, and Grafana Dashboards",
      "Reproducibility & Data Lineage: DVC Artifact Caching, Git-Backed Metadata, and Deterministic Builds"
    ],
    "readinessRubric": [
      {
        "level": "Getting Started",
        "minPercentage": 0,
        "description": "Hunter Rank E: Basic Git workflow, introductory Docker container builds, and basic script execution."
      },
      {
        "level": "Developing",
        "minPercentage": 25,
        "description": "Hunter Rank D: Experience setting up GitHub Actions workflows, tracking runs in MLflow, and building multi-container Compose setups."
      },
      {
        "level": "Progressing",
        "minPercentage": 50,
        "description": "Hunter Rank B: Proficient in Kubernetes deployments, automated canary rollouts, Prometheus metric scraping, and DVC data pipelines."
      },
      {
        "level": "Well Prepared",
        "minPercentage": 75,
        "description": "Hunter Rank S: Platform master capable of designing end-to-end automated MLOps/LLMOps platforms, GPU cluster orchestrations, and multi-region failovers."
      }
    ],
    "isTarget": false
  },
  {
    "id": "role-ai-researcher",
    "title": "AI Research Engineer",
    "description": "Push the frontier of machine intelligence by reproducing seminal research, formulating novel neural architectures, optimizing foundational pretraining, and authoring rigorous empirical evaluations.",
    "icon": "planet",
    "color": "#e11d48",
    "marketDemand": "Selective & High Value",
    "primaryFocus": "Foundational Model Architectures, Distributed Training at Scale, Mathematical Formulation, Research Paper Reproduction, and Empirical Ablation",
    "requiredSkills": [
      "Research",
      "Deep Learning",
      "PyTorch",
      "Mathematics and Statistics",
      "Linear Algebra",
      "Transformers",
      "Ablation",
      "Benchmarking",
      "Research Writing"
    ],
    "recommendedStages": [
      4,
      5,
      6,
      7
    ],
    "recommendedProjects": [
      "proj-micro-8",
      "proj-micro-22",
      "proj-core-9",
      "proj-core-13",
      "proj-elite-1",
      "proj-elite-4",
      "proj-elite-5"
    ],
    "interviewTopics": [
      "Transformer Mathematics: Scaled Dot-Product Mechanics, FlashAttention-2 Memory Complexity, and RoPE Formulations",
      "Distributed Parallelism Paradigms: Data Parallelism (FSDP), Tensor Parallelism (Megatron-LM), and Pipeline Parallelism",
      "Optimization Dynamics: AdamW Mechanics, Learning Rate Schedulers, Gradient Clipping, and Loss Spikes",
      "Scaling Laws: Compute-Optimal Training (Chinchilla Bounds), Parameter-Data Ratios, and Overfitting Regimes",
      "Empirical Methodology: Ablation Study Design, Baseline Fairness, and Academic Manuscript Authorship"
    ],
    "readinessRubric": [
      {
        "level": "Getting Started",
        "minPercentage": 0,
        "description": "Hunter Rank E: Strong mathematical foundations in linear algebra and calculus, with basic PyTorch neural network training."
      },
      {
        "level": "Developing",
        "minPercentage": 25,
        "description": "Hunter Rank D: Ability to read and understand machine learning research papers and re-implement standard attention mechanisms."
      },
      {
        "level": "Progressing",
        "minPercentage": 50,
        "description": "Hunter Rank B: Capable of reproducing published empirical papers, designing rigorous ablation matrices, and optimizing training dynamics."
      },
      {
        "level": "Well Prepared",
        "minPercentage": 75,
        "description": "Hunter Rank S: Frontier research luminary capable of pretraining foundation models at scale, formulating novel architectures, and authoring top-tier conference publications."
      }
    ],
    "isTarget": false
  }
];

export const CAREER_TRACK_IDS = CAREER_ROLES_DATA.map((r) => r.id);
