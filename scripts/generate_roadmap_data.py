#!/usr/bin/env python3
"""
Generator script to compile the complete, explicit 10-stage AI/ML & Data Science Roadmap,
55-Project Directory, 8 Career Role Tracks, and 12-Group Open Skill Directory.
Outputs production-grade TypeScript files with zero Korean/Hangul and 100% English Solo Leveling HUD terminology.
"""

import json
import os

STAGE_0_DATA = {
    "stageNumber": 0,
    "id": "stage-0",
    "title": "STAGE 0 — DIGITAL OPERATING SYSTEM",
    "theme": "Build the personal operating system required for consistent technical development.",
    "recommendedDuration": "1–3 weeks",
    "estimatedHours": 50,
    "accentColor": "#42BFFF",
    "objectives": [
        "Architect a frictionless, distraction-free digital and physical deep-work environment",
        "Establish an institutional second-brain and spaced repetition review workflow",
        "Configure modern developer tooling (VS Code, Linux/WSL, Git, GitHub, uv)",
        "Deploy a professional public engineering portfolio and technical writing pipeline"
    ],
    "completionChecklist": [
        "Personal portfolio deployed to production with custom domain",
        "GitHub profile properly configured with README and pinned projects",
        "Developer environment configured with Linux shell, VS Code and uv",
        "Personal knowledge-management system created (Obsidian/Notion/Logseq)",
        "Weekly planning and review system established",
        "Technical writing workflow established with Markdown and Mermaid",
        "First architecture diagrams created and published"
    ],
    "categories": [
        {
            "categoryNumber": "0.1",
            "id": "cat-0.1",
            "name": "Execution Operating System",
            "description": "Personal productivity, time blocking, and cognitive endurance systems.",
            "icon": "⚡",
            "topics": [
                "Career target identification",
                "Choosing primary and secondary career paths",
                "Deep-work blocks",
                "Time blocking",
                "Weekly calendar planning",
                "PARA organisation method",
                "Second-brain setup",
                "Obsidian, Notion and Logseq",
                "Spaced repetition",
                "Anki configuration",
                "Weekly review system",
                "Sustainable work routines",
                "Burnout prevention",
                "Goal setting",
                "Progress monitoring"
            ]
        },
        {
            "categoryNumber": "0.2",
            "id": "cat-0.2",
            "name": "Developer Setup and Workflow",
            "description": "Environment management, version control, and professional engineering hygiene.",
            "icon": "🛠️",
            "topics": [
                "Python environment setup",
                "VS Code configuration",
                "Git installation and configuration",
                "GitHub profile setup",
                "Terminal and shell basics",
                "Linux and command-line fundamentals",
                "Markdown",
                "Project directory organisation",
                "Environment management",
                "Virtual environments",
                "Conda",
                "uv and modern Python tooling",
                "GitHub repositories",
                "GitHub project boards",
                "GitHub contribution tracking",
                "Professional development workflow"
            ]
        },
        {
            "categoryNumber": "0.3",
            "id": "cat-0.3",
            "name": "Communication and Documentation",
            "description": "Technical writing, visual system diagrams, and public developer brand.",
            "icon": "📝",
            "topics": [
                "Technical writing",
                "README documentation",
                "Architecture documentation",
                "Mermaid diagrams",
                "System diagrams",
                "Sequence diagrams",
                "ER diagrams",
                "Technical blogging",
                "Public learning logs",
                "LinkedIn profile optimisation",
                "Technical communication",
                "Portfolio website",
                "Project presentation",
                "Documentation standards",
                "Development environment as code"
            ]
        }
    ]
}

STAGE_1_DATA = {
    "stageNumber": 1,
    "id": "stage-1",
    "title": "STAGE 1 — PROGRAMMING, COMPUTER SCIENCE AND DATABASE FOUNDATIONS",
    "theme": "Develop strong programming, engineering and computer-science fundamentals.",
    "recommendedDuration": "Months 1–3",
    "estimatedHours": 420,
    "accentColor": "#38BDF8",
    "objectives": [
        "Master production Python syntax, typing, OOP, async, testing, and packaging",
        "Internalize software design patterns, SOLID principles, and clean system architecture",
        "Understand operating systems, memory models, networking protocols, and concurrency",
        "Achieve fluent SQL querying, window functions, CTEs, query plan optimization, and schema design",
        "Build rigorous linear algebra, calculus, and probability foundations for Machine Learning",
        "Master DSA patterns for technical coding rounds across arrays, trees, graphs, and dynamic programming"
    ],
    "completionChecklist": [
        "Python practical exercises and packaging test suite passing with 100% coverage",
        "SQL problem-solving target (100+ LeetCode/StrataScratch Medium/Hard queries)",
        "DSA problem-solving target (150+ NeetCode/Blind75 problems solved)",
        "One documented software project with clean architecture and SOLID principles",
        "One database schema design with 3NF normalisation, indexing, and EXPLAIN ANALYZE",
        "One working API or package published to PyPI or GitHub Packages",
        "Core CS concepts documented in personal knowledge repository"
    ],
    "categories": [
        {
            "categoryNumber": "1.1",
            "id": "cat-1.1",
            "name": "Python Production Mastery",
            "description": "Modern Python 3.12+ production patterns, typing, async, and packaging.",
            "icon": "🐍",
            "topics": [
                "Variables and data types", "Type conversion", "Operators", "Conditional statements",
                "Loops", "List comprehensions", "Dictionary comprehensions", "Set comprehensions",
                "Functions", "Arguments and keyword arguments", "Scope and LEGB", "Closures",
                "Python data structures", "Strings and regular expressions", "Object-oriented programming",
                "Inheritance", "Method resolution order", "Dunder methods", "Decorators",
                "Context managers", "Generators", "Iterators", "Exception handling",
                "File operations", "Python standard library", "Type hints", "Dataclasses",
                "Logging", "Pytest", "Fixtures and mocks", "Asynchronous programming",
                "Packaging", "CLI applications"
            ]
        },
        {
            "categoryNumber": "1.2",
            "id": "cat-1.2",
            "name": "Software Engineering Core",
            "description": "Architectural principles, design patterns, refactoring, and maintainability.",
            "icon": "🏛️",
            "topics": [
                "SOLID principles", "Clean Architecture", "Design patterns", "Factory pattern",
                "Strategy pattern", "Adapter pattern", "Observer pattern", "Repository pattern",
                "Service layers", "Dependency injection", "Code refactoring", "Code smells",
                "Threading", "Multiprocessing", "AsyncIO", "Python memory management",
                "Profiling", "Performance optimisation", "Code reviews", "Testing and maintainability"
            ]
        },
        {
            "categoryNumber": "1.3",
            "id": "cat-1.3",
            "name": "Computer Science Core",
            "description": "Operating systems, network stack, concurrency, and distributed systems fundamentals.",
            "icon": "💻",
            "topics": [
                "Operating-system fundamentals", "Processes", "Threads", "Scheduling",
                "Memory management", "Virtual memory", "Filesystems", "TCP/IP", "DNS",
                "ARP", "HTTP", "HTTPS", "TLS", "HTTP methods", "HTTP status codes",
                "Cookies and sessions", "CORS", "WebSockets", "Server-Sent Events",
                "Load balancers", "Reverse proxies", "Concurrency", "Locks and semaphores",
                "Race conditions", "Deadlocks", "Distributed systems", "CAP theorem",
                "Eventual consistency", "Retry strategies", "Idempotency"
            ]
        },
        {
            "categoryNumber": "1.4",
            "id": "cat-1.4",
            "name": "SQL and Database Mastery",
            "description": "Relational data extraction, window functions, analytics queries, and DuckDB.",
            "icon": "🗄️",
            "topics": [
                "SELECT", "WHERE", "ORDER BY", "DISTINCT", "Aggregations", "GROUP BY", "HAVING",
                "INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL JOIN", "SELF JOIN", "CROSS JOIN",
                "Subqueries", "Correlated queries", "EXISTS", "Common Table Expressions",
                "Recursive CTEs", "ROW_NUMBER", "RANK", "DENSE_RANK", "LAG", "LEAD",
                "FIRST_VALUE", "NTH_VALUE", "Window aggregates", "CASE WHEN", "NULL handling",
                "Date and time operations", "Funnel analysis", "Cohort analysis", "Top-N queries",
                "PostgreSQL", "DuckDB", "Advanced SQL practice"
            ]
        },
        {
            "categoryNumber": "1.5",
            "id": "cat-1.5",
            "name": "Database Depth",
            "description": "ACID guarantees, indexing mechanics, query plans, NoSQL, and vector storage.",
            "icon": "🔍",
            "topics": [
                "ACID properties", "Transactions", "Isolation levels", "MVCC", "Normalisation",
                "Denormalisation", "Primary and foreign keys", "Indexes", "B-tree", "Hash indexes",
                "GIN and GiST", "Query optimisation", "EXPLAIN ANALYZE", "NoSQL concepts",
                "MongoDB", "Redis", "Neo4j", "Vector databases", "pgvector",
                "Connection pooling", "N+1 queries", "Database performance"
            ]
        },
        {
            "categoryNumber": "1.6",
            "id": "cat-1.6",
            "name": "Mathematics for ML",
            "description": "Linear algebra, multivariate calculus, probability distributions, and statistical inference.",
            "icon": "📐",
            "topics": [
                "Vectors", "Dot products", "Vector norms", "Matrices", "Matrix multiplication",
                "Linear transformations", "Eigenvalues", "Eigenvectors", "Diagonalisation",
                "Singular Value Decomposition", "Derivatives", "Chain rule", "Partial derivatives",
                "Gradients", "Gradient descent", "Probability", "Conditional probability",
                "Bayes' theorem", "Probability distributions", "Bernoulli distribution",
                "Binomial distribution", "Poisson distribution", "Gaussian distribution",
                "Beta distribution", "Expectation", "Variance", "Covariance", "Correlation",
                "Maximum Likelihood Estimation", "MAP estimation", "Central Limit Theorem",
                "Law of Large Numbers", "Hypothesis testing", "P-values", "Type I and Type II errors",
                "Confidence intervals", "Bootstrap", "Bias-variance trade-off", "Entropy",
                "Cross-entropy", "KL divergence"
            ]
        },
        {
            "categoryNumber": "1.7",
            "id": "cat-1.7",
            "name": "DSA Interview Track",
            "description": "Essential data structures, graph traversals, and algorithmic problem-solving patterns.",
            "icon": "🧩",
            "topics": [
                "Time complexity", "Space complexity", "Arrays", "Strings", "Two pointers",
                "Prefix sums", "Kadane's algorithm", "Sliding window", "Hashing", "Linked lists",
                "Stacks", "Queues", "Monotonic stacks", "Recursion", "Backtracking",
                "Binary search", "Binary trees", "Binary search trees", "Tree traversal",
                "Heaps", "Graphs", "DFS", "BFS", "Topological sorting", "Dijkstra's algorithm",
                "Dynamic programming", "Knapsack patterns", "Longest common subsequence",
                "Interview problem-solving patterns", "Curated coding practice"
            ]
        },
        {
            "categoryNumber": "1.8",
            "id": "cat-1.8",
            "name": "Excel and Google Sheets",
            "description": "Spreadsheet modeling, Power Query, advanced formulas, and executive dashboards.",
            "icon": "📊",
            "topics": [
                "Spreadsheet basics", "Formulas", "Functions", "Data formatting", "Filters",
                "Pivot tables", "XLOOKUP", "INDEX and MATCH", "Power Query",
                "Conditional formatting", "Dashboards", "Google Sheets", "Apps Script"
            ]
        },
        {
            "categoryNumber": "1.9",
            "id": "cat-1.9",
            "name": "Linux, Bash and Git",
            "description": "Command line mastery, shell scripting, automation pipelines, and version control hygiene.",
            "icon": "🐧",
            "topics": [
                "Linux filesystem", "Permissions", "Processes", "Shell commands", "Bash scripting",
                "Pipes", "grep", "awk", "sed", "find", "xargs", "Makefiles", "Task runners",
                "Pre-commit hooks", "Ruff", "Black", "Mypy", "Conventional commits",
                "Semantic versioning", "GitHub Actions"
            ]
        }
    ]
}

STAGE_2_DATA = {
    "stageNumber": 2,
    "id": "stage-2",
    "title": "STAGE 2 — DATA ANALYTICS, BUSINESS INTELLIGENCE AND ANALYTICS ENGINEERING",
    "theme": "Become proficient in turning raw data into useful decisions.",
    "recommendedDuration": "Months 3–5",
    "estimatedHours": 320,
    "accentColor": "#2DD4BF",
    "objectives": [
        "Transform messy real-world datasets with high-performance NumPy, Pandas, and Polars workflows",
        "Engineer scalable analytics pipelines using modern data warehouses, DuckDB, and Apache Arrow",
        "Perform rigorous exploratory data analysis (EDA) with interactive visualization libraries",
        "Architect production dbt transformation pipelines with testing, documentation, and data lineage",
        "Design product metrics, cohort retention curves, and scientifically valid A/B test experiments",
        "Build executive-level Power BI and Tableau dashboards communicating actionable business insights"
    ],
    "completionChecklist": [
        "One complete SQL business case study with executive summary memo",
        "One Power BI or Tableau dashboard with interactive drill-downs and DAX measures",
        "One dbt project with modular models, schema tests, and documentation lineage",
        "One product analytics analysis with funnel and retention cohort charts",
        "One A/B testing analysis with sample size calculation and p-value hypothesis test",
        "Three documented analytical reports published to GitHub repository"
    ],
    "categories": [
        {
            "categoryNumber": "2.1",
            "id": "cat-2.1",
            "name": "NumPy and Pandas",
            "description": "Vectorized computations, DataFrame manipulation, time-series, and memory tuning.",
            "icon": "🐼",
            "topics": [
                "NumPy arrays", "Broadcasting", "Vectorisation", "NumPy random operations",
                "NumPy linear algebra", "Pandas Series", "Pandas DataFrames", "Data import",
                "CSV, JSON, Excel and SQL", "Parquet", "Missing-value handling", "Data cleaning",
                "Duplicate handling", "Data transformation", "Merging", "Concatenation",
                "Reshaping", "Pivot tables", "Datetime operations", "Resampling",
                "Rolling calculations", "Time-series manipulation", "Memory optimisation",
                "Polars integration"
            ]
        },
        {
            "categoryNumber": "2.2",
            "id": "cat-2.2",
            "name": "Modern Analytics Stack",
            "description": "Polars query execution, DuckDB in-process OLAP, Apache Arrow, and columnar storage.",
            "icon": "⚡",
            "topics": [
                "Polars fundamentals", "Lazy queries", "Expressions", "Pandas versus Polars",
                "DuckDB", "Apache Arrow", "Parquet", "Analytical query execution",
                "Query optimisation", "Large-data handling"
            ]
        },
        {
            "categoryNumber": "2.3",
            "id": "cat-2.3",
            "name": "Exploratory Data Analysis and Visualisation",
            "description": "Univariate, bivariate, and multivariate statistical charting and data storytelling.",
            "icon": "📈",
            "topics": [
                "EDA methodology", "Univariate analysis", "Bivariate analysis", "Multivariate analysis",
                "Statistical summaries", "Missing-data analysis", "Outlier detection", "Correlation analysis",
                "Matplotlib", "Seaborn", "Plotly", "Interactive charts", "Statistical visualisation",
                "Dashboard design", "Data storytelling"
            ]
        },
        {
            "categoryNumber": "2.4",
            "id": "cat-2.4",
            "name": "Analytics Engineering with dbt",
            "description": "Dimensional modeling, star schemas, testing, snapshots, and Jinja macros.",
            "icon": "🧱",
            "topics": [
                "Analytics engineering fundamentals", "Data warehouses", "Data marts",
                "Dimensional modelling", "Star schemas", "Snowflake schemas", "dbt fundamentals",
                "Models", "Sources", "Seeds", "Tests", "Documentation", "Snapshots",
                "Incremental models", "Macros", "Jinja", "Semantic layers", "Data quality",
                "Data lineage"
            ]
        },
        {
            "categoryNumber": "2.5",
            "id": "cat-2.5",
            "name": "Product Analytics and Experimentation",
            "description": "Growth metrics, funnel conversion, customer churn, and A/B test statistical significance.",
            "icon": "🧪",
            "topics": [
                "Product metrics", "North Star metrics", "Funnels", "Cohort analysis", "Retention",
                "Churn", "Conversion rates", "Customer segmentation", "A/B testing",
                "Experiment design", "Randomisation", "Statistical significance",
                "Experiment interpretation", "Product recommendations"
            ]
        },
        {
            "categoryNumber": "2.6",
            "id": "cat-2.6",
            "name": "Business Intelligence",
            "description": "Enterprise BI platforms, DAX calculations, semantic models, and executive reporting.",
            "icon": "📊",
            "topics": [
                "Power BI", "Tableau", "Data modelling", "DAX", "Calculated fields", "Measures",
                "Interactive dashboards", "Data filters", "Drill-downs", "Executive reporting",
                "Dashboard performance", "Dashboard accessibility"
            ]
        },
        {
            "categoryNumber": "2.7",
            "id": "cat-2.7",
            "name": "Stakeholder Communication",
            "description": "Translating business ambiguity into metrics, executive memos, and presentations.",
            "icon": "🤝",
            "topics": [
                "Stakeholder interviews", "Business requirement gathering",
                "Translating questions into metrics", "Technical presentations", "Executive memos",
                "Data storytelling", "Dashboard UX", "Communicating uncertainty",
                "Communicating recommendations"
            ]
        }
    ]
}

STAGE_3_DATA = {
    "stageNumber": 3,
    "id": "stage-3",
    "title": "STAGE 3 — CLASSICAL MACHINE LEARNING",
    "theme": "Build a strong foundation in practical and mathematical machine learning.",
    "recommendedDuration": "Months 5–8",
    "estimatedHours": 400,
    "accentColor": "#A78BFA",
    "objectives": [
        "Master data preprocessing and leakage-free feature engineering with ColumnTransformer pipelines",
        "Implement and mathematically derive linear models, tree ensembles, and gradient boosting algorithms",
        "Master hyperparameter optimization with Optuna and cross-validation strategies",
        "Build two-tower recommendation systems and collaborative filtering models",
        "Apply causal inference, propensity score matching, and difference-in-differences methods",
        "Implement classical NLP text pipelines from TF-IDF and Word2Vec to sentence transformers"
    ],
    "completionChecklist": [
        "One complete leakage-safe ML pipeline with scikit-learn ColumnTransformer",
        "One boosted-tree project utilizing XGBoost, LightGBM, or CatBoost with Optuna",
        "One model-explainability report with SHAP feature attributions and error breakdown",
        "One time-series modelling project comparing statistical ARIMA with tree models",
        "One deployed ML API with FastAPI, request validation, and container packaging",
        "One causal inference analysis estimating true intervention treatment effects"
    ],
    "categories": [
        {
            "categoryNumber": "3.1",
            "id": "cat-3.1",
            "name": "Feature Engineering",
            "description": "Encodings, scaling, interactions, selection, and leakage-safe preprocessing pipelines.",
            "icon": "⚙️",
            "topics": [
                "Missing-value strategies", "Outlier treatment", "One-hot encoding", "Ordinal encoding",
                "Target encoding", "Binary encoding", "Scaling", "Normalisation", "Feature selection",
                "Feature interaction", "Time-based features", "Categorical feature handling",
                "Leakage prevention", "ColumnTransformer", "Feature pipelines"
            ]
        },
        {
            "categoryNumber": "3.2",
            "id": "cat-3.2",
            "name": "ML Workflow and Algorithms",
            "description": "Supervised, unsupervised, ensemble methods, gradient boosting, and model evaluation.",
            "icon": "🤖",
            "topics": [
                "Supervised learning", "Unsupervised learning", "Linear regression", "Logistic regression",
                "Decision trees", "Random forests", "Gradient boosting", "XGBoost", "LightGBM",
                "CatBoost", "KNN", "Naive Bayes", "Support Vector Machines", "Ensemble learning",
                "Stacking", "Blending", "Classification metrics", "Regression metrics",
                "Cross-validation", "Hyperparameter tuning", "Grid search", "Random search",
                "Optuna", "Scikit-learn pipelines", "Imbalanced learning", "SMOTE",
                "Calibration", "Clustering", "K-Means", "DBSCAN", "Gaussian Mixture Models",
                "PCA", "t-SNE", "UMAP", "Anomaly detection", "Time-series machine learning",
                "SHAP", "Model explainability", "Error analysis", "Fairness metrics"
            ]
        },
        {
            "categoryNumber": "3.3",
            "id": "cat-3.3",
            "name": "Recommender Systems",
            "description": "Collaborative filtering, two-tower retrieval architectures, and ranking evaluation.",
            "icon": "🎯",
            "topics": [
                "Recommendation fundamentals", "Collaborative filtering", "User-item matrices",
                "Content-based filtering", "Implicit feedback", "Cold-start problems",
                "Learning to rank", "Two-tower retrieval", "Ranking", "Reranking",
                "Recommendation evaluation"
            ]
        },
        {
            "categoryNumber": "3.4",
            "id": "cat-3.4",
            "name": "Causal Inference and Advanced Statistics",
            "description": "Confounder adjustment, propensity scoring, uplift modeling, and conformal prediction.",
            "icon": "🔬",
            "topics": [
                "Causal diagrams", "Confounders", "Mediators", "Colliders", "Backdoor adjustment",
                "Propensity scores", "Matching", "Difference-in-differences", "Uplift modelling",
                "Survival analysis", "Conformal prediction", "Quantile regression",
                "Prediction intervals", "Model robustness"
            ]
        },
        {
            "categoryNumber": "3.5",
            "id": "cat-3.5",
            "name": "Classical NLP",
            "description": "Text tokenization, TF-IDF vectors, static embeddings, NER, and semantic search.",
            "icon": "📖",
            "topics": [
                "NLP pipelines", "Tokenisation", "Word tokenisation", "Subword tokenisation",
                "BPE", "Bag of Words", "TF-IDF", "Word2Vec", "GloVe", "FastText",
                "Sentence embeddings", "Text classification", "Named Entity Recognition",
                "Topic modelling", "LDA", "NMF", "BERTopic", "Semantic search",
                "Cross-encoder reranking"
            ]
        }
    ]
}

STAGE_4_DATA = {
    "stageNumber": 4,
    "id": "stage-4",
    "title": "STAGE 4 — DEEP LEARNING AND MULTIMODAL AI",
    "theme": "Move from classical ML into neural networks and modern deep learning.",
    "recommendedDuration": "Months 8–10",
    "estimatedHours": 320,
    "accentColor": "#F43F5E",
    "objectives": [
        "Master backpropagation, computational graphs, and loss function mathematics from scratch",
        "Engineer production PyTorch training loops, mixed precision, and distributed data parallel (DDP)",
        "Build computer vision models for classification, object detection (YOLO), and segmentation (U-Net)",
        "Implement speech recognition with Whisper, audio processing, and diffusion model pipelines",
        "Deploy vision-language models (CLIP/SigLIP) for zero-shot classification and multimodal retrieval"
    ],
    "completionChecklist": [
        "Train one neural network from scratch using raw tensors and custom autograd",
        "Complete one transfer-learning project using modern vision backbone (ResNet/ConvNeXt)",
        "Deploy one vision, OCR or audio application with real-time inference",
        "Export and benchmark a model with ONNX Runtime and INT8 post-training quantisation",
        "Create one explainability visualisation using Grad-CAM or integrated gradients",
        "Build one multimodal demonstration pairing images and text with CLIP embeddings"
    ],
    "categories": [
        {
            "categoryNumber": "4.1",
            "id": "cat-4.1",
            "name": "Deep Learning Mathematics and Fundamentals",
            "description": "Neural activations, backpropagation calculus, optimization algorithms, and regularization.",
            "icon": "🧠",
            "topics": [
                "Perceptrons", "Multilayer perceptrons", "Forward propagation", "Activation functions",
                "ReLU", "GELU", "Sigmoid", "Tanh", "Backpropagation", "Computational graphs",
                "Loss functions", "Gradient descent", "SGD", "Momentum", "RMSProp", "Adam",
                "AdamW", "Learning-rate schedules", "Warmup", "Regularisation", "Dropout",
                "Batch Normalisation", "Layer Normalisation", "Vanishing gradients",
                "Exploding gradients", "Gradient clipping", "Convolutional neural networks",
                "ResNet", "EfficientNet", "Transfer learning", "Data augmentation"
            ]
        },
        {
            "categoryNumber": "4.2",
            "id": "cat-4.2",
            "name": "PyTorch Production Patterns",
            "description": "nn.Module architecture, custom DataLoaders, mixed precision, and distributed training.",
            "icon": "🔥",
            "topics": [
                "Tensor operations", "Autograd", "Computational graphs", "nn.Module",
                "Forward propagation", "Model parameters", "State dictionaries", "Dataset",
                "DataLoader", "Collate functions", "Training loops", "Optimisers",
                "Learning-rate schedulers", "Mixed precision", "Gradient accumulation",
                "PyTorch Lightning", "TensorBoard", "Weights and Biases", "GPU memory",
                "Distributed training", "ONNX", "Quantisation", "Model compression"
            ]
        },
        {
            "categoryNumber": "4.3",
            "id": "cat-4.3",
            "name": "Computer Vision",
            "description": "OpenCV image processing, YOLO object detection, U-Net segmentation, and Document AI.",
            "icon": "👁️",
            "topics": [
                "Image fundamentals", "OpenCV", "Image transformations", "Morphological operations",
                "Contours", "Image augmentation", "CNN architectures", "Object detection",
                "YOLO", "Bounding boxes", "IoU", "Non-maximum suppression", "Image segmentation",
                "U-Net", "Mask R-CNN", "Segment Anything", "OCR", "Tesseract", "PaddleOCR",
                "Document AI", "Layout understanding"
            ]
        },
        {
            "categoryNumber": "4.4",
            "id": "cat-4.4",
            "name": "Audio AI and Multimodal Learning",
            "description": "Whisper speech transcription, diffusion generation, CLIP vision-language retrieval.",
            "icon": "🎙️",
            "topics": [
                "Speech recognition", "Whisper", "Text-to-speech", "Speaker diarisation",
                "Audio processing", "Diffusion models", "DDPM", "DDIM", "Latent diffusion",
                "ControlNet", "Vision-language models", "CLIP", "SigLIP", "Multimodal embeddings",
                "Image-text retrieval", "Multimodal prompting"
            ]
        }
    ]
}

STAGE_5_DATA = {
    "stageNumber": 5,
    "id": "stage-5",
    "title": "STAGE 5 — DATA ENGINEERING AND BACKEND SYSTEMS",
    "theme": "Build production-grade applications and data infrastructure.",
    "recommendedDuration": "Months 10–12",
    "estimatedHours": 300,
    "accentColor": "#F59E0B",
    "objectives": [
        "Build enterprise-ready FastAPI services with Pydantic validation, JWT security, and WebSockets",
        "Master Docker containerization, multi-stage builds, GPU containers, and Docker Compose",
        "Design robust ETL/ELT pipelines, SQLAlchemy ORM models, and cloud object storage integrations",
        "Orchestrate workflows with Apache Airflow, DAG scheduling, and distributed PySpark dataframes",
        "Implement event-driven streaming with Apache Kafka, consumer groups, and Lakehouse formats (Delta/Iceberg)",
        "Implement production engineering with structured logging, circuit breakers, and secrets management"
    ],
    "completionChecklist": [
        "One production FastAPI backend with async endpoints, auth, and OpenAPI documentation",
        "One multi-container application orchestrated with Docker Compose and healthchecks",
        "One Airflow or Prefect pipeline with dynamic DAG generation, sensors, and alerting",
        "One PostgreSQL-backed application with connection pooling and migration management",
        "One Kafka, Spark or lakehouse project with Iceberg or Delta Lake table maintenance",
        "One streaming dashboard showing real-time event throughput and latency"
    ],
    "categories": [
        {
            "categoryNumber": "5.1",
            "id": "cat-5.1",
            "name": "FastAPI and Backend Engineering",
            "description": "High-performance REST & async APIs, Pydantic data modeling, OAuth/JWT, and Celery.",
            "icon": "⚡",
            "topics": [
                "FastAPI fundamentals", "Routes", "Path parameters", "Query parameters", "Pydantic",
                "Request validation", "Response models", "Async endpoints", "Dependency injection",
                "Authentication", "OAuth", "JWT", "API keys", "Background tasks", "WebSockets",
                "REST conventions", "API pagination", "API versioning", "gRPC", "Protobuf",
                "Message queues", "Celery", "RabbitMQ", "Idempotency", "Retries", "Caching",
                "Redis", "Background scheduling"
            ]
        },
        {
            "categoryNumber": "5.2",
            "id": "cat-5.2",
            "name": "Docker and Containerisation",
            "description": "Container architecture, multi-stage Dockerfiles, Docker Compose, and image hardening.",
            "icon": "🐳",
            "topics": [
                "Docker fundamentals", "Images", "Containers", "Layers", "Dockerfiles",
                "Multi-stage builds", "Docker Compose", "Volumes", "Networks", "Health checks",
                "GPU containers", "Container registries", "Image security"
            ]
        },
        {
            "categoryNumber": "5.3",
            "id": "cat-5.3",
            "name": "Data Engineering Foundations",
            "description": "Columnar file formats, SQLAlchemy ORM, ETL/ELT architectures, and cloud storage.",
            "icon": "🏗️",
            "topics": [
                "CSV", "JSON", "Parquet", "Avro", "PostgreSQL", "SQLAlchemy ORM", "SQLAlchemy Core",
                "ETL", "ELT", "Data pipelines", "Cloud storage", "Amazon S3", "Google Cloud Storage",
                "Azure Blob Storage"
            ]
        },
        {
            "categoryNumber": "5.4",
            "id": "cat-5.4",
            "name": "Orchestration and Big Data",
            "description": "Workflow DAG scheduling with Airflow, distributed compute with PySpark and Spark SQL.",
            "icon": "🌪️",
            "topics": [
                "Apache Airflow", "DAGs", "Sensors", "XCom", "Dynamic DAGs", "Prefect", "Dagster",
                "Apache Spark", "Spark architecture", "PySpark DataFrames", "Spark SQL",
                "Partitioning", "Shuffles", "Caching", "Spark optimisation"
            ]
        },
        {
            "categoryNumber": "5.5",
            "id": "cat-5.5",
            "name": "Streaming and Lakehouse",
            "description": "Event-driven messaging with Kafka, Flink stream processing, and open Lakehouse formats.",
            "icon": "🌊",
            "topics": [
                "Apache Kafka", "Topics", "Partitions", "Producers", "Consumers", "Consumer groups",
                "Event streaming", "Stream processing", "Windowing", "Watermarks", "Late events",
                "Apache Flink", "Delta Lake", "Apache Iceberg", "Apache Hudi",
                "Change Data Capture", "Debezium"
            ]
        },
        {
            "categoryNumber": "5.6",
            "id": "cat-5.6",
            "name": "Production Engineering",
            "description": "Settings management, structured JSON logs, circuit breakers, and production observability.",
            "icon": "🛡️",
            "topics": [
                "Configuration management", "Pydantic Settings", "Structured logging", "Error handling",
                "Circuit breakers", "Secrets management", "Environment variables", "Profiling",
                "Debugging", "Production observability"
            ]
        }
    ]
}

STAGE_6_DATA = {
    "stageNumber": 6,
    "id": "stage-6",
    "title": "STAGE 6 — LLM ENGINEERING, RAG, AGENTS AND MCP",
    "theme": "Build advanced generative AI applications and intelligent agents.",
    "recommendedDuration": "Months 12–15",
    "estimatedHours": 400,
    "accentColor": "#EC4899",
    "objectives": [
        "Master transformer architecture, attention mechanisms, KV caching, and commercial/open-source LLM APIs",
        "Engineer robust system prompts, structured JSON output validation, and prompt-injection security guardrails",
        "Build enterprise-grade hybrid RAG systems with dense/sparse retrieval, reranking, and citation generation",
        "Construct cyclic stateful AI agents using LangGraph with human-in-the-loop and tool permissions",
        "Architect and publish Model Context Protocol (MCP) servers with secure tool, resource, and prompt exposing",
        "Evaluate LLM applications with golden datasets, Ragas metrics, and LLM-as-a-judge harnesses",
        "Fine-tune open-weights models using LoRA, QLoRA, and preference alignment techniques (DPO/RLHF)"
    ],
    "completionChecklist": [
        "One RAG application with citations, hybrid search, and semantic reranking",
        "One autonomous agent with tool selection, cyclic state, and human approval workflow",
        "One functional MCP server connecting external databases to LLM clients",
        "One prompt-injection testing suite with red teaming evaluations",
        "One multimodal RAG application indexing documents with charts, tables, and images",
        "One structured extraction application using Pydantic, Instructor, or Outlines"
    ],
    "categories": [
        {
            "categoryNumber": "6.1",
            "id": "cat-6.1",
            "name": "LLM Foundations and API Engineering",
            "description": "Transformer mechanics, KV caching, tokenization, API clients, and structured JSON outputs.",
            "icon": "🤖",
            "topics": [
                "Large language model fundamentals", "Transformer architecture", "Tokenisation", "BPE",
                "SentencePiece", "Pretraining objectives", "Attention mechanisms", "Flash Attention",
                "GQA", "MQA", "KV caching", "Inference parameters", "Temperature", "Top-p", "Top-k",
                "OpenAI API", "Anthropic API", "Gemini API", "Open-source LLMs", "Function calling",
                "Tool calling", "Structured output", "Pydantic validation", "Instructor",
                "Outlines", "Streaming responses"
            ]
        },
        {
            "categoryNumber": "6.2",
            "id": "cat-6.2",
            "name": "Prompt Engineering and Security",
            "description": "System directives, few-shot conditioning, prompt injection defense, and red teaming.",
            "icon": "🛡️",
            "topics": [
                "System prompts", "Few-shot prompting", "Chain-of-thought limitations",
                "Structured prompting", "Prompt templates", "Prompt versioning", "Prompt injection",
                "Jailbreaks", "Input validation", "Output validation", "Context boundaries",
                "Tool security", "LLM guardrails", "Red teaming"
            ]
        },
        {
            "categoryNumber": "6.3",
            "id": "cat-6.3",
            "name": "Production RAG",
            "description": "Document parsing, chunking strategies, dense/sparse search, reranking, and citation generation.",
            "icon": "📚",
            "topics": [
                "RAG architecture", "Document ingestion", "Parsing", "Chunking", "Embeddings",
                "Vector search", "Dense retrieval", "Sparse retrieval", "Hybrid retrieval", "BM25",
                "Reranking", "Metadata filtering", "Query expansion", "Query rewriting",
                "Context compression", "Citation generation", "Retrieval evaluation", "Ragas",
                "Multimodal RAG", "PDF extraction", "Table extraction", "Image retrieval"
            ]
        },
        {
            "categoryNumber": "6.4",
            "id": "cat-6.4",
            "name": "AI Agents and Multi-step Systems",
            "description": "Agent loop architectures, LangGraph cyclic state machines, memory, and tool execution.",
            "icon": "🕵️",
            "topics": [
                "Agent architecture", "Tool selection", "Function execution", "State management",
                "Planning", "Memory", "Reflection", "Multi-agent systems", "LangGraph",
                "Agent workflows", "Human-in-the-loop", "Tool permissions", "Failure recovery",
                "Agent evaluations", "Agent safety"
            ]
        },
        {
            "categoryNumber": "6.5",
            "id": "cat-6.5",
            "name": "MCP",
            "description": "Model Context Protocol architecture, client-server handshake, tools, and resource security.",
            "icon": "🔌",
            "topics": [
                "Model Context Protocol fundamentals", "MCP architecture", "MCP servers",
                "MCP clients", "Tools", "Resources", "Prompts", "Transport mechanisms",
                "Authentication", "Permission management", "MCP testing", "MCP security",
                "MCP application development"
            ]
        },
        {
            "categoryNumber": "6.6",
            "id": "cat-6.6",
            "name": "Evaluation Engineering",
            "description": "Golden datasets, LLM-as-a-judge frameworks, answer faithfulness, and regression testing.",
            "icon": "⚖️",
            "topics": [
                "LLM evaluation", "Golden datasets", "Groundedness", "Relevance", "Faithfulness",
                "Answer correctness", "Pairwise evaluation", "LLM-as-judge limitations",
                "Human validation", "Continuous evaluation", "Evaluation pipelines",
                "Regression testing"
            ]
        },
        {
            "categoryNumber": "6.7",
            "id": "cat-6.7",
            "name": "LLM Fine-tuning",
            "description": "Parameter-efficient fine-tuning (LoRA/QLoRA), instruction tuning datasets, and DPO alignment.",
            "icon": "🎛️",
            "topics": [
                "Fine-tuning decision frameworks", "Instruction tuning", "Supervised fine-tuning",
                "LoRA", "QLoRA", "PEFT", "TRL", "Dataset preparation", "Preference datasets",
                "DPO", "RLHF fundamentals", "Fine-tuning evaluation"
            ]
        }
    ]
}

STAGE_7_DATA = {
    "stageNumber": 7,
    "id": "stage-7",
    "title": "STAGE 7 — MLOps, LLMOps, CLOUD AND AI PLATFORM ENGINEERING",
    "theme": "Make AI systems reliable, observable, deployable and scalable.",
    "recommendedDuration": "Months 15–17",
    "estimatedHours": 320,
    "accentColor": "#06B6D4",
    "objectives": [
        "Implement end-to-end MLOps lifecycle with MLflow experiment tracking and model registries",
        "Deploy real-time inference microservices with BentoML, TorchServe, or Triton Inference Server",
        "Monitor data and concept drift using Evidently, Prometheus, Grafana, and OpenTelemetry",
        "Manage LLMOps cost tracking, semantic caching, prompt registries, and fallback routing",
        "Provision cloud infrastructure as code (IaC) with Terraform across AWS, GCP, and Kubernetes",
        "Enforce AI governance, ethical audit trails, PII scrubbing, and regulatory compliance (EU AI Act, DPDP)"
    ],
    "completionChecklist": [
        "One reproducible ML training and validation pipeline tracked with MLflow and DVC",
        "One CI/CD deployment pipeline with automated testing, linting, and container build",
        "One model monitoring dashboard tracking latency, request volume, and prediction drift",
        "One data drift analysis report generated with Evidently AI and statistical tests",
        "One LLMOps observability implementation with LangSmith, OpenTelemetry, and cost tracking",
        "One Kubernetes deployment or comparable cloud container orchestration project"
    ],
    "categories": [
        {
            "categoryNumber": "7.1",
            "id": "cat-7.1",
            "name": "MLOps and Reproducibility",
            "description": "Experiment tracking, model registries, data versioning with DVC, and model serving.",
            "icon": "🔄",
            "topics": [
                "MLOps fundamentals", "MLflow", "Experiment tracking", "Model registry",
                "Weights and Biases", "DVC", "Data versioning", "Model versioning", "CI/CD",
                "Training pipelines", "Model validation", "Batch inference", "Real-time inference",
                "BentoML", "TorchServe", "NVIDIA Triton", "Data validation", "Feature freshness",
                "Data lineage"
            ]
        },
        {
            "categoryNumber": "7.2",
            "id": "cat-7.2",
            "name": "Monitoring and Observability",
            "description": "Data drift, concept drift detection, distribution metrics, and Prometheus alerting.",
            "icon": "📊",
            "topics": [
                "Data drift", "Concept drift", "Schema changes", "Distribution monitoring", "PSI",
                "KS-test", "Wasserstein distance", "Evidently", "Prometheus", "Grafana",
                "OpenTelemetry", "Distributed tracing", "Root-cause analysis", "Alerting", "SLOs"
            ]
        },
        {
            "categoryNumber": "7.3",
            "id": "cat-7.3",
            "name": "LLMOps",
            "description": "Prompt registries, token usage tracking, semantic caching, and dynamic model routing.",
            "icon": "🔭",
            "topics": [
                "Prompt registries", "Prompt versioning", "LLM cost tracking", "Token observability",
                "Semantic caching", "LangSmith", "Helicone", "OpenTelemetry for AI",
                "Online evaluation", "User feedback", "Model routing", "Model fallback",
                "Guardrails", "Prompt A/B testing", "Model comparison"
            ]
        },
        {
            "categoryNumber": "7.4",
            "id": "cat-7.4",
            "name": "Cloud and Infrastructure",
            "description": "Cloud fundamentals, Terraform Infrastructure-as-Code, AWS/GCP compute, and disaster recovery.",
            "icon": "☁️",
            "topics": [
                "Cloud fundamentals", "IAM", "Regions", "Networking", "Amazon S3", "EC2",
                "Google Cloud Compute", "SageMaker", "AWS Lambda", "API Gateway", "Terraform",
                "Infrastructure as Code", "FinOps", "Multi-cloud concepts", "Disaster recovery",
                "Backups", "RPO", "RTO"
            ]
        },
        {
            "categoryNumber": "7.5",
            "id": "cat-7.5",
            "name": "Responsible AI and Security",
            "description": "Algorithmic fairness, bias mitigation, model cards, PII masking, and AI governance frameworks.",
            "icon": "⚖️",
            "topics": [
                "Responsible AI fundamentals", "Model fairness", "Reliability", "Privacy",
                "Transparency", "AI governance", "EU AI Act concepts", "India's DPDP Act",
                "Bias mitigation", "Fairlearn", "Model cards", "Dataset cards", "Audit logs",
                "PII protection", "Encryption", "Human oversight"
            ]
        }
    ]
}

STAGE_8_DATA = {
    "stageNumber": 8,
    "id": "stage-8",
    "title": "STAGE 8 — RESEARCH AND ADVANCED AI",
    "theme": "Develop research capability and explore more advanced AI topics.",
    "recommendedDuration": "Months 17–19",
    "estimatedHours": 200,
    "accentColor": "#8B5CF6",
    "objectives": [
        "Systematically read, deconstruct, and critically evaluate frontier peer-reviewed research papers",
        "Implement rigorous paper reproduction protocols, reproducibility logs, and ablation studies",
        "Explore mechanistic interpretability, probing neural representations and attention circuits",
        "Investigate AI safety, alignment paradigms, adversarial red teaming, and synthetic data generation",
        "Master advanced model compression techniques: knowledge distillation, pruning, and low-rank factorization"
    ],
    "completionChecklist": [
        "Read and summarise 20 research papers across arXiv, NeurIPS, ICML, and ICLR",
        "Reproduce two published research results with open source code and reproducibility logs",
        "Publish two deep-dive technical articles explaining complex research breakthroughs",
        "Conduct one formal ablation study quantifying individual architectural component contributions",
        "Publish one benchmark comparison against standardized baselines with statistical variance"
    ],
    "categories": [
        {
            "categoryNumber": "8.1",
            "id": "cat-8.1",
            "name": "Research Skills",
            "description": "Literature review methodology, paper deconstruction, experimental design, and reproduction.",
            "icon": "📑",
            "topics": [
                "Reading research papers", "Understanding abstracts and figures", "Research methodology",
                "Literature reviews", "Paper reproduction", "Reproducibility logs", "Benchmark methodology",
                "Experimental design", "Ablation studies", "Statistical significance", "Variance reporting",
                "Technical blog writing", "Conference research", "arXiv workflows", "Research documentation"
            ]
        },
        {
            "categoryNumber": "8.2",
            "id": "cat-8.2",
            "name": "Advanced AI Topics",
            "description": "Mechanistic interpretability, AI safety, synthetic data, edge computing, and model distillation.",
            "icon": "🔮",
            "topics": [
                "Mechanistic interpretability", "Activation analysis", "Attention analysis", "AI safety",
                "Alignment", "Robustness", "Red teaming", "Synthetic data generation",
                "Synthetic data validation", "Edge AI", "Federated learning", "Secure aggregation",
                "Advanced model compression", "Distillation", "Pruning", "Quantisation",
                "Low-rank methods", "Research benchmarking"
            ]
        }
    ]
}

STAGE_9_DATA = {
    "stageNumber": 9,
    "id": "stage-9",
    "title": "STAGE 9 — CAREER EXECUTION AND INTERVIEW CONVERSION",
    "theme": "Convert technical knowledge, projects and professional experience into career opportunities.",
    "recommendedDuration": "Months 19–21",
    "estimatedHours": 160,
    "accentColor": "#10B981",
    "objectives": [
        "Craft an ATS-optimized, high-impact resume with quantified business metrics and polished flagship projects",
        "Build a compelling online presence with technical blog case studies, demo videos, and GitHub polish",
        "Master technical coding, SQL, machine learning system design, and AI architectural interviews",
        "Execute structured behavioural interviews with the STAR method demonstrating technical leadership",
        "Run an organized, metric-driven job application campaign with targeted company research and warm referrals"
    ],
    "completionChecklist": [
        "One polished resume tailored with quantified impact statements and ATS compliance",
        "Four flagship repositories documented with production READMEs, architecture diagrams, and demos",
        "Four in-depth case-study articles published detailing system design and technical trade-offs",
        "Ten completed mock interviews covering coding, ML system design, and behavioral STAR stories",
        "A properly managed application pipeline tracking outreach, stages, and follow-ups",
        "Meaningful professional networking with engineers and technical leaders in target domain",
        "Evidence-backed interview preparation covering company products, business models, and architectures"
    ],
    "categories": [
        {
            "categoryNumber": "9.1",
            "id": "cat-9.1",
            "name": "Resume, Portfolio and Branding",
            "description": "ATS resume structuring, quantified impact, flagship repository presentation, and portfolio UX.",
            "icon": "💼",
            "topics": [
                "ATS-friendly resumes", "Resume structuring", "Quantified impact", "Keyword optimisation",
                "Flagship project selection", "GitHub repository polish", "Project documentation",
                "Case-study writing", "LinkedIn optimisation", "Portfolio development",
                "Demo videos", "Technical presentation"
            ]
        },
        {
            "categoryNumber": "9.2",
            "id": "cat-9.2",
            "name": "Interview Preparation",
            "description": "Live coding, ML system design frameworks, statistical evaluations, and behavioral STAR mastery.",
            "icon": "🎯",
            "topics": [
                "SQL interview preparation", "Python coding interviews", "DSA patterns",
                "ML conceptual interviews", "ML system design", "AI system design",
                "Statistical interviews", "A/B testing interviews", "Behavioural interviews",
                "STAR methodology", "Mock interviews", "Communication", "Salary negotiation"
            ]
        },
        {
            "categoryNumber": "9.3",
            "id": "cat-9.3",
            "name": "Job Search Execution",
            "description": "Targeted applications, personalized outreach, referral strategies, and interview pipeline tracking.",
            "icon": "🚀",
            "topics": [
                "Targeted job searches", "Role-specific applications", "Company research",
                "Personalised outreach", "Referral strategies", "Application tracking",
                "Interview pipeline management", "Open-source contributions", "Internship applications",
                "Research internship outreach", "Recruiter communication", "Follow-up management"
            ]
        }
    ]
}

ALL_STAGES_RAW = [
    STAGE_0_DATA, STAGE_1_DATA, STAGE_2_DATA, STAGE_3_DATA, STAGE_4_DATA,
    STAGE_5_DATA, STAGE_6_DATA, STAGE_7_DATA, STAGE_8_DATA, STAGE_9_DATA
]

def format_topic(topic_title, stage_id, stage_num, cat_id, cat_name, idx):
    topic_id = f"top-{cat_id.replace('cat-', '')}-{idx}"
    weight = 2
    importance = "Standard"
    xp = 15
    mins = 60
    lower = topic_title.lower()
    
    if any(k in lower for k in ["project", "capstone", "end-to-end", "application", "deployment", "pipeline"]):
        weight = 5
        importance = "MajorPractical"
        xp = 35
        mins = 180
    elif any(k in lower for k in ["architecture", "transformer", "rag", "agents", "mcp", "system design", "distributed"]):
        weight = 4
        importance = "Complex"
        xp = 25
        mins = 120
    elif any(k in lower for k in ["mastery", "principles", "algorithms", "optimization", "deep learning", "calculus", "linear algebra"]):
        weight = 3
        importance = "Important"
        xp = 20
        mins = 90
    elif any(k in lower for k in ["basics", "syntax", "variables", "setup", "introduction", "format"]):
        weight = 1
        importance = "Small"
        xp = 10
        mins = 45

    concepts = [
        f"Core principles and theoretical mechanics of {topic_title}",
        f"Real-world trade-offs, edge cases, and architectural best practices in {cat_name}",
        f"Performance optimization, debugging patterns, and failure modes"
    ]
    
    assignments = [
        f"Implement a hands-on technical drill demonstrating {topic_title}",
        f"Write unit tests or validation checks verifying correct behavior",
        f"Document technical notes, decision rationales, and key takeaways in personal Codex"
    ]
    
    tools = [cat_name.split()[0], "Python", "Git"]
    if "sql" in lower or "database" in lower:
        tools = ["PostgreSQL", "DuckDB", "SQL"]
    elif "docker" in lower or "container" in lower:
        tools = ["Docker", "Docker Compose"]
    elif "rag" in lower or "vector" in lower:
        tools = ["ChromaDB", "pgvector", "LangChain"]
    elif "agent" in lower or "mcp" in lower:
        tools = ["LangGraph", "FastMCP", "OpenAI SDK"]
    elif "dbt" in lower:
        tools = ["dbt-core", "DuckDB", "Snowflake"]

    return {
        "id": topic_id,
        "stageId": stage_id,
        "stageNumber": stage_num,
        "categoryId": cat_id,
        "categoryName": cat_name,
        "topicNumber": idx,
        "title": topic_title,
        "description": f"Master {topic_title} within the {cat_name} domain. Covers foundational concepts, practical engineering implementation, and integration into the broader system.",
        "whyItMatters": f"{topic_title} is a critical milestone for building reliable, production-grade AI/ML and engineering applications. It bridges theoretical fundamentals with real-world technical execution.",
        "concepts": concepts,
        "practicalAssignments": assignments,
        "exampleImplementation": f"# Production implementation pattern for {topic_title}\n# Follow industry best practices, typing, and modular architecture.",
        "librariesAndTools": tools,
        "suggestedResources": [
            f"Official Documentation: {topic_title}",
            f"Deep-Dive Technical Guide & Architecture Notes: {cat_name}"
        ],
        "relatedProjects": [
            f"Hands-on Implementation Project for {topic_title}"
        ],
        "associatedSkills": [cat_name, topic_title.split()[0]],
        "estimatedMinutes": mins,
        "importance": importance,
        "weight": weight,
        "xpReward": xp
    }

def build_stages(raw_stages):
    processed = []
    for s in raw_stages:
        stage_categories = []
        for c in s["categories"]:
            topics = []
            for idx, t in enumerate(c["topics"], 1):
                topics.append(format_topic(t, s["id"], s["stageNumber"], c["id"], c["name"], idx))
            stage_categories.append({
                "id": c["id"],
                "stageId": s["id"],
                "categoryNumber": c["categoryNumber"],
                "name": c["name"],
                "description": c["description"],
                "icon": c["icon"],
                "topics": topics
            })
        processed.append({
            "id": s["id"],
            "stageNumber": s["stageNumber"],
            "title": s["title"],
            "theme": s["theme"],
            "recommendedDuration": s["recommendedDuration"],
            "estimatedHours": s["estimatedHours"],
            "objectives": s["objectives"],
            "completionChecklist": s["completionChecklist"],
            "accentColor": s["accentColor"],
            "categories": stage_categories
        })
    return processed

stages_0_to_4 = build_stages(ALL_STAGES_RAW[:5])
stages_5_to_9 = build_stages(ALL_STAGES_RAW[5:])

def write_ts_file(path, var_name, data):
    with open(path, "w") as f:
        f.write("/**\n * SYSTEM — Explicit AI/ML and Data Science Roadmap Dataset\n * Generated with 100% English Solo Leveling HUD Terminology. Zero Korean / Hangul.\n */\n\n")
        f.write("import type { RoadmapStageItem } from './stages/types.ts';\n\n")
        f.write(f"export const {var_name}: RoadmapStageItem[] = ")
        f.write(json.dumps(data, indent=2))
        f.write(";\n")

os.makedirs("src/constants", exist_ok=True)
write_ts_file("src/constants/stages0to4Data.ts", "STAGES_0_TO_4", stages_0_to_4)
write_ts_file("src/constants/stages5to9Data.ts", "STAGES_5_TO_9", stages_5_to_9)

# Master Aggregator File
with open("src/constants/roadmap10StagesData.ts", "w") as f:
    f.write("""/**
 * SYSTEM — Master 10-Stage AI/ML + Data Science Development Roadmap
 * 
 * Aggregates all 10 stages (Stage 0 to Stage 9) with completely unlocked access,
 * weighted progress computation, and Solo Leveling HUD directives.
 */

import { STAGES_0_TO_4 } from './stages0to4Data.ts';
import { STAGES_5_TO_9 } from './stages5to9Data.ts';
import type { RoadmapStageItem, RoadmapCategoryItem, RoadmapTopicItem } from './stages/types.ts';

export type { RoadmapStageItem, RoadmapCategoryItem, RoadmapTopicItem };

export const ALL_10_ROADMAP_STAGES: RoadmapStageItem[] = [
  ...STAGES_0_TO_4,
  ...STAGES_5_TO_9,
];

export const ROADMAP_STAGES_METADATA = ALL_10_ROADMAP_STAGES.map((s) => ({
  id: s.id,
  stageNumber: s.stageNumber,
  title: s.title,
  theme: s.theme,
  recommendedDuration: s.recommendedDuration,
  estimatedHours: s.estimatedHours,
  accentColor: s.accentColor,
  categoryCount: s.categories.length,
  totalTopics: s.categories.reduce((acc, c) => acc + c.topics.length, 0),
  totalXp: s.categories.reduce(
    (acc, c) => acc + c.topics.reduce((tAcc, t) => tAcc + t.xpReward, 0),
    0
  ),
}));

export const ALL_ROADMAP_TOPICS_FLAT: RoadmapTopicItem[] = ALL_10_ROADMAP_STAGES.flatMap(
  (s) => s.categories.flatMap((c) => c.topics)
);

export const TOPIC_BY_ID_MAP = new Map<string, RoadmapTopicItem>(
  ALL_ROADMAP_TOPICS_FLAT.map((t) => [t.id, t])
);
""")

print("Successfully compiled stages0to4Data.ts, stages5to9Data.ts, and roadmap10StagesData.ts!")
