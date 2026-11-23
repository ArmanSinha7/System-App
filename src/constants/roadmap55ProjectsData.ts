/**
 * SYSTEM — 55 Milestone Portfolio Projects Dataset
 *
 * All 55 flagship portfolio projects across four progression tiers:
 * - Micro (25 projects, 50-75 XP)
 * - Core (15 projects, 150-200 XP)
 * - Production (10 projects, 350-500 XP)
 * - Elite (5 projects, 800-1000 XP)
 *
 * 100% in English with Solo Leveling HUD terminology.
 * Zero Korean / Hangul characters. Zero placeholders.
 */

export type ProjectTier = 'Micro' | 'Core' | 'Production' | 'Elite';
export type ProjectDifficulty = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export interface ProjectChecklistItem {
  id: string;
  title: string;
}

export type ProjectStatus = 'not_started' | 'in_progress' | 'completed' | 'needs_review';

export interface PortfolioProjectItem {
  id: string;
  title: string;
  tier: ProjectTier;
  category: string;
  difficulty: ProjectDifficulty;
  description: string;
  expectedOutcome: string;
  suggestedStack: string[];
  linkedSkills: string[];
  checklist: ProjectChecklistItem[];
  xpReward: number;
  estimatedHours: number;
  status: ProjectStatus;
}

export const MICRO_PROJECTS: PortfolioProjectItem[] = [
  {
    "id": "proj-micro-1",
    "title": "CLI Task Tracker & Hunter Quest Log",
    "tier": "Micro",
    "category": "Programming & Utilities",
    "difficulty": "Beginner",
    "description": "Build an interactive command-line task and hunter quest tracking utility featuring ANSI colored output, category filters, priority flags, and atomic JSON persistence.",
    "expectedOutcome": "A fully functional terminal tool to create, inspect, mark complete, and filter quests with state preserved across sessions.",
    "suggestedStack": [
      "Python",
      "Typer",
      "Rich",
      "JSON"
    ],
    "linkedSkills": [
      "Python",
      "OOP",
      "Software Engineering"
    ],
    "checklist": [
      {
        "id": "pm1-1",
        "title": "Design quest data schema with ID, title, difficulty, status, and timestamp"
      },
      {
        "id": "pm1-2",
        "title": "Implement CLI argument parser with Typer supporting add, list, and complete commands"
      },
      {
        "id": "pm1-3",
        "title": "Format terminal tables and status badges with Rich library"
      },
      {
        "id": "pm1-4",
        "title": "Persist quest entries reliably to local JSON file with error handling"
      },
      {
        "id": "pm1-5",
        "title": "Add priority flags and category filtering in list command"
      }
    ],
    "xpReward": 60,
    "estimatedHours": 6,
    "status": "not_started"
  },
  {
    "id": "proj-micro-2",
    "title": "Kaggle Real Estate Exploratory Data Analysis",
    "tier": "Micro",
    "category": "Data Science & Analytics",
    "difficulty": "Beginner",
    "description": "Conduct thorough exploratory data analysis on the classic Ames housing dataset, isolating missing value patterns, skewness transformations, and high-impact price determinants.",
    "expectedOutcome": "A publication-grade Jupyter Notebook containing clean data transformations, correlation matrices, and distribution visualizations.",
    "suggestedStack": [
      "Python",
      "Pandas",
      "Seaborn",
      "Matplotlib"
    ],
    "linkedSkills": [
      "NumPy",
      "Pandas",
      "EDA",
      "Data Visualisation"
    ],
    "checklist": [
      {
        "id": "pm2-1",
        "title": "Ingest tabular housing dataset and analyze schema data types"
      },
      {
        "id": "pm2-2",
        "title": "Profile missing values and apply median/mode imputation strategies"
      },
      {
        "id": "pm2-3",
        "title": "Generate Pearson and Spearman correlation heatmaps for target sale price"
      },
      {
        "id": "pm2-4",
        "title": "Perform log-transformation on skewed price distributions"
      },
      {
        "id": "pm2-5",
        "title": "Synthesize key insights and feature importance findings in a markdown summary"
      }
    ],
    "xpReward": 65,
    "estimatedHours": 8,
    "status": "not_started"
  },
  {
    "id": "proj-micro-3",
    "title": "Automated Web Scraper & Price Monitor",
    "tier": "Micro",
    "category": "Data Engineering & Scripting",
    "difficulty": "Beginner",
    "description": "Construct an automated web scraper that extracts hardware component pricing daily from e-commerce listings, parses raw HTML, and saves records into a SQLite database.",
    "expectedOutcome": "A scheduled crawler script that safely respects robots.txt, normalizes price strings, and maintains historical price tables.",
    "suggestedStack": [
      "Python",
      "BeautifulSoup4",
      "Requests",
      "SQLite"
    ],
    "linkedSkills": [
      "Python",
      "Databases",
      "SQL"
    ],
    "checklist": [
      {
        "id": "pm3-1",
        "title": "Inspect DOM structures and establish CSS selector rules for target product pages"
      },
      {
        "id": "pm3-2",
        "title": "Implement robust HTTP request logic with user-agent rotation and retries"
      },
      {
        "id": "pm3-3",
        "title": "Parse and sanitize price strings, removing currency symbols and commas"
      },
      {
        "id": "pm3-4",
        "title": "Initialize SQLite schema and execute upsert queries for daily records"
      },
      {
        "id": "pm3-5",
        "title": "Log execution statistics and price change alerts to console"
      }
    ],
    "xpReward": 65,
    "estimatedHours": 8,
    "status": "not_started"
  },
  {
    "id": "proj-micro-4",
    "title": "Markdown Hunter Codex Terminal Reader",
    "tier": "Micro",
    "category": "Software Engineering",
    "difficulty": "Beginner",
    "description": "Implement a high-speed terminal markdown reader and indexer with syntax highlighting, header outline tree navigation, and fuzzy keyword search.",
    "expectedOutcome": "A snappy CLI utility capable of loading large local markdown knowledge vaults and rendering rich formatted views directly in the shell.",
    "suggestedStack": [
      "Python",
      "Click",
      "Rich",
      "Pygments"
    ],
    "linkedSkills": [
      "Python",
      "Software Engineering",
      "DSA"
    ],
    "checklist": [
      {
        "id": "pm4-1",
        "title": "Scan root directory and discover all markdown document files"
      },
      {
        "id": "pm4-2",
        "title": "Parse AST headers (H1-H6) to build an outline tree structure"
      },
      {
        "id": "pm4-3",
        "title": "Render code blocks with Pygments syntax highlighting in Rich console"
      },
      {
        "id": "pm4-4",
        "title": "Implement rapid fuzzy title and keyword search across codex files"
      },
      {
        "id": "pm4-5",
        "title": "Support interactive terminal pager navigation"
      }
    ],
    "xpReward": 55,
    "estimatedHours": 6,
    "status": "not_started"
  },
  {
    "id": "proj-micro-5",
    "title": "Binary Search Tree & Graph Traversal Visualizer",
    "tier": "Micro",
    "category": "Computer Science & DSA",
    "difficulty": "Beginner",
    "description": "Create an interactive browser-based visualizer rendering Binary Search Tree insertions, rotations, and BFS/DFS graph traversals step-by-step.",
    "expectedOutcome": "An animated canvas application allowing users to insert numbers, step through traversal frames, and inspect algorithmic call stacks.",
    "suggestedStack": [
      "TypeScript",
      "HTML5 Canvas",
      "CSS3"
    ],
    "linkedSkills": [
      "DSA",
      "JavaScript",
      "TypeScript"
    ],
    "checklist": [
      {
        "id": "pm5-1",
        "title": "Implement BST node class with left and right pointers and recursive insert"
      },
      {
        "id": "pm5-2",
        "title": "Calculate node 2D canvas coordinates dynamically based on tree depth and subtree width"
      },
      {
        "id": "pm5-3",
        "title": "Implement step-by-step BFS queue traversal with color-coded visit states"
      },
      {
        "id": "pm5-4",
        "title": "Implement DFS recursive traversal with visual call-stack representation"
      },
      {
        "id": "pm5-5",
        "title": "Add play, pause, speed control, and reset buttons to the UI"
      }
    ],
    "xpReward": 70,
    "estimatedHours": 10,
    "status": "not_started"
  },
  {
    "id": "proj-micro-6",
    "title": "Statistical Hypothesis Testing Workbench",
    "tier": "Micro",
    "category": "Mathematics & Statistics",
    "difficulty": "Beginner",
    "description": "Build an automated statistical testing toolkit that executes Two-Sample t-tests, Mann-Whitney U tests, Chi-Square independence checks, and normality diagnostics.",
    "expectedOutcome": "A modular Python package that ingests sample data, checks parametric assumptions, outputs p-values, and generates effect size confidence intervals.",
    "suggestedStack": [
      "Python",
      "SciPy",
      "Statsmodels",
      "Matplotlib"
    ],
    "linkedSkills": [
      "Probability",
      "Statistics",
      "Experimental Design"
    ],
    "checklist": [
      {
        "id": "pm6-1",
        "title": "Implement Shapiro-Wilk and Levene tests for normality and homoscedasticity verification"
      },
      {
        "id": "pm6-2",
        "title": "Route data automatically to parametric (Student t-test) or non-parametric (Mann-Whitney) tests"
      },
      {
        "id": "pm6-3",
        "title": "Calculate Cohen d effect sizes and 95 percent confidence intervals"
      },
      {
        "id": "pm6-4",
        "title": "Generate QQ plots and distribution comparison histograms"
      },
      {
        "id": "pm6-5",
        "title": "Export structured statistical test summary report to console and markdown"
      }
    ],
    "xpReward": 65,
    "estimatedHours": 8,
    "status": "not_started"
  },
  {
    "id": "proj-micro-7",
    "title": "SQL Retail Sales Performance Analytics Engine",
    "tier": "Micro",
    "category": "Data Analysis & SQL",
    "difficulty": "Beginner",
    "description": "Author a comprehensive suite of analytical SQL scripts against a relational retail database executing cohort retention, running totals, and RFM customer segmentation.",
    "expectedOutcome": "A production SQL script repository containing CTEs, window functions, and indexing strategies delivering sub-second reporting queries.",
    "suggestedStack": [
      "PostgreSQL",
      "SQL",
      "pgAdmin"
    ],
    "linkedSkills": [
      "SQL",
      "DBMS",
      "Analytics Engineering"
    ],
    "checklist": [
      {
        "id": "pm7-1",
        "title": "Populate normalized schema with customers, orders, items, and products"
      },
      {
        "id": "pm7-2",
        "title": "Write window function queries computing rolling 30-day revenue and month-over-month growth"
      },
      {
        "id": "pm7-3",
        "title": "Compute customer monthly cohort retention grids using self-joins and grouping"
      },
      {
        "id": "pm7-4",
        "title": "Implement RFM (Recency, Frequency, Monetary) quintile scoring with NTILE()"
      },
      {
        "id": "pm7-5",
        "title": "Analyze query execution plans using EXPLAIN ANALYZE and add B-tree indexes"
      }
    ],
    "xpReward": 70,
    "estimatedHours": 8,
    "status": "not_started"
  },
  {
    "id": "proj-micro-8",
    "title": "Vectorized Linear Regression from Scratch",
    "tier": "Micro",
    "category": "Machine Learning Fundamentals",
    "difficulty": "Intermediate",
    "description": "Implement Ordinary Least Squares linear regression using pure NumPy with vectorized Batch Gradient Descent, L1/L2 regularization, and closed-form Normal Equation.",
    "expectedOutcome": "A scikit-learn compatible estimator class with fit, predict, score methods, loss history tracking, and mathematical derivation notes.",
    "suggestedStack": [
      "Python",
      "NumPy",
      "Matplotlib"
    ],
    "linkedSkills": [
      "Linear Algebra",
      "Calculus",
      "Supervised Learning"
    ],
    "checklist": [
      {
        "id": "pm8-1",
        "title": "Derive MSE cost function gradient with respect to weight vector and bias"
      },
      {
        "id": "pm8-2",
        "title": "Implement vectorized gradient descent loop without Python loops over rows"
      },
      {
        "id": "pm8-3",
        "title": "Add Ridge (L2) and Lasso (L1) penalty terms to gradient updates"
      },
      {
        "id": "pm8-4",
        "title": "Implement closed-form Normal Equation with matrix inversion and pseudoinverse fallback"
      },
      {
        "id": "pm8-5",
        "title": "Plot training cost curve versus iterations to verify convergence"
      }
    ],
    "xpReward": 75,
    "estimatedHours": 10,
    "status": "not_started"
  },
  {
    "id": "proj-micro-9",
    "title": "Binary Logistic Classifier Benchmark",
    "tier": "Micro",
    "category": "Machine Learning",
    "difficulty": "Beginner",
    "description": "Train and benchmark logistic regression models on medical classification datasets, evaluating ROC-AUC, precision-recall trade-offs, and decision boundary calibration.",
    "expectedOutcome": "A calibrated classification pipeline complete with confusion matrices, threshold optimization curves, and feature coefficient interpretation.",
    "suggestedStack": [
      "Python",
      "Scikit-Learn",
      "Seaborn"
    ],
    "linkedSkills": [
      "Supervised Learning",
      "Model Evaluation",
      "Feature Engineering"
    ],
    "checklist": [
      {
        "id": "pm9-1",
        "title": "Standardize numerical features using StandardScaler within a scikit-learn Pipeline"
      },
      {
        "id": "pm9-2",
        "title": "Train LogisticRegression with cross-validation and hyperparameter tuning"
      },
      {
        "id": "pm9-3",
        "title": "Compute ROC-AUC curve and Precision-Recall curve across probability thresholds"
      },
      {
        "id": "pm9-4",
        "title": "Calibrate probabilities using Platt Scaling or Isotonic Regression"
      },
      {
        "id": "pm9-5",
        "title": "Extract and visualize top odds-ratio feature coefficients"
      }
    ],
    "xpReward": 65,
    "estimatedHours": 8,
    "status": "not_started"
  },
  {
    "id": "proj-micro-10",
    "title": "Image Filtering & Edge Detection Matrix Kernel",
    "tier": "Micro",
    "category": "Computer Vision & Math",
    "difficulty": "Intermediate",
    "description": "Develop a 2D convolution engine from scratch applying Sobel edge detection, Gaussian blur, Laplacian sharpening, and adaptive thresholding to raw image matrices.",
    "expectedOutcome": "A standalone image filtering script demonstrating spatial domain convolutions without high-level library abstraction blackboxes.",
    "suggestedStack": [
      "Python",
      "NumPy",
      "OpenCV",
      "Pillow"
    ],
    "linkedSkills": [
      "Linear Algebra",
      "Computer Vision",
      "NumPy"
    ],
    "checklist": [
      {
        "id": "pm10-1",
        "title": "Implement arbitrary (2k+1)x(2k+1) 2D convolution kernel function with zero-padding"
      },
      {
        "id": "pm10-2",
        "title": "Generate Gaussian kernel weights analytically given sigma radius"
      },
      {
        "id": "pm10-3",
        "title": "Apply Sobel X and Y operators and calculate gradient magnitude and direction"
      },
      {
        "id": "pm10-4",
        "title": "Implement non-maximum suppression for crisp edge thinning"
      },
      {
        "id": "pm10-5",
        "title": "Compare manual convolution runtime against OpenCV optimized functions"
      }
    ],
    "xpReward": 70,
    "estimatedHours": 8,
    "status": "not_started"
  },
  {
    "id": "proj-micro-11",
    "title": "Async Focus Session & Habit REST API",
    "tier": "Micro",
    "category": "Backend & Engineering",
    "difficulty": "Intermediate",
    "description": "Construct a high-performance REST API providing full CRUD operations for player focus intervals, daily habits, and XP progression with Pydantic validation.",
    "expectedOutcome": "An OpenAPI-documented backend service featuring structured error handling, asynchronous database sessions, and automated unit test fixtures.",
    "suggestedStack": [
      "Python",
      "FastAPI",
      "Pydantic",
      "SQLite",
      "Pytest"
    ],
    "linkedSkills": [
      "FastAPI",
      "REST APIs",
      "Backend"
    ],
    "checklist": [
      {
        "id": "pm11-1",
        "title": "Define Pydantic v2 data models with rigorous field validators and schemas"
      },
      {
        "id": "pm11-2",
        "title": "Configure asynchronous SQLAlchemy 2.0 or SQLModel session engine"
      },
      {
        "id": "pm11-3",
        "title": "Implement REST endpoints for habits, completions, and streak calculations"
      },
      {
        "id": "pm11-4",
        "title": "Implement custom exception handlers returning standardized error JSON envelopes"
      },
      {
        "id": "pm11-5",
        "title": "Write comprehensive pytest suite with AsyncClient testing all routes"
      }
    ],
    "xpReward": 75,
    "estimatedHours": 10,
    "status": "not_started"
  },
  {
    "id": "proj-micro-12",
    "title": "Interactive Athlete Metric Dashboard in Streamlit",
    "tier": "Micro",
    "category": "Data Visualisation & BI",
    "difficulty": "Beginner",
    "description": "Build a multi-page interactive web application displaying workout volume progression, heart-rate zones, and body composition trends with dynamic date filtering.",
    "expectedOutcome": "A responsive web dashboard deployed locally or on cloud with interactive charts, summary KPI cards, and CSV export capabilities.",
    "suggestedStack": [
      "Python",
      "Streamlit",
      "Plotly",
      "Pandas"
    ],
    "linkedSkills": [
      "BI",
      "Data Visualisation",
      "Pandas"
    ],
    "checklist": [
      {
        "id": "pm12-1",
        "title": "Set up Streamlit multi-page structure with sidebar navigation"
      },
      {
        "id": "pm12-2",
        "title": "Build dynamic date-range selector and workout metric filter controls"
      },
      {
        "id": "pm12-3",
        "title": "Render interactive Plotly line charts for weekly volume and tonnage progression"
      },
      {
        "id": "pm12-4",
        "title": "Create KPI summary cards with delta indicators versus previous period"
      },
      {
        "id": "pm12-5",
        "title": "Add one-click CSV export button for processed metric tables"
      }
    ],
    "xpReward": 65,
    "estimatedHours": 8,
    "status": "not_started"
  },
  {
    "id": "proj-micro-13",
    "title": "Containerized Python Microservice with Multi-Stage Docker",
    "tier": "Micro",
    "category": "Engineering & DevOps",
    "difficulty": "Intermediate",
    "description": "Package a Python web service using minimal multi-stage Docker builds, non-root user security execution, environment variable configuration, and health checks.",
    "expectedOutcome": "A hardened, lightweight Docker container image under 80MB configured with automated health probes and Docker Compose orchestration.",
    "suggestedStack": [
      "Docker",
      "Alpine Linux",
      "Python",
      "Docker Compose"
    ],
    "linkedSkills": [
      "Docker",
      "CI/CD",
      "Engineering"
    ],
    "checklist": [
      {
        "id": "pm13-1",
        "title": "Write multi-stage Dockerfile separating builder dependencies from slim runtime"
      },
      {
        "id": "pm13-2",
        "title": "Configure dedicated non-root user and group with least-privilege permissions"
      },
      {
        "id": "pm13-3",
        "title": "Add HEALTHCHECK instruction hitting service ping endpoint"
      },
      {
        "id": "pm13-4",
        "title": "Compose multi-service stack with Redis dependency and shared network bridge"
      },
      {
        "id": "pm13-5",
        "title": "Validate image security and vulnerability footprint using docker scout"
      }
    ],
    "xpReward": 70,
    "estimatedHours": 8,
    "status": "not_started"
  },
  {
    "id": "proj-micro-14",
    "title": "Local Semantic Sentence Similarity Matcher",
    "tier": "Micro",
    "category": "Generative AI & NLP",
    "difficulty": "Intermediate",
    "description": "Implement a semantic deduplication and similarity search script comparing user text queries against an offline document corpus using small embedding models.",
    "expectedOutcome": "A fast command-line matching utility computing cosine similarity over dense vector representations with ranking output.",
    "suggestedStack": [
      "Python",
      "Sentence-Transformers",
      "NumPy",
      "PyTorch"
    ],
    "linkedSkills": [
      "Embeddings",
      "Vector Search",
      "Deep Learning"
    ],
    "checklist": [
      {
        "id": "pm14-1",
        "title": "Load lightweight all-MiniLM-L6-v2 embedding model locally"
      },
      {
        "id": "pm14-2",
        "title": "Batch encode document paragraphs into normalized 384-dimensional dense vectors"
      },
      {
        "id": "pm14-3",
        "title": "Implement vectorized cosine similarity dot product matrix calculation in NumPy"
      },
      {
        "id": "pm14-4",
        "title": "Rank top-k closest matches and output similarity confidence scores"
      },
      {
        "id": "pm14-5",
        "title": "Measure batch encoding latency on CPU across varying text lengths"
      }
    ],
    "xpReward": 75,
    "estimatedHours": 10,
    "status": "not_started"
  },
  {
    "id": "proj-micro-15",
    "title": "Git Repository Commit Velocity & Activity Heatmap",
    "tier": "Micro",
    "category": "Developer Tooling",
    "difficulty": "Beginner",
    "description": "Extract local git commit histories from any repository and generate GitHub-style contribution heatmaps, author impact metrics, and churn graphs.",
    "expectedOutcome": "A command-line analytics script generating SVG/PNG calendar heatmaps and author contribution breakdowns from raw git commit logs.",
    "suggestedStack": [
      "Python",
      "GitPython",
      "Matplotlib",
      "Pandas"
    ],
    "linkedSkills": [
      "Python",
      "Data Visualisation",
      "Software Engineering"
    ],
    "checklist": [
      {
        "id": "pm15-1",
        "title": "Traverse local repository commits using GitPython interface"
      },
      {
        "id": "pm15-2",
        "title": "Aggregate commits by date, day of week, and hour of day"
      },
      {
        "id": "pm15-3",
        "title": "Calculate lines added, deleted, and churn ratio per author"
      },
      {
        "id": "pm15-4",
        "title": "Render 52-week calendar matrix heatmap using Matplotlib or Seaborn"
      },
      {
        "id": "pm15-5",
        "title": "Save high-resolution summary report image to local workspace"
      }
    ],
    "xpReward": 60,
    "estimatedHours": 6,
    "status": "not_started"
  },
  {
    "id": "proj-micro-16",
    "title": "C Dynamic Memory Allocator & Cache Simulator",
    "tier": "Micro",
    "category": "Systems & Computer Science",
    "difficulty": "Intermediate",
    "description": "Write a basic explicit-free-list heap memory allocator in C featuring custom malloc, free, and coalescing, accompanied by an L1 cache hit/miss simulator.",
    "expectedOutcome": "A compiled C library demonstrating pointer arithmetic, block headers, payload alignment, and memory fragmentation minimization.",
    "suggestedStack": [
      "C",
      "GCC",
      "Make",
      "Valgrind"
    ],
    "linkedSkills": [
      "C",
      "OS",
      "System Design"
    ],
    "checklist": [
      {
        "id": "pm16-1",
        "title": "Define 8-byte aligned memory block headers with size and allocation status bit"
      },
      {
        "id": "pm16-2",
        "title": "Implement first-fit search across explicit doubly-linked free block list"
      },
      {
        "id": "pm16-3",
        "title": "Implement block splitting on allocation and immediate 4-way coalescing on free"
      },
      {
        "id": "pm16-4",
        "title": "Build direct-mapped and 2-way set-associative cache line simulator"
      },
      {
        "id": "pm16-5",
        "title": "Profile memory leak freedom and boundary safety using Valgrind"
      }
    ],
    "xpReward": 75,
    "estimatedHours": 12,
    "status": "not_started"
  },
  {
    "id": "proj-micro-17",
    "title": "TF-IDF & Naive Bayes Text Sentiment Classifier",
    "tier": "Micro",
    "category": "Natural Language Processing",
    "difficulty": "Beginner",
    "description": "Build a classic NLP pipeline utilizing tokenization, stopword filtering, n-gram TF-IDF vectorization, and Multinomial Naive Bayes for text classification.",
    "expectedOutcome": "A text sentiment classification script with high accuracy, fast inference speed, and interpretable top predictive feature words.",
    "suggestedStack": [
      "Python",
      "Scikit-Learn",
      "NLTK"
    ],
    "linkedSkills": [
      "Supervised Learning",
      "Feature Engineering",
      "Probability"
    ],
    "checklist": [
      {
        "id": "pm17-1",
        "title": "Preprocess text corpus with lowercasing, regex cleaning, and lemmatization"
      },
      {
        "id": "pm17-2",
        "title": "Extract unigram and bigram TF-IDF sparse feature matrices with min_df threshold"
      },
      {
        "id": "pm17-3",
        "title": "Train MultinomialNB model with Laplace additive smoothing"
      },
      {
        "id": "pm17-4",
        "title": "Evaluate classification report (precision, recall, f1-score) on holdout test set"
      },
      {
        "id": "pm17-5",
        "title": "Extract and inspect top 20 most informative positive and negative tokens"
      }
    ],
    "xpReward": 65,
    "estimatedHours": 8,
    "status": "not_started"
  },
  {
    "id": "proj-micro-18",
    "title": "Asynchronous Weather Alert Webhook Daemon",
    "tier": "Micro",
    "category": "Backend & Networking",
    "difficulty": "Beginner",
    "description": "Create an asynchronous background polling daemon that queries public weather APIs and dispatches alerts via Discord or Telegram webhooks when thresholds cross.",
    "expectedOutcome": "A resilient daemon running with exponential backoff, rate limiting, and structured logging of network status codes.",
    "suggestedStack": [
      "Python",
      "Aiohttp",
      "Asyncio",
      "Logging"
    ],
    "linkedSkills": [
      "Python",
      "Networks",
      "REST APIs"
    ],
    "checklist": [
      {
        "id": "pm18-1",
        "title": "Configure asyncio event loop with scheduled non-blocking polling intervals"
      },
      {
        "id": "pm18-2",
        "title": "Execute async HTTP GET requests to Open-Meteo or OpenWeather API with aiohttp"
      },
      {
        "id": "pm18-3",
        "title": "Evaluate alert trigger rules (temperature extremes, precipitation forecast)"
      },
      {
        "id": "pm18-4",
        "title": "Dispatch rich embedded payload to incoming webhook endpoint"
      },
      {
        "id": "pm18-5",
        "title": "Implement exponential backoff retry handler for transient 5xx network errors"
      }
    ],
    "xpReward": 60,
    "estimatedHours": 6,
    "status": "not_started"
  },
  {
    "id": "proj-micro-19",
    "title": "Concurrent TCP Network Port Scanner",
    "tier": "Micro",
    "category": "Networking & Security",
    "difficulty": "Intermediate",
    "description": "Develop a concurrent IPv4/IPv6 port scanner utilizing low-level socket programming and thread pools to identify open network services.",
    "expectedOutcome": "A fast network utility with adjustable socket timeouts, banner grabbing, and standard service identification.",
    "suggestedStack": [
      "Python",
      "Sockets",
      "ThreadPoolExecutor"
    ],
    "linkedSkills": [
      "Networks",
      "OS",
      "Python"
    ],
    "checklist": [
      {
        "id": "pm19-1",
        "title": "Parse CLI target hostname or IP CIDR range and port interval parameters"
      },
      {
        "id": "pm19-2",
        "title": "Implement non-blocking socket connect probe with configurable timeout"
      },
      {
        "id": "pm19-3",
        "title": "Distribute port probing tasks across ThreadPoolExecutor workers"
      },
      {
        "id": "pm19-4",
        "title": "Perform simple banner grab on open ports (HTTP, SSH, SMTP) to detect service versions"
      },
      {
        "id": "pm19-5",
        "title": "Output formatted summary table of open ports, services, and scan latency"
      }
    ],
    "xpReward": 70,
    "estimatedHours": 8,
    "status": "not_started"
  },
  {
    "id": "proj-micro-20",
    "title": "K-Means Customer Behavioral Segmentation",
    "tier": "Micro",
    "category": "Unsupervised Machine Learning",
    "difficulty": "Beginner",
    "description": "Apply K-Means clustering to synthetic transaction logs, determining optimal cluster counts via Elbow method and Silhouette coefficient analysis.",
    "expectedOutcome": "A cluster profiling report describing persona archetypes along with interactive 3D PCA projection plots.",
    "suggestedStack": [
      "Python",
      "Scikit-Learn",
      "Plotly",
      "Pandas"
    ],
    "linkedSkills": [
      "Unsupervised Learning",
      "Data Science",
      "Linear Algebra"
    ],
    "checklist": [
      {
        "id": "pm20-1",
        "title": "Engineer customer-level behavioral metrics (average spend, frequency, categories)"
      },
      {
        "id": "pm20-2",
        "title": "Normalize feature scales using PowerTransformer or RobustScaler"
      },
      {
        "id": "pm20-3",
        "title": "Compute inertia across k=2 to k=10 to plot the Elbow curve"
      },
      {
        "id": "pm20-4",
        "title": "Calculate Silhouette scores and evaluate cluster separation quality"
      },
      {
        "id": "pm20-5",
        "title": "Reduce dimensions to 3D via PCA and render interactive Plotly scatter plot"
      }
    ],
    "xpReward": 65,
    "estimatedHours": 8,
    "status": "not_started"
  },
  {
    "id": "proj-micro-21",
    "title": "Personal Ledger & Expense Analyzer with DuckDB",
    "tier": "Micro",
    "category": "Data Analytics & Databases",
    "difficulty": "Beginner",
    "description": "Implement a local embedded analytics CLI tool using DuckDB to parse messy bank statements, categorize expenses, and run OLAP aggregation queries.",
    "expectedOutcome": "A zero-setup local data warehouse tool running SQL queries on multi-megabyte CSV/Parquet files in milliseconds.",
    "suggestedStack": [
      "Python",
      "DuckDB",
      "Polars",
      "Typer"
    ],
    "linkedSkills": [
      "Polars",
      "SQL",
      "Analytics Engineering"
    ],
    "checklist": [
      {
        "id": "pm21-1",
        "title": "Ingest bank statement CSV files into DuckDB in-memory tables without pre-copying"
      },
      {
        "id": "pm21-2",
        "title": "Build regex pattern matching rules to categorize merchant transaction descriptions"
      },
      {
        "id": "pm21-3",
        "title": "Write OLAP SQL queries computing monthly category run-rates and savings ratios"
      },
      {
        "id": "pm21-4",
        "title": "Export cleaned ledger tables to columnar Parquet format on disk"
      },
      {
        "id": "pm21-5",
        "title": "Benchmark DuckDB query speed against raw Pandas on million-row CSVs"
      }
    ],
    "xpReward": 70,
    "estimatedHours": 8,
    "status": "not_started"
  },
  {
    "id": "proj-micro-22",
    "title": "PyTorch Multi-Layer Perceptron Digit Classifier",
    "tier": "Micro",
    "category": "Deep Learning Fundamentals",
    "difficulty": "Intermediate",
    "description": "Construct and train a custom feedforward neural network in PyTorch on MNIST, implementing forward passes, CrossEntropy loss, and Adam backpropagation.",
    "expectedOutcome": "A trained PyTorch model achieving >98% test accuracy with learning curves and misclassified sample inspection.",
    "suggestedStack": [
      "Python",
      "PyTorch",
      "Torchvision",
      "Matplotlib"
    ],
    "linkedSkills": [
      "Deep Learning",
      "Neural Networks",
      "PyTorch"
    ],
    "checklist": [
      {
        "id": "pm22-1",
        "title": "Build torch.utils.data.DataLoader with batching, shuffling, and normalization"
      },
      {
        "id": "pm22-2",
        "title": "Define nn.Module architecture with Linear layers, ReLU activations, and Dropout"
      },
      {
        "id": "pm22-3",
        "title": "Write explicit training and validation epoch loops with optimizer zero_grad"
      },
      {
        "id": "pm22-4",
        "title": "Track loss and accuracy curves per epoch and plot convergence"
      },
      {
        "id": "pm22-5",
        "title": "Visualize confusion matrix and display top ambiguous misclassified images"
      }
    ],
    "xpReward": 75,
    "estimatedHours": 10,
    "status": "not_started"
  },
  {
    "id": "proj-micro-23",
    "title": "LLM Prompt Engineering & Few-Shot Evaluation Harness",
    "tier": "Micro",
    "category": "Generative AI & Evaluation",
    "difficulty": "Beginner",
    "description": "Design an automated prompt evaluation harness that systematically tests zero-shot, few-shot, and chain-of-thought prompts against a labeled test suite.",
    "expectedOutcome": "A benchmark test runner reporting accuracy, output consistency, token costs, and JSON schema adherence.",
    "suggestedStack": [
      "Python",
      "OpenAI SDK",
      "Pydantic",
      "Tabulate"
    ],
    "linkedSkills": [
      "Prompt Engineering",
      "LLMs",
      "Evaluation"
    ],
    "checklist": [
      {
        "id": "pm23-1",
        "title": "Construct prompt templates for zero-shot, few-shot, and chain-of-thought strategies"
      },
      {
        "id": "pm23-2",
        "title": "Define strict expected JSON output schema using Pydantic BaseModel"
      },
      {
        "id": "pm23-3",
        "title": "Execute prompt batch over 50 test cases and capture raw responses"
      },
      {
        "id": "pm23-4",
        "title": "Validate response parseability and calculate exact-match and semantic accuracy"
      },
      {
        "id": "pm23-5",
        "title": "Tabulate latency, token consumption, and cost comparison across prompt variations"
      }
    ],
    "xpReward": 65,
    "estimatedHours": 8,
    "status": "not_started"
  },
  {
    "id": "proj-micro-24",
    "title": "Sliding Window In-Memory Rate Limiter",
    "tier": "Micro",
    "category": "System Design & Backend",
    "difficulty": "Intermediate",
    "description": "Implement a thread-safe sliding window log and token bucket rate limiter middleware preventing denial-of-service spikes on HTTP endpoints.",
    "expectedOutcome": "A standalone reusable middleware module accompanied by rigorous concurrent load tests verifying exact request rejection limits.",
    "suggestedStack": [
      "Python",
      "FastAPI",
      "Threading",
      "Collections"
    ],
    "linkedSkills": [
      "System Design",
      "Backend",
      "Software Engineering"
    ],
    "checklist": [
      {
        "id": "pm24-1",
        "title": "Implement sliding window timestamp log algorithm using deque and mutex locks"
      },
      {
        "id": "pm24-2",
        "title": "Implement token bucket refill algorithm with burst capacity support"
      },
      {
        "id": "pm24-3",
        "title": "Package algorithms into a FastAPI BaseHTTPMiddleware layer"
      },
      {
        "id": "pm24-4",
        "title": "Return standard HTTP 429 Too Many Requests headers (Retry-After, X-RateLimit-Limit)"
      },
      {
        "id": "pm24-5",
        "title": "Simulate 500 concurrent client threads and assert exact boundary enforcement"
      }
    ],
    "xpReward": 70,
    "estimatedHours": 8,
    "status": "not_started"
  },
  {
    "id": "proj-micro-25",
    "title": "Sorting & Search Algorithm Benchmarking Engine",
    "tier": "Micro",
    "category": "Algorithms & Performance",
    "difficulty": "Beginner",
    "description": "Build a rigorous performance benchmark comparing QuickSort, MergeSort, TimSort, and RadixSort across various array distributions with statistical variance bounds.",
    "expectedOutcome": "An empirical asymptotic runtime comparison tool producing publication-ready scaling plots against theoretical Big-O curves.",
    "suggestedStack": [
      "Python",
      "NumPy",
      "Matplotlib",
      "Timeit"
    ],
    "linkedSkills": [
      "DSA",
      "Computer Science",
      "Software Engineering"
    ],
    "checklist": [
      {
        "id": "pm25-1",
        "title": "Implement QuickSort with 3-way Dutch National Flag partitioning"
      },
      {
        "id": "pm25-2",
        "title": "Implement iterative bottom-up MergeSort and LSD RadixSort"
      },
      {
        "id": "pm25-3",
        "title": "Generate random, sorted, reversed, and few-unique integer input arrays of scale N=10^2 to 10^6"
      },
      {
        "id": "pm25-4",
        "title": "Measure execution times with standard deviation over 10 repeated trials"
      },
      {
        "id": "pm25-5",
        "title": "Plot empirical time vs N on log-log axes fitted with O(N log N) reference curves"
      }
    ],
    "xpReward": 60,
    "estimatedHours": 6,
    "status": "not_started"
  }
];

export const CORE_PROJECTS: PortfolioProjectItem[] = [
  {
    "id": "proj-core-1",
    "title": "Production Customer Churn Prediction System",
    "tier": "Core",
    "category": "Applied Machine Learning",
    "difficulty": "Intermediate",
    "description": "Engineer an end-to-end customer churn prediction pipeline incorporating imbalanced data handling (SMOTE), XGBoost modeling, SHAP explanations, and a Streamlit UI.",
    "expectedOutcome": "A production-ready predictive system deployed with automated feature pipelines, model serialization, and interactive churn explanation dashboard.",
    "suggestedStack": [
      "Python",
      "Scikit-Learn",
      "XGBoost",
      "SHAP",
      "Streamlit",
      "Docker"
    ],
    "linkedSkills": [
      "Supervised Learning",
      "Feature Engineering",
      "Explainability",
      "Model Evaluation"
    ],
    "checklist": [
      {
        "id": "pc1-1",
        "title": "Perform exploratory data analysis and engineer recency, usage ratio, and customer tenure features"
      },
      {
        "id": "pc1-2",
        "title": "Handle class imbalance using SMOTE and tune hyperparameter grids via Stratified K-Fold CV"
      },
      {
        "id": "pc1-3",
        "title": "Train and evaluate XGBoost vs LightGBM models optimizing for PR-AUC and Recall"
      },
      {
        "id": "pc1-4",
        "title": "Compute SHAP TreeExplainer values for global feature impact and individual customer waterfall plots"
      },
      {
        "id": "pc1-5",
        "title": "Build Streamlit app allowing account managers to simulate feature changes and predict churn risk"
      },
      {
        "id": "pc1-6",
        "title": "Containerize complete application with Docker and freeze dependency requirements"
      }
    ],
    "xpReward": 175,
    "estimatedHours": 25,
    "status": "not_started"
  },
  {
    "id": "proj-core-2",
    "title": "Modern Analytics Stack with dbt, Postgres & DuckDB",
    "tier": "Core",
    "category": "Analytics & Data Engineering",
    "difficulty": "Intermediate",
    "description": "Architect a dimensional data warehouse transformation pipeline using dbt-core, staging-intermediate-marts layered architecture, generic tests, and documentation.",
    "expectedOutcome": "A modular, fully tested dbt repository creating dimensional star schemas with automated data quality assertions and lineage DAGs.",
    "suggestedStack": [
      "dbt-core",
      "PostgreSQL",
      "DuckDB",
      "SQL",
      "Docker"
    ],
    "linkedSkills": [
      "Analytics Engineering",
      "SQL",
      "Data Engineering",
      "Databases"
    ],
    "checklist": [
      {
        "id": "pc2-1",
        "title": "Design dimensional star schema with fact_orders, dim_customers, and dim_products"
      },
      {
        "id": "pc2-2",
        "title": "Build modular dbt transformation layers: staging (clean/cast), intermediate, and marts"
      },
      {
        "id": "pc2-3",
        "title": "Implement incremental materialization with unique key upserts for high-volume order events"
      },
      {
        "id": "pc2-4",
        "title": "Configure schema assertions: not_null, unique, accepted_values, and foreign key relationships"
      },
      {
        "id": "pc2-5",
        "title": "Author custom dbt singular tests ensuring order total balances match line item sums"
      },
      {
        "id": "pc2-6",
        "title": "Generate dbt docs and interactive data lineage DAG graph"
      }
    ],
    "xpReward": 180,
    "estimatedHours": 28,
    "status": "not_started"
  },
  {
    "id": "proj-core-3",
    "title": "Real-Time WebSocket Financial Ticker & Order Book",
    "tier": "Core",
    "category": "Distributed Systems & Web",
    "difficulty": "Advanced",
    "description": "Build a low-latency real-time market data streaming server pushing simulated order book depth, level-2 trade ticks, and candlestick charts over WebSockets.",
    "expectedOutcome": "A high-throughput WebSocket service with Redis pub/sub backplane and React frontend rendering canvas-based candlestick charts at 60 FPS.",
    "suggestedStack": [
      "Python",
      "FastAPI",
      "WebSockets",
      "Redis",
      "React",
      "TypeScript"
    ],
    "linkedSkills": [
      "Backend",
      "Networks",
      "System Design",
      "TypeScript"
    ],
    "checklist": [
      {
        "id": "pc3-1",
        "title": "Design order book matching simulator maintaining sorted bid and ask price ladders"
      },
      {
        "id": "pc3-2",
        "title": "Build FastAPI WebSocket connection manager supporting subscription channels"
      },
      {
        "id": "pc3-3",
        "title": "Implement Redis Pub/Sub message broker to scale broadcast across multiple server workers"
      },
      {
        "id": "pc3-4",
        "title": "Construct React TypeScript frontend client maintaining local client-side order book state"
      },
      {
        "id": "pc3-5",
        "title": "Render high-frequency real-time candlestick charts with Lightweight-Charts canvas library"
      },
      {
        "id": "pc3-6",
        "title": "Implement heartbeat ping-pong protocol and automatic client reconnection with backoff"
      }
    ],
    "xpReward": 190,
    "estimatedHours": 35,
    "status": "not_started"
  },
  {
    "id": "proj-core-4",
    "title": "Hybrid Semantic & BM25 Vector Search Engine",
    "tier": "Core",
    "category": "Information Retrieval & AI",
    "difficulty": "Intermediate",
    "description": "Construct a hybrid search engine combining sparse BM25 lexical retrieval and dense vector embeddings with Reciprocal Rank Fusion (RRF) for optimal relevance.",
    "expectedOutcome": "A high-recall search service exposing REST endpoints for document ingestion, indexing, and fused hybrid ranking.",
    "suggestedStack": [
      "Python",
      "FastAPI",
      "Qdrant",
      "Rank-BM25",
      "Sentence-Transformers"
    ],
    "linkedSkills": [
      "Vector Search",
      "Embeddings",
      "Reranking",
      "Generative AI"
    ],
    "checklist": [
      {
        "id": "pc4-1",
        "title": "Implement BM25 inverted index for exact keyword matching and term frequency scoring"
      },
      {
        "id": "pc4-2",
        "title": "Deploy local Qdrant vector database instance and configure HNSW collection parameters"
      },
      {
        "id": "pc4-3",
        "title": "Generate dense embeddings using SentenceTransformers for semantic retrieval"
      },
      {
        "id": "pc4-4",
        "title": "Implement Reciprocal Rank Fusion (RRF) algorithm to combine sparse and dense rank lists"
      },
      {
        "id": "pc4-5",
        "title": "Build FastAPI endpoints for document upsert, search query, and score breakdown"
      },
      {
        "id": "pc4-6",
        "title": "Evaluate Mean Reciprocal Rank (MRR) and NDCG@10 on a labeled domain benchmark dataset"
      }
    ],
    "xpReward": 185,
    "estimatedHours": 30,
    "status": "not_started"
  },
  {
    "id": "proj-core-5",
    "title": "Enterprise Technical Documentation RAG Assistant",
    "tier": "Core",
    "category": "Generative AI & LLMs",
    "difficulty": "Intermediate",
    "description": "Develop a full-stack Retrieval-Augmented Generation assistant over thousands of markdown and PDF technical manuals featuring recursive chunking and source attribution.",
    "expectedOutcome": "A production-grade RAG application with citations, hallucination guards, conversation session memory, and streaming responses.",
    "suggestedStack": [
      "Python",
      "LangChain",
      "ChromaDB",
      "FastAPI",
      "React",
      "OpenAI API"
    ],
    "linkedSkills": [
      "RAG",
      "LLMs",
      "Prompt Engineering",
      "Vector Search"
    ],
    "checklist": [
      {
        "id": "pc5-1",
        "title": "Implement document ingestion pipeline parsing markdown, PDF, and code files with metadata tags"
      },
      {
        "id": "pc5-2",
        "title": "Apply RecursiveCharacterTextSplitter with token-aware chunk size and overlap"
      },
      {
        "id": "pc5-3",
        "title": "Index document chunks into ChromaDB with metadata filtering support"
      },
      {
        "id": "pc5-4",
        "title": "Implement multi-query expansion and contextual compression retrieval"
      },
      {
        "id": "pc5-5",
        "title": "Stream LLM token responses via Server-Sent Events (SSE) with interactive citation badges"
      },
      {
        "id": "pc5-6",
        "title": "Evaluate RAG Triad (Context Relevance, Groundedness, Answer Relevance) using TruLens"
      }
    ],
    "xpReward": 195,
    "estimatedHours": 35,
    "status": "not_started"
  },
  {
    "id": "proj-core-6",
    "title": "Real-Time Edge Computer Vision Defect Detection",
    "tier": "Core",
    "category": "Computer Vision & Deep Learning",
    "difficulty": "Intermediate",
    "description": "Train and fine-tune a YOLOv8 object detection model on industrial defect imagery, export to ONNX runtime, and build a real-time inspection video pipeline.",
    "expectedOutcome": "An optimized edge vision pipeline processing video streams with bounding box defect annotations and automated alerts for quality control.",
    "suggestedStack": [
      "Python",
      "Ultralytics YOLOv8",
      "PyTorch",
      "OpenCV",
      "ONNX Runtime",
      "FastAPI"
    ],
    "linkedSkills": [
      "Computer Vision",
      "PyTorch",
      "Deep Learning",
      "Model Serving"
    ],
    "checklist": [
      {
        "id": "pc6-1",
        "title": "Annotate and organize industrial defect dataset in YOLO format with train/val/test splits"
      },
      {
        "id": "pc6-2",
        "title": "Fine-tune YOLOv8 nano/small model with transfer learning on PyTorch GPU"
      },
      {
        "id": "pc6-3",
        "title": "Evaluate precision, recall, and mAP@0.5:0.95 across all defect classes"
      },
      {
        "id": "pc6-4",
        "title": "Export trained model weights to ONNX format with half-precision FP16 optimization"
      },
      {
        "id": "pc6-5",
        "title": "Build multi-threaded OpenCV video capture pipeline with ONNX Runtime inference"
      },
      {
        "id": "pc6-6",
        "title": "Trigger webhooks and log snapshots when defect confidence exceeds threshold"
      }
    ],
    "xpReward": 190,
    "estimatedHours": 32,
    "status": "not_started"
  },
  {
    "id": "proj-core-7",
    "title": "Hierarchical Time-Series Demand Forecasting Engine",
    "tier": "Core",
    "category": "Machine Learning & Time Series",
    "difficulty": "Intermediate",
    "description": "Build a multi-echelon retail inventory forecasting pipeline combining statistical Prophet/Statsforecast models and gradient boosted regression with lag features.",
    "expectedOutcome": "An automated time-series forecasting service producing point forecasts, prediction intervals, and backtested MAPE/RMSE scores across product hierarchies.",
    "suggestedStack": [
      "Python",
      "Statsforecast",
      "LightGBM",
      "Polars",
      "Plotly"
    ],
    "linkedSkills": [
      "Polars",
      "Machine Learning",
      "Feature Engineering",
      "Data Science"
    ],
    "checklist": [
      {
        "id": "pc7-1",
        "title": "Process historical retail sales into clean daily series using fast Polars dataframe operations"
      },
      {
        "id": "pc7-2",
        "title": "Generate rolling window aggregations, lag features (7, 14, 28 days), and calendar Fourier terms"
      },
      {
        "id": "pc7-3",
        "title": "Train fast statistical models (AutoARIMA, ETS) using Nixtla Statsforecast in parallel"
      },
      {
        "id": "pc7-4",
        "title": "Train LightGBM multi-step regressor with expanding window cross-validation"
      },
      {
        "id": "pc7-5",
        "title": "Reconcile hierarchical forecasts from SKU level up to store and national levels"
      },
      {
        "id": "pc7-6",
        "title": "Plot forecast fan charts with 80 percent and 95 percent prediction intervals in Plotly"
      }
    ],
    "xpReward": 180,
    "estimatedHours": 30,
    "status": "not_started"
  },
  {
    "id": "proj-core-8",
    "title": "Distributed Asynchronous Task Queue & Worker Daemon",
    "tier": "Core",
    "category": "Systems & Engineering",
    "difficulty": "Advanced",
    "description": "Implement a distributed background job queue system from scratch in Python using Redis streams, supporting delayed execution, retries with jitter, and dead-letter queues.",
    "expectedOutcome": "A robust worker daemon handling process pooling, graceful shutdown signals, concurrency limits, and a real-time web monitoring UI.",
    "suggestedStack": [
      "Python",
      "Redis",
      "Multiprocessing",
      "FastAPI",
      "HTML/Tailwind"
    ],
    "linkedSkills": [
      "System Design",
      "OS",
      "Backend",
      "Software Engineering"
    ],
    "checklist": [
      {
        "id": "pc8-1",
        "title": "Design job protocol with message serialization, UUID tracking, and parameter packing"
      },
      {
        "id": "pc8-2",
        "title": "Implement Redis Sorted Sets for delayed and scheduled task execution timers"
      },
      {
        "id": "pc8-3",
        "title": "Build multi-process worker pool listening to Redis Consumer Groups with ACK confirmations"
      },
      {
        "id": "pc8-4",
        "title": "Implement exponential backoff retries with randomized jitter to prevent thundering herds"
      },
      {
        "id": "pc8-5",
        "title": "Route poison pill jobs to a Dead-Letter Queue (DLQ) after max retry exhaustion"
      },
      {
        "id": "pc8-6",
        "title": "Build lightweight FastAPI dashboard showing active workers, queue depth, and throughput"
      }
    ],
    "xpReward": 200,
    "estimatedHours": 40,
    "status": "not_started"
  },
  {
    "id": "proj-core-9",
    "title": "Seq2Seq Neural Machine Translation with Transformer Attention",
    "tier": "Core",
    "category": "Deep Learning & NLP",
    "difficulty": "Advanced",
    "description": "Implement a sequence-to-sequence translation model in raw PyTorch featuring Multi-Head Self-Attention, positional encodings, beam search decoding, and BLEU evaluation.",
    "expectedOutcome": "A complete custom transformer training script translating bilingual parallel corpora with attention weight visualization matrices.",
    "suggestedStack": [
      "Python",
      "PyTorch",
      "Hugging Face Datasets",
      "SacreBLEU"
    ],
    "linkedSkills": [
      "Transformers",
      "Neural Networks",
      "PyTorch",
      "Deep Learning"
    ],
    "checklist": [
      {
        "id": "pc9-1",
        "title": "Implement sinusoidal positional encoding formulas and additive scaled dot-product attention"
      },
      {
        "id": "pc9-2",
        "title": "Build Multi-Head Attention layer with query, key, value projection weight splits"
      },
      {
        "id": "pc9-3",
        "title": "Assemble full Encoder-Decoder Transformer with LayerNorm and FeedForward sublayers"
      },
      {
        "id": "pc9-4",
        "title": "Train model on bilingual parallel corpus with label smoothed CrossEntropy loss and warmup schedule"
      },
      {
        "id": "pc9-5",
        "title": "Implement Autoregressive Beam Search decoder with length penalty normalization"
      },
      {
        "id": "pc9-6",
        "title": "Compute SacreBLEU score against reference translations and plot cross-attention heatmaps"
      }
    ],
    "xpReward": 200,
    "estimatedHours": 40,
    "status": "not_started"
  },
  {
    "id": "proj-core-10",
    "title": "Offline-to-Online Feature Store with Feast & Redis",
    "tier": "Core",
    "category": "Machine Learning Engineering",
    "difficulty": "Advanced",
    "description": "Design and deploy an enterprise feature store architecture using Feast, PostgreSQL/Parquet for offline batch training, and low-latency Redis for online inference.",
    "expectedOutcome": "A unified feature definition repository preventing training-serving skew with automated point-in-time correct historical feature joins.",
    "suggestedStack": [
      "Feast",
      "Redis",
      "PostgreSQL",
      "Scikit-Learn",
      "Docker"
    ],
    "linkedSkills": [
      "MLOps",
      "Feature Engineering",
      "Databases",
      "Model Serving"
    ],
    "checklist": [
      {
        "id": "pc10-1",
        "title": "Define Feast FeatureView schemas, entity keys, and data sources in Python configuration"
      },
      {
        "id": "pc10-2",
        "title": "Set up PostgreSQL and Parquet files as the offline batch historical feature store"
      },
      {
        "id": "pc10-3",
        "title": "Deploy Redis cluster as low-latency online key-value feature store"
      },
      {
        "id": "pc10-4",
        "title": "Execute Feast materialize jobs to sync fresh offline aggregations to Redis"
      },
      {
        "id": "pc10-5",
        "title": "Generate point-in-time correct historical training datasets preventing future feature leakage"
      },
      {
        "id": "pc10-6",
        "title": "Serve real-time inference predictions using sub-5ms online feature lookups from Redis"
      }
    ],
    "xpReward": 190,
    "estimatedHours": 35,
    "status": "not_started"
  },
  {
    "id": "proj-core-11",
    "title": "Audio Transcription & Semantic Meeting Synthesizer",
    "tier": "Core",
    "category": "Multimodal AI & Speech",
    "difficulty": "Intermediate",
    "description": "Create an automated meeting intelligence pipeline leveraging OpenAI Whisper for voice-to-text, speaker diarization, and LLM-driven structured action item extraction.",
    "expectedOutcome": "A web service where users upload audio recordings and receive timestamped transcripts, speaker breakdowns, and key decision summaries.",
    "suggestedStack": [
      "Python",
      "Whisper",
      "Pyannote.audio",
      "FastAPI",
      "LangChain"
    ],
    "linkedSkills": [
      "Audio AI",
      "Multimodal AI",
      "LLMs",
      "Generative AI"
    ],
    "checklist": [
      {
        "id": "pc11-1",
        "title": "Implement audio chunking and preprocessing with FFmpeg normalization to 16kHz mono"
      },
      {
        "id": "pc11-2",
        "title": "Execute Whisper automatic speech recognition (ASR) to extract word-level timestamps"
      },
      {
        "id": "pc11-3",
        "title": "Apply Pyannote.audio speaker diarization pipeline to cluster individual speaker turns"
      },
      {
        "id": "pc11-4",
        "title": "Align transcription word timestamps with diarized speaker segment windows"
      },
      {
        "id": "pc11-5",
        "title": "Prompt LLM with structured schemas to generate executive summaries and action items"
      },
      {
        "id": "pc11-6",
        "title": "Build FastAPI upload endpoint and export formatted HTML/Markdown meeting notes"
      }
    ],
    "xpReward": 185,
    "estimatedHours": 30,
    "status": "not_started"
  },
  {
    "id": "proj-core-12",
    "title": "Serverless Analytics Lakehouse with DuckDB & Apache Iceberg",
    "tier": "Core",
    "category": "Data Engineering",
    "difficulty": "Advanced",
    "description": "Build an ACID-compliant analytics lakehouse table architecture using Apache Iceberg, MinIO S3 object storage, and DuckDB/PyIceberg for zero-copy queries.",
    "expectedOutcome": "A modern data lakehouse demonstrating snapshot isolation, schema evolution, time-travel queries, and partition pruning on Parquet data files.",
    "suggestedStack": [
      "Python",
      "PyIceberg",
      "DuckDB",
      "MinIO (S3)",
      "Docker"
    ],
    "linkedSkills": [
      "Data Engineering",
      "Databases",
      "SQL",
      "System Design"
    ],
    "checklist": [
      {
        "id": "pc12-1",
        "title": "Spin up local MinIO S3-compatible object storage and configure bucket credentials"
      },
      {
        "id": "pc12-2",
        "title": "Initialize Iceberg table catalog with PyIceberg specifying partition specs"
      },
      {
        "id": "pc12-3",
        "title": "Append streaming batch data into partitioned Parquet files with Iceberg metadata commits"
      },
      {
        "id": "pc12-4",
        "title": "Perform schema evolution: add and rename columns without rewriting existing data files"
      },
      {
        "id": "pc12-5",
        "title": "Execute time-travel queries in DuckDB reading snapshot states at historical timestamps"
      },
      {
        "id": "pc12-6",
        "title": "Benchmark partition pruning scan speed against unpartitioned flat files"
      }
    ],
    "xpReward": 195,
    "estimatedHours": 36,
    "status": "not_started"
  },
  {
    "id": "proj-core-13",
    "title": "Graph Neural Network for Transaction Fraud Detection",
    "tier": "Core",
    "category": "Advanced Machine Learning",
    "difficulty": "Advanced",
    "description": "Construct a Graph Convolutional Network (GCN / GraphSAGE) in PyTorch Geometric on heterogeneous financial graphs to classify anomalous and fraudulent accounts.",
    "expectedOutcome": "A trained GNN pipeline outperforming standard tabular tree baselines on relational fraud datasets with t-SNE node embedding visualizations.",
    "suggestedStack": [
      "Python",
      "PyTorch Geometric",
      "NetworkX",
      "Scikit-Learn"
    ],
    "linkedSkills": [
      "Deep Learning",
      "Neural Networks",
      "Supervised Learning",
      "Linear Algebra"
    ],
    "checklist": [
      {
        "id": "pc13-1",
        "title": "Transform transaction records into bipartite graph of users, cards, and merchant nodes"
      },
      {
        "id": "pc13-2",
        "title": "Construct PyTorch Geometric Data object with node feature tensors and edge indices"
      },
      {
        "id": "pc13-3",
        "title": "Implement 2-layer GraphSAGE architecture with neighborhood aggregation and dropout"
      },
      {
        "id": "pc13-4",
        "title": "Train with weighted Focal Loss to address extreme positive fraud class scarcity"
      },
      {
        "id": "pc13-5",
        "title": "Evaluate inductive test node classification against standard tabular XGBoost baseline"
      },
      {
        "id": "pc13-6",
        "title": "Extract learned node embeddings and generate 2D t-SNE fraud cluster visualization"
      }
    ],
    "xpReward": 195,
    "estimatedHours": 38,
    "status": "not_started"
  },
  {
    "id": "proj-core-14",
    "title": "Autonomous Multi-Tool Research Agent with Tool Calling",
    "tier": "Core",
    "category": "Generative AI & Agents",
    "difficulty": "Intermediate",
    "description": "Build a goal-directed autonomous research agent using structured tool calling, self-reflection loops, web scraping tools, and a dynamic execution planner.",
    "expectedOutcome": "An autonomous agent that breaks complex queries into sub-tasks, queries external APIs, synthesizes disparate facts, and compiles Markdown briefing docs.",
    "suggestedStack": [
      "Python",
      "LangGraph",
      "FastAPI",
      "Pydantic",
      "Tavily API"
    ],
    "linkedSkills": [
      "Agents",
      "LLMs",
      "Prompt Engineering",
      "MCP"
    ],
    "checklist": [
      {
        "id": "pc14-1",
        "title": "Define state graph with nodes for planner, tool executor, synthesizer, and critic"
      },
      {
        "id": "pc14-2",
        "title": "Implement tool bindings for web search, Python code execution, and file system I/O"
      },
      {
        "id": "pc14-3",
        "title": "Implement ReAct (Reasoning and Acting) iterative loop with state memory checkpointing"
      },
      {
        "id": "pc14-4",
        "title": "Add self-critique reflection node validating answer completeness against initial objective"
      },
      {
        "id": "pc14-5",
        "title": "Implement recursion limits and token budget circuit breakers to prevent infinite loops"
      },
      {
        "id": "pc14-6",
        "title": "Compile finalized findings into formatted research briefing with cited source links"
      }
    ],
    "xpReward": 190,
    "estimatedHours": 32,
    "status": "not_started"
  },
  {
    "id": "proj-core-15",
    "title": "Event-Driven Microservices Architecture with Apache Kafka",
    "tier": "Core",
    "category": "Distributed Systems & Engineering",
    "difficulty": "Advanced",
    "description": "Design and deploy an event-driven order processing system with multiple decoupled microservices communicating through partitioned Apache Kafka event streams.",
    "expectedOutcome": "A production-grade distributed architecture demonstrating consumer groups, idempotency, event schema contracts with Avro, and failure dead-lettering.",
    "suggestedStack": [
      "Apache Kafka",
      "FastAPI",
      "PostgreSQL",
      "Docker Compose",
      "Python"
    ],
    "linkedSkills": [
      "Kafka",
      "Data Engineering",
      "System Design",
      "Backend"
    ],
    "checklist": [
      {
        "id": "pc15-1",
        "title": "Spin up multi-broker Kafka cluster with Zookeeper/KRaft via Docker Compose"
      },
      {
        "id": "pc15-2",
        "title": "Define strict JSON or Avro schemas for OrderCreated, PaymentProcessed, and StockUpdated events"
      },
      {
        "id": "pc15-3",
        "title": "Build producer service with idempotent writes and message delivery acknowledgments (acks=all)"
      },
      {
        "id": "pc15-4",
        "title": "Implement independent consumer microservices assigned to dedicated consumer groups"
      },
      {
        "id": "pc15-5",
        "title": "Enforce transactional outbox pattern to guarantee atomic database updates and event publishing"
      },
      {
        "id": "pc15-6",
        "title": "Simulate network partitions and verify at-least-once processing without message loss"
      }
    ],
    "xpReward": 200,
    "estimatedHours": 42,
    "status": "not_started"
  }
];

export const PRODUCTION_PROJECTS: PortfolioProjectItem[] = [
  {
    "id": "proj-prod-1",
    "title": "Enterprise MLOps Platform with CI/CD & Automated Retraining",
    "tier": "Production",
    "category": "Production AI & MLOps",
    "difficulty": "Advanced",
    "description": "Architect a complete end-to-end MLOps platform featuring automated data validation (Great Expectations), MLflow experiment tracking, DVC data versioning, GitHub Actions CI/CD, and Kubernetes canary deployments.",
    "expectedOutcome": "A battle-tested production MLOps system that automatically triggers retraining upon drift detection and safely deploys containerized models with zero downtime.",
    "suggestedStack": [
      "Python",
      "MLflow",
      "DVC",
      "Great Expectations",
      "FastAPI",
      "Docker",
      "Kubernetes",
      "GitHub Actions"
    ],
    "linkedSkills": [
      "MLOps",
      "CI/CD",
      "Model Serving",
      "Monitoring",
      "Kubernetes",
      "Docker"
    ],
    "checklist": [
      {
        "id": "pp1-1",
        "title": "Configure DVC with remote S3/GCS backend for versioning dataset snapshots alongside git tags"
      },
      {
        "id": "pp1-2",
        "title": "Implement Great Expectations validation suites enforcing schema invariants on incoming data batches"
      },
      {
        "id": "pp1-3",
        "title": "Deploy centralized MLflow tracking server logging hyperparameters, metrics, and artifact artifacts"
      },
      {
        "id": "pp1-4",
        "title": "Author GitHub Actions workflow automating linting, testing, model training, and Docker image build"
      },
      {
        "id": "pp1-5",
        "title": "Deploy model inference service to Kubernetes with readiness/liveness probes and Horizontal Pod Autoscaler"
      },
      {
        "id": "pp1-6",
        "title": "Implement automated data drift monitoring using Evidently AI triggering retraining webhooks"
      }
    ],
    "xpReward": 420,
    "estimatedHours": 80,
    "status": "not_started"
  },
  {
    "id": "proj-prod-2",
    "title": "Multi-Tenant Enterprise RAG Platform with RBAC & Reranking",
    "tier": "Production",
    "category": "Generative AI Systems",
    "difficulty": "Advanced",
    "description": "Build an enterprise-grade Retrieval-Augmented Generation SaaS backend supporting multi-tenant document isolation, role-based access control, cross-encoder reranking, and sub-second semantic retrieval.",
    "expectedOutcome": "A production multi-tenant API serving filtered vector queries across millions of tokens with cryptographic document isolation, audit logs, and Cohere/bge reranking.",
    "suggestedStack": [
      "FastAPI",
      "PostgreSQL",
      "Qdrant",
      "Cohere Rerank",
      "Redis",
      "Docker",
      "React"
    ],
    "linkedSkills": [
      "RAG",
      "Vector Search",
      "Reranking",
      "LLMOps",
      "Databases",
      "Backend"
    ],
    "checklist": [
      {
        "id": "pp2-1",
        "title": "Implement multi-tenant namespace partitioning in Qdrant with tenant payload filters"
      },
      {
        "id": "pp2-2",
        "title": "Enforce Role-Based Access Control (RBAC) ensuring users only retrieve permitted documents"
      },
      {
        "id": "pp2-3",
        "title": "Integrate two-stage retrieval: top-100 bi-encoder retrieval followed by top-5 cross-encoder rerank"
      },
      {
        "id": "pp2-4",
        "title": "Implement Redis semantic cache for frequent query embeddings cutting API latency by 60 percent"
      },
      {
        "id": "pp2-5",
        "title": "Build administrative analytics dashboard showing query volume, token costs, and user satisfaction"
      },
      {
        "id": "pp2-6",
        "title": "Perform load testing with Locust asserting sub-800ms P95 latency at 100 concurrent users"
      }
    ],
    "xpReward": 450,
    "estimatedHours": 90,
    "status": "not_started"
  },
  {
    "id": "proj-prod-3",
    "title": "High-Throughput Streaming Anomaly Detection with Flink & ClickHouse",
    "tier": "Production",
    "category": "Real-Time Data Engineering",
    "difficulty": "Advanced",
    "description": "Implement a real-time event streaming pipeline processing 50,000+ events per second using Apache Kafka, Apache Flink for stateful windowed aggregations, ClickHouse for storage, and Grafana for live telemetry.",
    "expectedOutcome": "A distributed stream processing system detecting operational metric anomalies within 200ms of occurrence and persisting compressed time-series columnar records.",
    "suggestedStack": [
      "Apache Kafka",
      "Apache Flink",
      "ClickHouse",
      "Docker",
      "Grafana",
      "Python"
    ],
    "linkedSkills": [
      "Kafka",
      "Spark",
      "Data Engineering",
      "Monitoring",
      "System Design"
    ],
    "checklist": [
      {
        "id": "pp3-1",
        "title": "Configure high-throughput multi-partition Kafka topic handling synthetic IoT sensor telemetry"
      },
      {
        "id": "pp3-2",
        "title": "Develop Apache Flink stateful streaming job with sliding event-time windows and watermarks"
      },
      {
        "id": "pp3-3",
        "title": "Implement dynamic Z-score and Isolation Forest streaming anomaly detection algorithms"
      },
      {
        "id": "pp3-4",
        "title": "Sink processed metric aggregates into ClickHouse with MergeTree columnar storage engine"
      },
      {
        "id": "pp3-5",
        "title": "Design Grafana dashboards visualizing streaming queries with sub-second refresh rates"
      },
      {
        "id": "pp3-6",
        "title": "Demonstrate fault tolerance through Flink savepoints and state recovery during worker failure"
      }
    ],
    "xpReward": 440,
    "estimatedHours": 85,
    "status": "not_started"
  },
  {
    "id": "proj-prod-4",
    "title": "Enterprise LLM Gateway, Guardrails & FinOps Observability",
    "tier": "Production",
    "category": "LLMOps & Infrastructure",
    "difficulty": "Advanced",
    "description": "Deploy a high-availability reverse proxy gateway for corporate LLM workloads featuring semantic caching, PII redaction guardrails, budget rate-limiting, failover routing, and OpenTelemetry distributed tracing.",
    "expectedOutcome": "A central proxy handling all enterprise model inference calls, cutting redundant token costs by 35% through Redis semantic caching and logging latency metrics.",
    "suggestedStack": [
      "FastAPI",
      "Guardrails AI",
      "Redis",
      "OpenTelemetry",
      "Prometheus",
      "Grafana"
    ],
    "linkedSkills": [
      "LLMOps",
      "Monitoring",
      "Responsible AI",
      "Evaluation",
      "Backend"
    ],
    "checklist": [
      {
        "id": "pp4-1",
        "title": "Build reverse proxy router dispatching across OpenAI, Anthropic, and local vLLM endpoints with failover"
      },
      {
        "id": "pp4-2",
        "title": "Implement bidirectional input and output guardrails filtering PII, prompt injections, and toxicity"
      },
      {
        "id": "pp4-3",
        "title": "Set up Redis-based embedding cache returning cached completions on 0.95+ cosine query matches"
      },
      {
        "id": "pp4-4",
        "title": "Implement team token budgets, rate limits, and hard monthly financial circuit breakers"
      },
      {
        "id": "pp4-5",
        "title": "Instrument OpenTelemetry tracing capturing prompt tokens, completion tokens, and latency spans"
      },
      {
        "id": "pp4-6",
        "title": "Expose Prometheus metrics for scrapers and build Prometheus/Grafana cost analytics boards"
      }
    ],
    "xpReward": 400,
    "estimatedHours": 75,
    "status": "not_started"
  },
  {
    "id": "proj-prod-5",
    "title": "Two-Tower Deep Retrieval Recommendation Engine",
    "tier": "Production",
    "category": "Recommender Systems & Scalable ML",
    "difficulty": "Advanced",
    "description": "Design and train a two-tower deep neural network for large-scale recommendation (user and candidate item towers) in PyTorch, indexing item embeddings into Milvus and serving with Triton Inference Server.",
    "expectedOutcome": "A scalable personalized recommendation pipeline returning top-100 candidates from a 10M item catalogue in under 15 milliseconds.",
    "suggestedStack": [
      "PyTorch",
      "Milvus",
      "Triton Inference Server",
      "Redis",
      "Docker",
      "Scikit-Learn"
    ],
    "linkedSkills": [
      "Recommender Systems",
      "Deep Learning",
      "Model Serving",
      "Vector Search"
    ],
    "checklist": [
      {
        "id": "pp5-1",
        "title": "Design user tower (demographics, interaction history) and item tower (categories, text embeddings)"
      },
      {
        "id": "pp5-2",
        "title": "Train two-tower architecture using in-batch negative sample cross-entropy loss"
      },
      {
        "id": "pp5-3",
        "title": "Export candidate item representations and index into Milvus distributed vector database with IVF-PQ"
      },
      {
        "id": "pp5-4",
        "title": "Deploy trained user tower model onto NVIDIA Triton Inference Server with dynamic batching"
      },
      {
        "id": "pp5-5",
        "title": "Implement real-time recommendation API: encode user vector and execute sub-10ms ANN search"
      },
      {
        "id": "pp5-6",
        "title": "Evaluate Hit Rate@10, NDCG@10, and coverage metrics on historical test splits"
      }
    ],
    "xpReward": 460,
    "estimatedHours": 95,
    "status": "not_started"
  },
  {
    "id": "proj-prod-6",
    "title": "Autonomous Coding & Pull Request Maintenance Agent via MCP",
    "tier": "Production",
    "category": "Generative AI & Agentic Systems",
    "difficulty": "Advanced",
    "description": "Engineer an autonomous GitHub agent powered by Model Context Protocol (MCP) servers, sandboxed Docker execution, AST static code analysis, and automated test-driven repair loops.",
    "expectedOutcome": "A production bot that listens to GitHub issue webhooks, reproduces reported bugs in an isolated container, writes unit tests, patches code, and opens PRs.",
    "suggestedStack": [
      "TypeScript",
      "MCP Protocol",
      "Docker SDK",
      "AST Parser",
      "GitHub API",
      "Python"
    ],
    "linkedSkills": [
      "Agents",
      "MCP",
      "Software Engineering",
      "CI/CD"
    ],
    "checklist": [
      {
        "id": "pp6-1",
        "title": "Implement MCP server exposing file system operations, git commands, and test runners"
      },
      {
        "id": "pp6-2",
        "title": "Build webhook listener triggering workflows upon GitHub issue assignment"
      },
      {
        "id": "pp6-3",
        "title": "Spin up ephemeral Docker container sandboxes replicating repository build environments"
      },
      {
        "id": "pp6-4",
        "title": "Execute LLM loop: analyze stack trace, pinpoint faulty files with AST parser, and draft reproduction test"
      },
      {
        "id": "pp6-5",
        "title": "Iteratively patch code until reproduction test passes and all regression test suites succeed"
      },
      {
        "id": "pp6-6",
        "title": "Commit changes, create branch, and open automated Pull Request with detailed explanation"
      }
    ],
    "xpReward": 480,
    "estimatedHours": 100,
    "status": "not_started"
  },
  {
    "id": "proj-prod-7",
    "title": "Full-Stack Medical Imaging Diagnostic Suite",
    "tier": "Production",
    "category": "Healthcare AI & Full Stack",
    "difficulty": "Advanced",
    "description": "Develop a DICOM-compliant medical imaging platform with deep convolutional neural networks (3D U-Net / DenseNet) for pulmonary lesion segmentation and pathology classification.",
    "expectedOutcome": "A HIPAA-architected full-stack web application with Cornerstone.js medical viewer, heatmap overlay generation (Grad-CAM), and inference report exports.",
    "suggestedStack": [
      "PyTorch",
      "MONAI",
      "FastAPI",
      "Next.js",
      "CornerstoneJS",
      "Docker"
    ],
    "linkedSkills": [
      "Computer Vision",
      "Deep Learning",
      "PyTorch",
      "Responsible AI"
    ],
    "checklist": [
      {
        "id": "pp7-1",
        "title": "Build DICOM ingestion pipeline with anonymization and Hounsfield unit HU windowing"
      },
      {
        "id": "pp7-2",
        "title": "Train 3D U-Net using MONAI framework on volumetric CT scans with Dice loss optimization"
      },
      {
        "id": "pp7-3",
        "title": "Generate Grad-CAM activation heatmaps explaining model focus regions for radiologists"
      },
      {
        "id": "pp7-4",
        "title": "Build Next.js web interface integrating Cornerstone.js for multi-planar slice inspection"
      },
      {
        "id": "pp7-5",
        "title": "Implement structured radiology reporting export generating signed PDF diagnostics"
      },
      {
        "id": "pp7-6",
        "title": "Establish role-based access control and audit trail logging for HIPAA compliance readiness"
      }
    ],
    "xpReward": 470,
    "estimatedHours": 95,
    "status": "not_started"
  },
  {
    "id": "proj-prod-8",
    "title": "Cloud-Native Automated Lakehouse Orchestration with Airflow & Terraform",
    "tier": "Production",
    "category": "Cloud & Data Engineering",
    "difficulty": "Advanced",
    "description": "Provision complete cloud data infrastructure using Terraform (IaC) and deploy Apache Airflow DAGs orchestrating batch ingestion, dbt transformations, and data quality alerts.",
    "expectedOutcome": "A fully automated, version-controlled cloud data pipeline deployed across multi-environment stages (staging/production) with Slack failure notifications.",
    "suggestedStack": [
      "Terraform",
      "Apache Airflow",
      "AWS",
      "Snowflake",
      "dbt",
      "Docker"
    ],
    "linkedSkills": [
      "Cloud",
      "Data Engineering",
      "CI/CD",
      "Analytics Engineering",
      "SQL"
    ],
    "checklist": [
      {
        "id": "pp8-1",
        "title": "Author Terraform modules provisioning cloud storage buckets, IAM roles, and warehouse compute"
      },
      {
        "id": "pp8-2",
        "title": "Deploy containerized Apache Airflow on Kubernetes or managed cloud service"
      },
      {
        "id": "pp8-3",
        "title": "Author production DAGs managing dependencies across extract, load, and dbt transform tasks"
      },
      {
        "id": "pp8-4",
        "title": "Implement Airflow task SLA monitoring and automated webhook alerts on failures"
      },
      {
        "id": "pp8-5",
        "title": "Configure automated data quality gates blocking downstream reporting on validation failure"
      },
      {
        "id": "pp8-6",
        "title": "Set up CI/CD pipeline validating DAG syntax and executing dry-run Terraform plans on PRs"
      }
    ],
    "xpReward": 430,
    "estimatedHours": 80,
    "status": "not_started"
  },
  {
    "id": "proj-prod-9",
    "title": "Low-Latency Edge AI Video Analytics Pipeline with TensorRT",
    "tier": "Production",
    "category": "Edge Computing & Model Optimization",
    "difficulty": "Advanced",
    "description": "Optimize computer vision models using TensorRT FP16/INT8 post-training quantization, deploying an ultra-low-latency multi-stream RTSP video analytics pipeline.",
    "expectedOutcome": "An edge vision server processing 8 concurrent 1080p RTSP camera streams at 30+ FPS with sub-25ms latency using CUDA memory pinning.",
    "suggestedStack": [
      "C++",
      "Python",
      "NVIDIA TensorRT",
      "CUDA",
      "OpenCV",
      "FastAPI"
    ],
    "linkedSkills": [
      "Model Serving",
      "Computer Vision",
      "Deep Learning",
      "System Design"
    ],
    "checklist": [
      {
        "id": "pp9-1",
        "title": "Convert PyTorch vision model to ONNX graph and optimize layer fusions"
      },
      {
        "id": "pp9-2",
        "title": "Perform INT8 calibration on representative dataset to build high-precision TensorRT engine"
      },
      {
        "id": "pp9-3",
        "title": "Implement zero-copy CUDA pinned memory buffers for host-to-device video frame transfers"
      },
      {
        "id": "pp9-4",
        "title": "Build multi-threaded RTSP video decoder supporting 8 concurrent hardware camera feeds"
      },
      {
        "id": "pp9-5",
        "title": "Implement batch inference scheduler maximizing GPU compute utilization"
      },
      {
        "id": "pp9-6",
        "title": "Expose REST and WebRTC live stream endpoints displaying real-time bounding box metrics"
      }
    ],
    "xpReward": 490,
    "estimatedHours": 110,
    "status": "not_started"
  },
  {
    "id": "proj-prod-10",
    "title": "Distributed FinOps & Cloud Compute Cost Intelligence Engine",
    "tier": "Production",
    "category": "Cloud Engineering & Observability",
    "difficulty": "Advanced",
    "description": "Build a telemetry and cost attribution platform ingesting billing logs and Kubernetes resource metrics, attributing GPU/CPU cluster spend per engineering team.",
    "expectedOutcome": "A centralized cost optimization engine providing anomaly alerts for rogue GPU jobs, right-sizing recommendations, and interactive drill-down dashboards.",
    "suggestedStack": [
      "Go",
      "Python",
      "ClickHouse",
      "Kubernetes",
      "FastAPI",
      "React"
    ],
    "linkedSkills": [
      "Cloud",
      "Kubernetes",
      "Monitoring",
      "Analytics Engineering"
    ],
    "checklist": [
      {
        "id": "pp10-1",
        "title": "Ingest cloud billing CUR export records and Kubernetes cAdvisor resource usage metrics"
      },
      {
        "id": "pp10-2",
        "title": "Map pod CPU/memory and GPU allocations back to engineering teams and project namespaces"
      },
      {
        "id": "pp10-3",
        "title": "Store billable metrics in ClickHouse with high compression and sub-second aggregation query speed"
      },
      {
        "id": "pp10-4",
        "title": "Implement statistical anomaly detection flagging unexpected compute burn rate spikes within 1 hour"
      },
      {
        "id": "pp10-5",
        "title": "Generate automated node right-sizing and idle instance termination recommendations"
      },
      {
        "id": "pp10-6",
        "title": "Deploy React executive portal displaying team spend budgets, forecast trends, and unit economics"
      }
    ],
    "xpReward": 410,
    "estimatedHours": 75,
    "status": "not_started"
  }
];

export const ELITE_PROJECTS: PortfolioProjectItem[] = [
  {
    "id": "proj-elite-1",
    "title": "Distributed Pretraining Harness for Foundation Language Models",
    "tier": "Elite",
    "category": "Foundational AI Research",
    "difficulty": "Expert",
    "description": "Build a distributed multi-GPU pretraining framework from scratch implementing modern Transformer innovations: RoPE positional embeddings, SwiGLU activations, FlashAttention-2, and FSDP / DeepSpeed ZeRO-3 sharding.",
    "expectedOutcome": "A production training harness capable of pretraining a 1B-7B parameter language model on a multi-node GPU cluster with linear compute scaling and loss convergence.",
    "suggestedStack": [
      "PyTorch",
      "CUDA",
      "DeepSpeed",
      "FlashAttention-2",
      "Ray Train",
      "Weights & Biases"
    ],
    "linkedSkills": [
      "Transformers",
      "PyTorch",
      "Deep Learning",
      "Benchmarking",
      "Research"
    ],
    "checklist": [
      {
        "id": "pe1-1",
        "title": "Implement Rotary Position Embeddings (RoPE), SwiGLU feed-forward networks, and RMSNorm from scratch"
      },
      {
        "id": "pe1-2",
        "title": "Integrate FlashAttention-2 custom CUDA kernels for memory-efficient exact attention computation"
      },
      {
        "id": "pe1-3",
        "title": "Configure PyTorch Fully Sharded Data Parallel (FSDP) and DeepSpeed ZeRO-3 parameter sharding"
      },
      {
        "id": "pe1-4",
        "title": "Build streaming tokenized dataset pipeline with prefetching and zero CPU-GPU bottlenecking"
      },
      {
        "id": "pe1-5",
        "title": "Implement Cosine Annealing learning rate schedule with warmup, gradient clipping, and mixed-precision BF16"
      },
      {
        "id": "pe1-6",
        "title": "Execute pretraining run across multi-GPU cluster demonstrating smooth validation perplexity decrease"
      }
    ],
    "xpReward": 950,
    "estimatedHours": 220,
    "status": "not_started"
  },
  {
    "id": "proj-elite-2",
    "title": "Autonomous Multi-Agent Software Development Enterprise",
    "tier": "Elite",
    "category": "Autonomous Multi-Agent AI",
    "difficulty": "Expert",
    "description": "Engineer a swarm of specialized autonomous AI agents (Product Manager, Architect, Frontend Engineer, Backend Engineer, QA Reviewer) collaborating to plan, write, test, and deploy entire web apps.",
    "expectedOutcome": "An autonomous software engineering system that accepts high-level product specifications, debates architecture, writes code in sandboxes, runs tests, fixes errors, and publishes a live URL.",
    "suggestedStack": [
      "Python",
      "TypeScript",
      "LangGraph",
      "Docker",
      "MCP",
      "PostgreSQL",
      "React"
    ],
    "linkedSkills": [
      "Agents",
      "LLMs",
      "System Design",
      "Software Engineering",
      "MCP"
    ],
    "checklist": [
      {
        "id": "pe2-1",
        "title": "Design multi-agent communication protocol with structured negotiation, critique, and signoff gates"
      },
      {
        "id": "pe2-2",
        "title": "Implement Product Manager agent translating user vision into formal user stories and acceptance criteria"
      },
      {
        "id": "pe2-3",
        "title": "Implement System Architect agent producing OpenAPI specifications and relational database schemas"
      },
      {
        "id": "pe2-4",
        "title": "Implement Engineer agents generating modular codebases inside isolated Docker build sandboxes"
      },
      {
        "id": "pe2-5",
        "title": "Build QA and Security agent executing test suites, linters, and vulnerability scans with self-healing loops"
      },
      {
        "id": "pe2-6",
        "title": "Deploy final generated application to cloud staging environment and return verified live preview URL"
      }
    ],
    "xpReward": 900,
    "estimatedHours": 200,
    "status": "not_started"
  },
  {
    "id": "proj-elite-3",
    "title": "Ultra-Low-Latency Quantitative Trading & Market Making Engine",
    "tier": "Elite",
    "category": "Quantitative Finance & Systems",
    "difficulty": "Expert",
    "description": "Architect a sub-microsecond algorithmic trading execution engine in modern C++20 featuring lock-free ring buffers, custom kernel-bypass networking, order book depth matching, and tick data replay.",
    "expectedOutcome": "A deterministic, zero-allocation trading simulator achieving sub-microsecond tick-to-trade latency with comprehensive historical backtesting and risk limit verification.",
    "suggestedStack": [
      "C++",
      "Linux Epoll",
      "Lock-Free Queues",
      "Python",
      "Google Benchmark"
    ],
    "linkedSkills": [
      "C++",
      "Networks",
      "OS",
      "System Design",
      "Optimisation"
    ],
    "checklist": [
      {
        "id": "pe3-1",
        "title": "Design zero-heap-allocation memory architecture using static arena pools and cache-aligned structs"
      },
      {
        "id": "pe3-2",
        "title": "Implement Single-Producer Single-Consumer (SPSC) lock-free ring buffer with memory barriers"
      },
      {
        "id": "pe3-3",
        "title": "Build high-throughput L3 Limit Order Book with constant-time O(1) order insertion and cancellation"
      },
      {
        "id": "pe3-4",
        "title": "Integrate low-latency UDP multicast market data feed handler using epoll and kernel bypass concepts"
      },
      {
        "id": "pe3-5",
        "title": "Implement Avellaneda-Stoikov market making strategy with inventory risk and spread adjustment"
      },
      {
        "id": "pe3-6",
        "title": "Benchmark tick-to-trade latency using Google Benchmark and hardware performance counters asserting sub-microsecond P99"
      }
    ],
    "xpReward": 1000,
    "estimatedHours": 260,
    "status": "not_started"
  },
  {
    "id": "proj-elite-4",
    "title": "Multimodal Embodied AI Simulator & Vision-Language-Action Policy",
    "tier": "Elite",
    "category": "Robotics & Embodied Intelligence",
    "difficulty": "Expert",
    "description": "Construct a physics-based simulation environment in MuJoCo / IsaacGym training a Vision-Language-Action (VLA) policy for robotic manipulation from multimodal inputs.",
    "expectedOutcome": "A closed-loop robotic manipulation system executing natural language commands (e.g., 'pick up the red mug') using real-time RGB-D visual servoing and cross-embodiment policies.",
    "suggestedStack": [
      "PyTorch",
      "MuJoCo",
      "OpenVLA",
      "ROS2",
      "CUDA",
      "Python"
    ],
    "linkedSkills": [
      "Multimodal AI",
      "Computer Vision",
      "Deep Learning",
      "PyTorch",
      "Advanced AI"
    ],
    "checklist": [
      {
        "id": "pe4-1",
        "title": "Model 7-DOF robotic arm cell with parallel-jaw gripper and RGB-D cameras in MuJoCo physics engine"
      },
      {
        "id": "pe4-2",
        "title": "Implement domain randomization over lighting, textures, object masses, and table friction coefficients"
      },
      {
        "id": "pe4-3",
        "title": "Fine-tune pretrained Vision-Language-Action foundation model on multi-task manipulation demonstrations"
      },
      {
        "id": "pe4-4",
        "title": "Implement closed-loop 30Hz visual servoing policy predicting delta Cartesian end-effector actions"
      },
      {
        "id": "pe4-5",
        "title": "Evaluate task success rates across pick-and-place, obstacle avoidance, and precise assembly instructions"
      },
      {
        "id": "pe4-6",
        "title": "Package simulation into reproducible benchmark container with video rollout recording"
      }
    ],
    "xpReward": 980,
    "estimatedHours": 250,
    "status": "not_started"
  },
  {
    "id": "proj-elite-5",
    "title": "Distributed Vector Database with Custom HNSW & SIMD Kernel from Scratch",
    "tier": "Elite",
    "category": "Database Systems & High Performance",
    "difficulty": "Expert",
    "description": "Implement a distributed, durable vector database from scratch in C++ or Rust featuring custom Hierarchical Navigable Small World (HNSW) graphs, AVX-512 SIMD distance kernels, and Raft consensus replication.",
    "expectedOutcome": "A high-throughput distributed database cluster supporting billion-scale vector ingestion, persistent write-ahead logging (WAL), snapshotting, and sub-10ms 99th percentile query latency.",
    "suggestedStack": [
      "C++",
      "AVX-512 SIMD",
      "Raft Consensus",
      "gRPC",
      "RocksDB"
    ],
    "linkedSkills": [
      "System Design",
      "DSA",
      "DBMS",
      "OS",
      "Networks",
      "Vector Search"
    ],
    "checklist": [
      {
        "id": "pe5-1",
        "title": "Implement AVX-512 and AVX2 vector intrinsic kernels for Euclidean distance and Cosine similarity"
      },
      {
        "id": "pe5-2",
        "title": "Construct Hierarchical Navigable Small World (HNSW) graph index with configurable M and efSearch parameters"
      },
      {
        "id": "pe5-3",
        "title": "Implement write-ahead logging (WAL) and memory-mapped file persistence for zero data loss upon crash"
      },
      {
        "id": "pe5-4",
        "title": "Implement Raft consensus algorithm from scratch for leader election, log replication, and cluster membership"
      },
      {
        "id": "pe5-5",
        "title": "Expose gRPC distributed API supporting partitioned vector upserts and distributed scatter-gather queries"
      },
      {
        "id": "pe5-6",
        "title": "Execute stress benchmarks demonstrating 99.5 percent recall and sub-10ms latency on 10M vector corpus"
      }
    ],
    "xpReward": 1000,
    "estimatedHours": 280,
    "status": "not_started"
  }
];

export const ALL_55_PROJECTS: PortfolioProjectItem[] = [
  ...MICRO_PROJECTS,
  ...CORE_PROJECTS,
  ...PRODUCTION_PROJECTS,
  ...ELITE_PROJECTS,
];

export const PROJECT_TIER_SUMMARY = {
  Micro: { count: MICRO_PROJECTS.length, minXp: 50, maxXp: 75 },
  Core: { count: CORE_PROJECTS.length, minXp: 150, maxXp: 200 },
  Production: { count: PRODUCTION_PROJECTS.length, minXp: 350, maxXp: 500 },
  Elite: { count: ELITE_PROJECTS.length, minXp: 800, maxXp: 1000 },
  totalCount: ALL_55_PROJECTS.length,
} as const;
