/**
 * SYSTEM — Open Skills Directory (12 Major Groups)
 *
 * All 12 primary skill groups strictly unlocked from Day 1.
 * Completely transparent, checkbox-driven skill acquisition.
 *
 * 100% in English with Solo Leveling HUD terminology.
 * Zero Korean / Hangul characters. Zero placeholders.
 */

export type SkillStatus = 'not_started' | 'in_progress' | 'completed' | 'needs_review';

export interface OpenSkillItem {
  id: string;
  name: string;
  groupName: string;
  description: string;
  icon: string;
  color: string;
  relatedSkills: string[];
  relatedTopics: string[];
  defaultXp: number;
  isActive: boolean;
  isFavorite: boolean;
  status: SkillStatus;
  practiceSessionsCount: number;
  totalFocusMinutes: number;
  earnedXp: number;
  relatedTopicIds: string[];
  relatedSkillIds: string[];
  personalNotes: string | null;
}

export const SKILL_GROUPS: readonly string[] = [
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
] as const;

export const OPEN_SKILLS_DIRECTORY: OpenSkillItem[] = [
  {
    "id": "skill-prog-python",
    "name": "Python",
    "groupName": "Programming",
    "description": "Master clean, idiomatic Python programming including generators, decorators, typing, async concurrency, and package architecture.",
    "icon": "logo-python",
    "color": "#38bdf8",
    "relatedSkills": [
      "DSA",
      "Software Engineering",
      "FastAPI"
    ],
    "relatedTopics": [
      "Decorators",
      "Generators",
      "AsyncIO",
      "Type Hinting",
      "Packaging"
    ],
    "defaultXp": 80,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Decorators",
      "Generators",
      "AsyncIO",
      "Type Hinting",
      "Packaging"
    ],
    "relatedSkillIds": [
      "DSA",
      "Software Engineering",
      "FastAPI"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-prog-c",
    "name": "C",
    "groupName": "Programming",
    "description": "Direct memory management, raw pointers, stack vs heap allocation, dynamic memory structs, and low-level system programming.",
    "icon": "code-slash",
    "color": "#94a3b8",
    "relatedSkills": [
      "C++",
      "OS",
      "System Design"
    ],
    "relatedTopics": [
      "Pointers",
      "Memory Allocation",
      "Structs",
      "Valgrind",
      "Makefiles"
    ],
    "defaultXp": 85,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Pointers",
      "Memory Allocation",
      "Structs",
      "Valgrind",
      "Makefiles"
    ],
    "relatedSkillIds": [
      "C++",
      "OS",
      "System Design"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-prog-cpp",
    "name": "C++",
    "groupName": "Programming",
    "description": "Modern C++20 standard: RAII, move semantics, smart pointers, templates, STL containers, concurrency, and high-performance zero-overhead abstractions.",
    "icon": "hardware-chip",
    "color": "#60a5fa",
    "relatedSkills": [
      "C",
      "DSA",
      "System Design"
    ],
    "relatedTopics": [
      "RAII",
      "Move Semantics",
      "Templates",
      "STL",
      "Lock-Free Concurrency"
    ],
    "defaultXp": 90,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "RAII",
      "Move Semantics",
      "Templates",
      "STL",
      "Lock-Free Concurrency"
    ],
    "relatedSkillIds": [
      "C",
      "DSA",
      "System Design"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-prog-java",
    "name": "Java",
    "groupName": "Programming",
    "description": "Enterprise object-oriented design, JVM internals, garbage collection tuning, multithreading, and large-scale distributed architectures.",
    "icon": "cafe",
    "color": "#f97316",
    "relatedSkills": [
      "OOP",
      "DBMS",
      "System Design"
    ],
    "relatedTopics": [
      "JVM Internals",
      "Garbage Collection",
      "Multithreading",
      "Generics",
      "Spring Boot"
    ],
    "defaultXp": 75,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "JVM Internals",
      "Garbage Collection",
      "Multithreading",
      "Generics",
      "Spring Boot"
    ],
    "relatedSkillIds": [
      "OOP",
      "DBMS",
      "System Design"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-prog-javascript",
    "name": "JavaScript",
    "groupName": "Programming",
    "description": "Modern ECMAScript standards, asynchronous event loops, closures, prototypes, DOM manipulation, and functional programming idioms.",
    "icon": "logo-javascript",
    "color": "#facc15",
    "relatedSkills": [
      "TypeScript",
      "REST APIs",
      "Software Engineering"
    ],
    "relatedTopics": [
      "Event Loop",
      "Closures",
      "Promises",
      "Async/Await",
      "Prototypes"
    ],
    "defaultXp": 70,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Event Loop",
      "Closures",
      "Promises",
      "Async/Await",
      "Prototypes"
    ],
    "relatedSkillIds": [
      "TypeScript",
      "REST APIs",
      "Software Engineering"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-prog-typescript",
    "name": "TypeScript",
    "groupName": "Programming",
    "description": "Static type safety, advanced generic constraints, utility types, template literal types, and full-stack type-safe contract design.",
    "icon": "code",
    "color": "#3b82f6",
    "relatedSkills": [
      "JavaScript",
      "Software Engineering",
      "REST APIs"
    ],
    "relatedTopics": [
      "Generics",
      "Conditional Types",
      "Type Narrowing",
      "Utility Types",
      "Decorators"
    ],
    "defaultXp": 80,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Generics",
      "Conditional Types",
      "Type Narrowing",
      "Utility Types",
      "Decorators"
    ],
    "relatedSkillIds": [
      "JavaScript",
      "Software Engineering",
      "REST APIs"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-prog-r",
    "name": "R",
    "groupName": "Programming",
    "description": "Statistical computing, exploratory data analysis with tidyverse, reproducible reporting with RMarkdown, and experimental biometric analysis.",
    "icon": "stats-chart",
    "color": "#2563eb",
    "relatedSkills": [
      "Statistics",
      "Data Visualisation",
      "Experimental Design"
    ],
    "relatedTopics": [
      "Tidyverse",
      "ggplot2",
      "Statistical Modeling",
      "Data Wrangling",
      "RMarkdown"
    ],
    "defaultXp": 65,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Tidyverse",
      "ggplot2",
      "Statistical Modeling",
      "Data Wrangling",
      "RMarkdown"
    ],
    "relatedSkillIds": [
      "Statistics",
      "Data Visualisation",
      "Experimental Design"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-prog-sql",
    "name": "SQL",
    "groupName": "Programming",
    "description": "Relational query authoring, window functions, recursive CTEs, transaction isolation levels, query plan profiling, and index optimization.",
    "icon": "server",
    "color": "#06b6d4",
    "relatedSkills": [
      "DBMS",
      "Databases",
      "Analytics Engineering"
    ],
    "relatedTopics": [
      "Window Functions",
      "CTEs",
      "Indexes",
      "EXPLAIN ANALYZE",
      "ACID Transactions"
    ],
    "defaultXp": 85,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Window Functions",
      "CTEs",
      "Indexes",
      "EXPLAIN ANALYZE",
      "ACID Transactions"
    ],
    "relatedSkillIds": [
      "DBMS",
      "Databases",
      "Analytics Engineering"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-cs-dsa",
    "name": "DSA",
    "groupName": "Computer Science",
    "description": "Data Structures & Algorithms: trees, graphs, heaps, disjoint sets, dynamic programming, backtracking, and rigorous asymptotic complexity analysis.",
    "icon": "git-network",
    "color": "#a855f7",
    "relatedSkills": [
      "Software Engineering",
      "Python",
      "C++"
    ],
    "relatedTopics": [
      "Binary Trees",
      "Graphs",
      "Dynamic Programming",
      "Sorting Algorithms",
      "Big-O Notation"
    ],
    "defaultXp": 95,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Binary Trees",
      "Graphs",
      "Dynamic Programming",
      "Sorting Algorithms",
      "Big-O Notation"
    ],
    "relatedSkillIds": [
      "Software Engineering",
      "Python",
      "C++"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-cs-os",
    "name": "OS",
    "groupName": "Computer Science",
    "description": "Operating system fundamentals: virtual memory management, process scheduling, thread synchronization, IPC, kernel signals, and paging.",
    "icon": "terminal",
    "color": "#64748b",
    "relatedSkills": [
      "C",
      "System Design",
      "Networks"
    ],
    "relatedTopics": [
      "Virtual Memory",
      "Process Scheduling",
      "Mutexes & Semaphores",
      "Context Switching",
      "System Calls"
    ],
    "defaultXp": 90,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Virtual Memory",
      "Process Scheduling",
      "Mutexes & Semaphores",
      "Context Switching",
      "System Calls"
    ],
    "relatedSkillIds": [
      "C",
      "System Design",
      "Networks"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-cs-networks",
    "name": "Networks",
    "groupName": "Computer Science",
    "description": "Computer networking principles: OSI model, TCP/IP stack, UDP sockets, HTTP/1.1-2-3 protocols, TLS handshakes, DNS resolution, and routing.",
    "icon": "globe",
    "color": "#0ea5e9",
    "relatedSkills": [
      "OS",
      "System Design",
      "REST APIs"
    ],
    "relatedTopics": [
      "TCP 3-Way Handshake",
      "UDP Sockets",
      "HTTP/2 & HTTP/3",
      "TLS/SSL",
      "DNS Routing"
    ],
    "defaultXp": 85,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "TCP 3-Way Handshake",
      "UDP Sockets",
      "HTTP/2 & HTTP/3",
      "TLS/SSL",
      "DNS Routing"
    ],
    "relatedSkillIds": [
      "OS",
      "System Design",
      "REST APIs"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-cs-dbms",
    "name": "DBMS",
    "groupName": "Computer Science",
    "description": "Database management systems: storage engines, B+ Trees, LSM Trees, write-ahead logging (WAL), concurrency control, and MVCC internals.",
    "icon": "cube",
    "color": "#14b8a6",
    "relatedSkills": [
      "SQL",
      "Databases",
      "System Design"
    ],
    "relatedTopics": [
      "B+ Trees",
      "LSM Trees",
      "Write-Ahead Logging",
      "MVCC",
      "Locking Protocols"
    ],
    "defaultXp": 90,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "B+ Trees",
      "LSM Trees",
      "Write-Ahead Logging",
      "MVCC",
      "Locking Protocols"
    ],
    "relatedSkillIds": [
      "SQL",
      "Databases",
      "System Design"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-cs-oop",
    "name": "OOP",
    "groupName": "Computer Science",
    "description": "Object-Oriented Programming: encapsulation, inheritance, polymorphism, abstraction, SOLID design principles, and design patterns.",
    "icon": "shapes",
    "color": "#f43f5e",
    "relatedSkills": [
      "Software Engineering",
      "Java",
      "Python"
    ],
    "relatedTopics": [
      "SOLID Principles",
      "Design Patterns",
      "Polymorphism",
      "Composition vs Inheritance",
      "Dependency Injection"
    ],
    "defaultXp": 75,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "SOLID Principles",
      "Design Patterns",
      "Polymorphism",
      "Composition vs Inheritance",
      "Dependency Injection"
    ],
    "relatedSkillIds": [
      "Software Engineering",
      "Java",
      "Python"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-cs-se",
    "name": "Software Engineering",
    "groupName": "Computer Science",
    "description": "Software lifecycle methodology: modular architecture, code cleanliness, test-driven development (TDD), refactoring, and code review hygiene.",
    "icon": "construct",
    "color": "#10b981",
    "relatedSkills": [
      "OOP",
      "CI/CD",
      "System Design"
    ],
    "relatedTopics": [
      "TDD",
      "Refactoring",
      "Clean Architecture",
      "Code Reviews",
      "Semantic Versioning"
    ],
    "defaultXp": 80,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "TDD",
      "Refactoring",
      "Clean Architecture",
      "Code Reviews",
      "Semantic Versioning"
    ],
    "relatedSkillIds": [
      "OOP",
      "CI/CD",
      "System Design"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-cs-sysdesign",
    "name": "System Design",
    "groupName": "Computer Science",
    "description": "Large-scale distributed system architecture: load balancing, horizontal scaling, caching strategies, partitioning, CAP theorem, and rate limiting.",
    "icon": "layers",
    "color": "#8b5cf6",
    "relatedSkills": [
      "Networks",
      "DBMS",
      "Engineering"
    ],
    "relatedTopics": [
      "Load Balancers",
      "CAP Theorem",
      "Consistent Hashing",
      "Caching (Redis)",
      "Database Sharding"
    ],
    "defaultXp": 95,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Load Balancers",
      "CAP Theorem",
      "Consistent Hashing",
      "Caching (Redis)",
      "Database Sharding"
    ],
    "relatedSkillIds": [
      "Networks",
      "DBMS",
      "Engineering"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-math-linalg",
    "name": "Linear Algebra",
    "groupName": "Mathematics and Statistics",
    "description": "Vector spaces, matrix transformations, eigenvalues and eigenvectors, singular value decomposition (SVD), and tensor operations.",
    "icon": "grid",
    "color": "#6366f1",
    "relatedSkills": [
      "Machine Learning",
      "Deep Learning",
      "NumPy"
    ],
    "relatedTopics": [
      "Matrix Multiplication",
      "Eigenvalues",
      "SVD",
      "Dot Products & Projections",
      "Vector Norms"
    ],
    "defaultXp": 90,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Matrix Multiplication",
      "Eigenvalues",
      "SVD",
      "Dot Products & Projections",
      "Vector Norms"
    ],
    "relatedSkillIds": [
      "Machine Learning",
      "Deep Learning",
      "NumPy"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-math-calc",
    "name": "Calculus",
    "groupName": "Mathematics and Statistics",
    "description": "Multivariable differential calculus: partial derivatives, gradients, Jacobians, Hessians, Taylor series approximations, and chain rule backprop.",
    "icon": "trending-up",
    "color": "#4f46e5",
    "relatedSkills": [
      "Linear Algebra",
      "Optimisation",
      "Deep Learning"
    ],
    "relatedTopics": [
      "Partial Derivatives",
      "Gradient Vectors",
      "Jacobians & Hessians",
      "Chain Rule",
      "Taylor Series"
    ],
    "defaultXp": 85,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Partial Derivatives",
      "Gradient Vectors",
      "Jacobians & Hessians",
      "Chain Rule",
      "Taylor Series"
    ],
    "relatedSkillIds": [
      "Linear Algebra",
      "Optimisation",
      "Deep Learning"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-math-prob",
    "name": "Probability",
    "groupName": "Mathematics and Statistics",
    "description": "Axiomatic probability, random variables, Bayes theorem, probability distributions (Gaussian, Poisson, Bernoulli), expectation, and variance.",
    "icon": "dice",
    "color": "#ec4899",
    "relatedSkills": [
      "Statistics",
      "Machine Learning",
      "Experimental Design"
    ],
    "relatedTopics": [
      "Bayes Theorem",
      "Probability Distributions",
      "Joint & Marginal Probability",
      "Law of Large Numbers",
      "Central Limit Theorem"
    ],
    "defaultXp": 85,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Bayes Theorem",
      "Probability Distributions",
      "Joint & Marginal Probability",
      "Law of Large Numbers",
      "Central Limit Theorem"
    ],
    "relatedSkillIds": [
      "Statistics",
      "Machine Learning",
      "Experimental Design"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-math-stats",
    "name": "Statistics",
    "groupName": "Mathematics and Statistics",
    "description": "Inferential statistics: hypothesis testing, confidence intervals, p-values, regression diagnostics, maximum likelihood estimation (MLE), and ANOVA.",
    "icon": "analytics",
    "color": "#d946ef",
    "relatedSkills": [
      "Probability",
      "Data Science",
      "Experimental Design"
    ],
    "relatedTopics": [
      "Hypothesis Testing",
      "Confidence Intervals",
      "P-Values",
      "Maximum Likelihood",
      "ANOVA"
    ],
    "defaultXp": 85,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Hypothesis Testing",
      "Confidence Intervals",
      "P-Values",
      "Maximum Likelihood",
      "ANOVA"
    ],
    "relatedSkillIds": [
      "Probability",
      "Data Science",
      "Experimental Design"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-math-optim",
    "name": "Optimisation",
    "groupName": "Mathematics and Statistics",
    "description": "Mathematical optimization: convex sets, gradient descent, Newton-Raphson methods, Lagrange multipliers, constrained optimization, and learning dynamics.",
    "icon": "speedometer",
    "color": "#f43f5e",
    "relatedSkills": [
      "Calculus",
      "Machine Learning",
      "Deep Learning"
    ],
    "relatedTopics": [
      "Convex Optimization",
      "Gradient Descent Variants",
      "Lagrange Multipliers",
      "Learning Rate Schedules",
      "Stochastic Optimizers"
    ],
    "defaultXp": 90,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Convex Optimization",
      "Gradient Descent Variants",
      "Lagrange Multipliers",
      "Learning Rate Schedules",
      "Stochastic Optimizers"
    ],
    "relatedSkillIds": [
      "Calculus",
      "Machine Learning",
      "Deep Learning"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-math-expdesign",
    "name": "Experimental Design",
    "groupName": "Mathematics and Statistics",
    "description": "Rigorous scientific experimentation: randomized control trials, A/B testing methodologies, statistical power analysis, and multiple testing corrections.",
    "icon": "git-compare",
    "color": "#e11d48",
    "relatedSkills": [
      "Statistics",
      "Data Science",
      "Career"
    ],
    "relatedTopics": [
      "A/B Testing",
      "Power Analysis",
      "Bonferroni Correction",
      "Randomized Control",
      "Sample Size Calculation"
    ],
    "defaultXp": 80,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "A/B Testing",
      "Power Analysis",
      "Bonferroni Correction",
      "Randomized Control",
      "Sample Size Calculation"
    ],
    "relatedSkillIds": [
      "Statistics",
      "Data Science",
      "Career"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-ds-numpy",
    "name": "NumPy",
    "groupName": "Data Science",
    "description": "Fast N-dimensional array manipulation, vectorized broadcasting rules, memory strides, linear algebra routines, and random sampling.",
    "icon": "barcode",
    "color": "#38bdf8",
    "relatedSkills": [
      "Linear Algebra",
      "Pandas",
      "Python"
    ],
    "relatedTopics": [
      "Array Broadcasting",
      "Vectorization",
      "Strides & Memory Layout",
      "Matrix Inversion",
      "Random Generators"
    ],
    "defaultXp": 75,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Array Broadcasting",
      "Vectorization",
      "Strides & Memory Layout",
      "Matrix Inversion",
      "Random Generators"
    ],
    "relatedSkillIds": [
      "Linear Algebra",
      "Pandas",
      "Python"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-ds-pandas",
    "name": "Pandas",
    "groupName": "Data Science",
    "description": "Tabular data wrangling: DataFrame operations, hierarchical indexing, grouped aggregations, time-series offsets, and missing data imputation.",
    "icon": "grid-outline",
    "color": "#0284c7",
    "relatedSkills": [
      "NumPy",
      "EDA",
      "Data Visualisation"
    ],
    "relatedTopics": [
      "DataFrames",
      "GroupBy Aggregations",
      "MultiIndex",
      "Time-Series Handling",
      "Merging & Joins"
    ],
    "defaultXp": 80,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "DataFrames",
      "GroupBy Aggregations",
      "MultiIndex",
      "Time-Series Handling",
      "Merging & Joins"
    ],
    "relatedSkillIds": [
      "NumPy",
      "EDA",
      "Data Visualisation"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-ds-polars",
    "name": "Polars",
    "groupName": "Data Science",
    "description": "Blazing-fast multi-threaded DataFrame analytics powered by Rust: lazy query planning, Arrow columnar memory, and streaming execution.",
    "icon": "flash",
    "color": "#06b6d4",
    "relatedSkills": [
      "Pandas",
      "Analytics Engineering",
      "Data Engineering"
    ],
    "relatedTopics": [
      "LazyFrame Execution",
      "Arrow Memory",
      "Streaming Query Engine",
      "Expression API",
      "Multi-Threading"
    ],
    "defaultXp": 85,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "LazyFrame Execution",
      "Arrow Memory",
      "Streaming Query Engine",
      "Expression API",
      "Multi-Threading"
    ],
    "relatedSkillIds": [
      "Pandas",
      "Analytics Engineering",
      "Data Engineering"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-ds-eda",
    "name": "EDA",
    "groupName": "Data Science",
    "description": "Exploratory Data Analysis: uncovering distributions, correlation heatmaps, skewness transformations, outlier diagnostics, and data cleansing.",
    "icon": "search",
    "color": "#14b8a6",
    "relatedSkills": [
      "Pandas",
      "Data Visualisation",
      "Statistics"
    ],
    "relatedTopics": [
      "Outlier Detection",
      "Correlation Analysis",
      "Distribution Profiling",
      "Missing Value Imputation",
      "Feature Distributions"
    ],
    "defaultXp": 75,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Outlier Detection",
      "Correlation Analysis",
      "Distribution Profiling",
      "Missing Value Imputation",
      "Feature Distributions"
    ],
    "relatedSkillIds": [
      "Pandas",
      "Data Visualisation",
      "Statistics"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-ds-bi",
    "name": "BI",
    "groupName": "Data Science",
    "description": "Business Intelligence: KPI definition, metric hierarchy trees, executive reporting, dashboard user experience, and dimensional drilldowns.",
    "icon": "pie-chart",
    "color": "#10b981",
    "relatedSkills": [
      "Data Visualisation",
      "SQL",
      "Analytics Engineering"
    ],
    "relatedTopics": [
      "Executive Dashboards",
      "KPI Architecture",
      "Drill-Down Reports",
      "Data Storytelling",
      "Metric Trees"
    ],
    "defaultXp": 70,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Executive Dashboards",
      "KPI Architecture",
      "Drill-Down Reports",
      "Data Storytelling",
      "Metric Trees"
    ],
    "relatedSkillIds": [
      "Data Visualisation",
      "SQL",
      "Analytics Engineering"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-ds-dataviz",
    "name": "Data Visualisation",
    "groupName": "Data Science",
    "description": "Data visualization principles: visual encodings, color perception, grammar of graphics (Matplotlib, Seaborn, Plotly), and interactive canvas charts.",
    "icon": "color-palette",
    "color": "#22c55e",
    "relatedSkills": [
      "EDA",
      "BI",
      "Python"
    ],
    "relatedTopics": [
      "Grammar of Graphics",
      "Plotly Interactive Charts",
      "Seaborn Styling",
      "Color Theory",
      "Statistical Plots"
    ],
    "defaultXp": 75,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Grammar of Graphics",
      "Plotly Interactive Charts",
      "Seaborn Styling",
      "Color Theory",
      "Statistical Plots"
    ],
    "relatedSkillIds": [
      "EDA",
      "BI",
      "Python"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-ds-analyticseng",
    "name": "Analytics Engineering",
    "groupName": "Data Science",
    "description": "Analytics Engineering: dimensional modeling (Kimball), dbt transformation pipelines, semantic metrics layers, and automated data quality testing.",
    "icon": "git-merge",
    "color": "#84cc16",
    "relatedSkills": [
      "SQL",
      "Databases",
      "Data Engineering"
    ],
    "relatedTopics": [
      "dbt Transformations",
      "Dimensional Modeling",
      "Data Testing",
      "Semantic Layer",
      "Data Lineage"
    ],
    "defaultXp": 85,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "dbt Transformations",
      "Dimensional Modeling",
      "Data Testing",
      "Semantic Layer",
      "Data Lineage"
    ],
    "relatedSkillIds": [
      "SQL",
      "Databases",
      "Data Engineering"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-ml-supervised",
    "name": "Supervised Learning",
    "groupName": "Machine Learning",
    "description": "Supervised classification and regression: linear models, decision trees, random forests, gradient boosting machines (XGBoost, LightGBM), and SVMs.",
    "icon": "school",
    "color": "#eab308",
    "relatedSkills": [
      "Model Evaluation",
      "Feature Engineering",
      "Python"
    ],
    "relatedTopics": [
      "Gradient Boosting",
      "Random Forests",
      "Logistic Regression",
      "Support Vector Machines",
      "Ensemble Methods"
    ],
    "defaultXp": 90,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Gradient Boosting",
      "Random Forests",
      "Logistic Regression",
      "Support Vector Machines",
      "Ensemble Methods"
    ],
    "relatedSkillIds": [
      "Model Evaluation",
      "Feature Engineering",
      "Python"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-ml-unsupervised",
    "name": "Unsupervised Learning",
    "groupName": "Machine Learning",
    "description": "Unsupervised patterns: K-Means clustering, DBSCAN, hierarchical clustering, Principal Component Analysis (PCA), t-SNE, and anomaly detection.",
    "icon": "scan",
    "color": "#f59e0b",
    "relatedSkills": [
      "Linear Algebra",
      "Supervised Learning",
      "Data Science"
    ],
    "relatedTopics": [
      "K-Means Clustering",
      "DBSCAN",
      "PCA",
      "t-SNE / UMAP",
      "Anomaly Detection"
    ],
    "defaultXp": 85,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "K-Means Clustering",
      "DBSCAN",
      "PCA",
      "t-SNE / UMAP",
      "Anomaly Detection"
    ],
    "relatedSkillIds": [
      "Linear Algebra",
      "Supervised Learning",
      "Data Science"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-ml-featureeng",
    "name": "Feature Engineering",
    "groupName": "Machine Learning",
    "description": "Feature transformation craft: target encoding, frequency binning, interaction terms, cyclical datetime features, and automated feature selection.",
    "icon": "hammer",
    "color": "#f97316",
    "relatedSkills": [
      "Supervised Learning",
      "Data Science",
      "NumPy"
    ],
    "relatedTopics": [
      "Target Encoding",
      "Feature Scaling",
      "Interaction Features",
      "Feature Selection",
      "Leakage Prevention"
    ],
    "defaultXp": 80,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Target Encoding",
      "Feature Scaling",
      "Interaction Features",
      "Feature Selection",
      "Leakage Prevention"
    ],
    "relatedSkillIds": [
      "Supervised Learning",
      "Data Science",
      "NumPy"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-ml-modeleval",
    "name": "Model Evaluation",
    "groupName": "Machine Learning",
    "description": "Model validation rigor: Stratified K-Fold CV, ROC-AUC, PR-AUC, calibration curves, confusion matrix trade-offs, and regression residuals.",
    "icon": "checkbox",
    "color": "#ef4444",
    "relatedSkills": [
      "Supervised Learning",
      "Statistics",
      "Machine Learning"
    ],
    "relatedTopics": [
      "K-Fold Cross-Validation",
      "ROC-AUC & PR-AUC",
      "Probability Calibration",
      "Brier Score",
      "Residual Analysis"
    ],
    "defaultXp": 80,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "K-Fold Cross-Validation",
      "ROC-AUC & PR-AUC",
      "Probability Calibration",
      "Brier Score",
      "Residual Analysis"
    ],
    "relatedSkillIds": [
      "Supervised Learning",
      "Statistics",
      "Machine Learning"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-ml-explainability",
    "name": "Explainability",
    "groupName": "Machine Learning",
    "description": "Interpretable machine learning: SHAP (Shapley Additive exPlanations), LIME, Permutation Importance, Partial Dependence Plots, and fairness audits.",
    "icon": "eye",
    "color": "#ec4899",
    "relatedSkills": [
      "Model Evaluation",
      "Supervised Learning",
      "Responsible AI"
    ],
    "relatedTopics": [
      "SHAP Values",
      "LIME",
      "Partial Dependence Plots",
      "Permutation Importance",
      "Model Fairness"
    ],
    "defaultXp": 85,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "SHAP Values",
      "LIME",
      "Partial Dependence Plots",
      "Permutation Importance",
      "Model Fairness"
    ],
    "relatedSkillIds": [
      "Model Evaluation",
      "Supervised Learning",
      "Responsible AI"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-ml-recsys",
    "name": "Recommender Systems",
    "groupName": "Machine Learning",
    "description": "Collaborative filtering, matrix factorization, implicit feedback, two-tower neural retrieval, candidate ranking, and cold-start exploration.",
    "icon": "star",
    "color": "#d946ef",
    "relatedSkills": [
      "Deep Learning",
      "Supervised Learning",
      "Vector Search"
    ],
    "relatedTopics": [
      "Two-Tower Models",
      "Matrix Factorization",
      "Collaborative Filtering",
      "NDCG Evaluation",
      "Candidate Retrieval"
    ],
    "defaultXp": 90,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Two-Tower Models",
      "Matrix Factorization",
      "Collaborative Filtering",
      "NDCG Evaluation",
      "Candidate Retrieval"
    ],
    "relatedSkillIds": [
      "Deep Learning",
      "Supervised Learning",
      "Vector Search"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-ml-causal",
    "name": "Causal Inference",
    "groupName": "Machine Learning",
    "description": "Observational causal analysis: potential outcomes framework, directed acyclic graphs (DAGs), propensity score matching, and instrumental variables.",
    "icon": "git-commit",
    "color": "#a855f7",
    "relatedSkills": [
      "Statistics",
      "Experimental Design",
      "Data Science"
    ],
    "relatedTopics": [
      "Potential Outcomes",
      "Causal DAGs",
      "Propensity Score Matching",
      "Instrumental Variables",
      "Difference-in-Differences"
    ],
    "defaultXp": 85,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Potential Outcomes",
      "Causal DAGs",
      "Propensity Score Matching",
      "Instrumental Variables",
      "Difference-in-Differences"
    ],
    "relatedSkillIds": [
      "Statistics",
      "Experimental Design",
      "Data Science"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-dl-nn",
    "name": "Neural Networks",
    "groupName": "Deep Learning",
    "description": "Foundations of artificial neural nets: forward propagation, backpropagation derivations, activation functions (ReLU, GELU), and weight initializations.",
    "icon": "git-network-outline",
    "color": "#8b5cf6",
    "relatedSkills": [
      "PyTorch",
      "Optimisation",
      "Calculus"
    ],
    "relatedTopics": [
      "Backpropagation",
      "Activation Functions",
      "Weight Initialization (Kaiming)",
      "Vanishing Gradients",
      "Loss Functions"
    ],
    "defaultXp": 90,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Backpropagation",
      "Activation Functions",
      "Weight Initialization (Kaiming)",
      "Vanishing Gradients",
      "Loss Functions"
    ],
    "relatedSkillIds": [
      "PyTorch",
      "Optimisation",
      "Calculus"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-dl-pytorch",
    "name": "PyTorch",
    "groupName": "Deep Learning",
    "description": "Modern PyTorch 2.x mastery: dynamic computation graphs, autograd engine, custom nn.Modules, DataLoaders, GPU memory pinning, and torch.compile.",
    "icon": "flame",
    "color": "#ef4444",
    "relatedSkills": [
      "Neural Networks",
      "Deep Learning",
      "Python"
    ],
    "relatedTopics": [
      "Autograd Engine",
      "Custom nn.Module",
      "DataLoaders",
      "torch.compile",
      "GPU Acceleration"
    ],
    "defaultXp": 95,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Autograd Engine",
      "Custom nn.Module",
      "DataLoaders",
      "torch.compile",
      "GPU Acceleration"
    ],
    "relatedSkillIds": [
      "Neural Networks",
      "Deep Learning",
      "Python"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-dl-cnns",
    "name": "CNNs",
    "groupName": "Deep Learning",
    "description": "Convolutional Neural Networks: spatial feature extraction, pooling, residual skip connections (ResNet), receptive fields, and 2D/3D convolutions.",
    "icon": "aperture",
    "color": "#3b82f6",
    "relatedSkills": [
      "Computer Vision",
      "PyTorch",
      "Neural Networks"
    ],
    "relatedTopics": [
      "2D Convolutions",
      "Residual Connections",
      "Receptive Field",
      "Pooling Layers",
      "ResNet Architecture"
    ],
    "defaultXp": 85,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "2D Convolutions",
      "Residual Connections",
      "Receptive Field",
      "Pooling Layers",
      "ResNet Architecture"
    ],
    "relatedSkillIds": [
      "Computer Vision",
      "PyTorch",
      "Neural Networks"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-dl-transformers",
    "name": "Transformers",
    "groupName": "Deep Learning",
    "description": "Transformer architecture: Scaled Dot-Product Self-Attention, Multi-Head Attention, positional encodings (RoPE), LayerNorm, and FlashAttention.",
    "icon": "sync",
    "color": "#6366f1",
    "relatedSkills": [
      "Neural Networks",
      "PyTorch",
      "LLMs"
    ],
    "relatedTopics": [
      "Self-Attention Mechanics",
      "Multi-Head Attention",
      "Rotary Position Embeddings",
      "FlashAttention",
      "Encoder-Decoder Stacks"
    ],
    "defaultXp": 95,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Self-Attention Mechanics",
      "Multi-Head Attention",
      "Rotary Position Embeddings",
      "FlashAttention",
      "Encoder-Decoder Stacks"
    ],
    "relatedSkillIds": [
      "Neural Networks",
      "PyTorch",
      "LLMs"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-dl-cv",
    "name": "Computer Vision",
    "groupName": "Deep Learning",
    "description": "Modern vision systems: object detection (YOLO), semantic segmentation (U-Net, Mask R-CNN), image classification, and augmentations with Albumentations.",
    "icon": "camera",
    "color": "#0ea5e9",
    "relatedSkills": [
      "CNNs",
      "PyTorch",
      "Model Serving"
    ],
    "relatedTopics": [
      "YOLO Object Detection",
      "Semantic Segmentation",
      "Image Augmentation",
      "Intersection over Union (IoU)",
      "mAP Evaluation"
    ],
    "defaultXp": 90,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "YOLO Object Detection",
      "Semantic Segmentation",
      "Image Augmentation",
      "Intersection over Union (IoU)",
      "mAP Evaluation"
    ],
    "relatedSkillIds": [
      "CNNs",
      "PyTorch",
      "Model Serving"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-dl-audioai",
    "name": "Audio AI",
    "groupName": "Deep Learning",
    "description": "Audio signal processing: spectrogram generation, Mel-frequency cepstral coefficients (MFCCs), speech recognition (Whisper), and voice synthesis.",
    "icon": "mic",
    "color": "#14b8a6",
    "relatedSkills": [
      "Deep Learning",
      "PyTorch",
      "Multimodal AI"
    ],
    "relatedTopics": [
      "Mel Spectrograms",
      "Automatic Speech Recognition",
      "Speaker Diarization",
      "Audio Normalization",
      "TTS Synthesis"
    ],
    "defaultXp": 85,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Mel Spectrograms",
      "Automatic Speech Recognition",
      "Speaker Diarization",
      "Audio Normalization",
      "TTS Synthesis"
    ],
    "relatedSkillIds": [
      "Deep Learning",
      "PyTorch",
      "Multimodal AI"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-dl-multimodal",
    "name": "Multimodal AI",
    "groupName": "Deep Learning",
    "description": "Cross-modal representations: contrastive vision-language pretraining (CLIP), Vision-Language Models (VLM), visual question answering, and audio-visual fusion.",
    "icon": "images",
    "color": "#10b981",
    "relatedSkills": [
      "Computer Vision",
      "Transformers",
      "LLMs"
    ],
    "relatedTopics": [
      "CLIP Architecture",
      "Contrastive Learning",
      "Vision-Language Models",
      "Cross-Attention Fusion",
      "Zero-Shot Classification"
    ],
    "defaultXp": 90,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "CLIP Architecture",
      "Contrastive Learning",
      "Vision-Language Models",
      "Cross-Attention Fusion",
      "Zero-Shot Classification"
    ],
    "relatedSkillIds": [
      "Computer Vision",
      "Transformers",
      "LLMs"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-genai-llms",
    "name": "LLMs",
    "groupName": "Generative AI",
    "description": "Large Language Models: decoder-only architectures, tokenization algorithms (BPE), temperature/top-p sampling, context windows, and scaling laws.",
    "icon": "chatbubbles",
    "color": "#ec4899",
    "relatedSkills": [
      "Transformers",
      "Prompt Engineering",
      "Fine-tuning"
    ],
    "relatedTopics": [
      "Decoder Architectures",
      "Byte-Pair Encoding",
      "Sampling Parameters",
      "Context Window Dynamics",
      "Scaling Laws"
    ],
    "defaultXp": 95,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Decoder Architectures",
      "Byte-Pair Encoding",
      "Sampling Parameters",
      "Context Window Dynamics",
      "Scaling Laws"
    ],
    "relatedSkillIds": [
      "Transformers",
      "Prompt Engineering",
      "Fine-tuning"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-genai-prompteng",
    "name": "Prompt Engineering",
    "groupName": "Generative AI",
    "description": "Systematic prompting: Few-Shot prompting, Chain-of-Thought (CoT), ReAct framework, structured JSON output constraints, and prompt testing.",
    "icon": "text",
    "color": "#f43f5e",
    "relatedSkills": [
      "LLMs",
      "Evaluation",
      "Agents"
    ],
    "relatedTopics": [
      "Chain-of-Thought",
      "Few-Shot In-Context",
      "JSON Schema Enforcement",
      "Role Prompting",
      "Negative Constraints"
    ],
    "defaultXp": 75,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Chain-of-Thought",
      "Few-Shot In-Context",
      "JSON Schema Enforcement",
      "Role Prompting",
      "Negative Constraints"
    ],
    "relatedSkillIds": [
      "LLMs",
      "Evaluation",
      "Agents"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-genai-rag",
    "name": "RAG",
    "groupName": "Generative AI",
    "description": "Retrieval-Augmented Generation: chunking heuristics, document loaders, dense-sparse hybrid retrieval, contextual compression, and citation grounding.",
    "icon": "library",
    "color": "#a855f7",
    "relatedSkills": [
      "Vector Search",
      "Embeddings",
      "Reranking"
    ],
    "relatedTopics": [
      "Document Chunking",
      "Hybrid Retrieval",
      "Source Attribution",
      "Contextual Compression",
      "RAG Triad"
    ],
    "defaultXp": 95,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Document Chunking",
      "Hybrid Retrieval",
      "Source Attribution",
      "Contextual Compression",
      "RAG Triad"
    ],
    "relatedSkillIds": [
      "Vector Search",
      "Embeddings",
      "Reranking"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-genai-embeddings",
    "name": "Embeddings",
    "groupName": "Generative AI",
    "description": "Dense representation vectors: sentence transformers, cosine similarity metrics, dimensionality reduction, embedding normalization, and fine-tuning embeddings.",
    "icon": "radio",
    "color": "#8b5cf6",
    "relatedSkills": [
      "Vector Search",
      "Linear Algebra",
      "LLMs"
    ],
    "relatedTopics": [
      "Cosine Similarity",
      "Dense Vector Spaces",
      "Sentence Transformers",
      "Embedding Normalization",
      "Contrastive Fine-Tuning"
    ],
    "defaultXp": 80,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Cosine Similarity",
      "Dense Vector Spaces",
      "Sentence Transformers",
      "Embedding Normalization",
      "Contrastive Fine-Tuning"
    ],
    "relatedSkillIds": [
      "Vector Search",
      "Linear Algebra",
      "LLMs"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-genai-vectorsearch",
    "name": "Vector Search",
    "groupName": "Generative AI",
    "description": "Approximate Nearest Neighbor (ANN) index design: HNSW graphs, Inverted File Index with Product Quantization (IVF-PQ), Qdrant, Milvus, and pgvector.",
    "icon": "compass",
    "color": "#6366f1",
    "relatedSkills": [
      "RAG",
      "Embeddings",
      "DBMS"
    ],
    "relatedTopics": [
      "HNSW Graphs",
      "Product Quantization",
      "ANN Benchmarks",
      "Payload Filtering",
      "pgvector"
    ],
    "defaultXp": 90,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "HNSW Graphs",
      "Product Quantization",
      "ANN Benchmarks",
      "Payload Filtering",
      "pgvector"
    ],
    "relatedSkillIds": [
      "RAG",
      "Embeddings",
      "DBMS"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-genai-reranking",
    "name": "Reranking",
    "groupName": "Generative AI",
    "description": "Two-stage retrieval optimization: cross-encoder rerankers (Cohere, BGE-Reranker), Reciprocal Rank Fusion (RRF), and score calibration.",
    "icon": "swap-vertical",
    "color": "#3b82f6",
    "relatedSkills": [
      "Vector Search",
      "RAG",
      "Evaluation"
    ],
    "relatedTopics": [
      "Cross-Encoders",
      "Reciprocal Rank Fusion",
      "Score Normalization",
      "Two-Stage Retrieval",
      "Latency Trade-offs"
    ],
    "defaultXp": 85,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Cross-Encoders",
      "Reciprocal Rank Fusion",
      "Score Normalization",
      "Two-Stage Retrieval",
      "Latency Trade-offs"
    ],
    "relatedSkillIds": [
      "Vector Search",
      "RAG",
      "Evaluation"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-genai-finetuning",
    "name": "Fine-tuning",
    "groupName": "Generative AI",
    "description": "Parameter-efficient model customization: LoRA, QLoRA, instruction tuning, DPO (Direct Preference Optimization), and dataset curation.",
    "icon": "options",
    "color": "#0ea5e9",
    "relatedSkills": [
      "LLMs",
      "PyTorch",
      "Transformers"
    ],
    "relatedTopics": [
      "LoRA & QLoRA",
      "Instruction Tuning",
      "DPO Alignment",
      "4-bit Quantization",
      "Dataset Preparation"
    ],
    "defaultXp": 95,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "LoRA & QLoRA",
      "Instruction Tuning",
      "DPO Alignment",
      "4-bit Quantization",
      "Dataset Preparation"
    ],
    "relatedSkillIds": [
      "LLMs",
      "PyTorch",
      "Transformers"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-genai-agents",
    "name": "Agents",
    "groupName": "Generative AI",
    "description": "Autonomous AI agent design: multi-step planning, reflection loops, state persistence graphs (LangGraph), memory management, and tool routing.",
    "icon": "person-add",
    "color": "#14b8a6",
    "relatedSkills": [
      "MCP",
      "LLMs",
      "FastAPI"
    ],
    "relatedTopics": [
      "State Graphs",
      "ReAct Pattern",
      "Plan-and-Execute",
      "Agent Memory",
      "Tool Routing"
    ],
    "defaultXp": 95,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "State Graphs",
      "ReAct Pattern",
      "Plan-and-Execute",
      "Agent Memory",
      "Tool Routing"
    ],
    "relatedSkillIds": [
      "MCP",
      "LLMs",
      "FastAPI"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-genai-mcp",
    "name": "MCP",
    "groupName": "Generative AI",
    "description": "Model Context Protocol: building standardized JSON-RPC client and server protocols, resource discovery, tool bindings, and prompt templates.",
    "icon": "hardware-chip-outline",
    "color": "#10b981",
    "relatedSkills": [
      "Agents",
      "REST APIs",
      "Software Engineering"
    ],
    "relatedTopics": [
      "JSON-RPC Protocol",
      "MCP Tools & Resources",
      "Tool Discovery",
      "Protocol Security",
      "Sandboxing"
    ],
    "defaultXp": 90,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "JSON-RPC Protocol",
      "MCP Tools & Resources",
      "Tool Discovery",
      "Protocol Security",
      "Sandboxing"
    ],
    "relatedSkillIds": [
      "Agents",
      "REST APIs",
      "Software Engineering"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-genai-eval",
    "name": "Evaluation",
    "groupName": "Generative AI",
    "description": "Quantitative Generative AI evaluation: Ragas, TruLens, LLM-as-a-Judge, hallucination detection, faithfulness metrics, and cost benchmarks.",
    "icon": "shield-checkmark",
    "color": "#22c55e",
    "relatedSkills": [
      "RAG",
      "LLMs",
      "Responsible AI"
    ],
    "relatedTopics": [
      "LLM-as-a-Judge",
      "Faithfulness & Groundedness",
      "Ragas Framework",
      "Hallucination Metrics",
      "Token Cost Benchmarks"
    ],
    "defaultXp": 85,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "LLM-as-a-Judge",
      "Faithfulness & Groundedness",
      "Ragas Framework",
      "Hallucination Metrics",
      "Token Cost Benchmarks"
    ],
    "relatedSkillIds": [
      "RAG",
      "LLMs",
      "Responsible AI"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-eng-fastapi",
    "name": "FastAPI",
    "groupName": "Engineering",
    "description": "High-speed asynchronous Python web framework: Pydantic v2 schemas, Dependency Injection, OpenAPI auto-docs, and middleware configuration.",
    "icon": "rocket",
    "color": "#06b6d4",
    "relatedSkills": [
      "REST APIs",
      "Backend",
      "Python"
    ],
    "relatedTopics": [
      "Pydantic Validation",
      "Dependency Injection",
      "Async Endpoints",
      "Middleware",
      "OpenAPI Documentation"
    ],
    "defaultXp": 85,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Pydantic Validation",
      "Dependency Injection",
      "Async Endpoints",
      "Middleware",
      "OpenAPI Documentation"
    ],
    "relatedSkillIds": [
      "REST APIs",
      "Backend",
      "Python"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-eng-flask",
    "name": "Flask",
    "groupName": "Engineering",
    "description": "Lightweight WSGI Python microframework: Blueprints, request context, Jinja2 templating, and extension ecosystems (Flask-SQLAlchemy).",
    "icon": "flask-outline",
    "color": "#64748b",
    "relatedSkills": [
      "Python",
      "REST APIs",
      "Backend"
    ],
    "relatedTopics": [
      "Blueprints",
      "Application Context",
      "Jinja2 Templates",
      "WSGI Internals",
      "Flask Extensions"
    ],
    "defaultXp": 70,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Blueprints",
      "Application Context",
      "Jinja2 Templates",
      "WSGI Internals",
      "Flask Extensions"
    ],
    "relatedSkillIds": [
      "Python",
      "REST APIs",
      "Backend"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-eng-django",
    "name": "Django",
    "groupName": "Engineering",
    "description": "Batteries-included full-stack framework: Django ORM, authentication system, admin interface, migration engine, and security middleware.",
    "icon": "browsers",
    "color": "#059669",
    "relatedSkills": [
      "Backend",
      "Databases",
      "Python"
    ],
    "relatedTopics": [
      "Django ORM",
      "Schema Migrations",
      "Admin Panel",
      "Authentication",
      "Security Middleware"
    ],
    "defaultXp": 80,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Django ORM",
      "Schema Migrations",
      "Admin Panel",
      "Authentication",
      "Security Middleware"
    ],
    "relatedSkillIds": [
      "Backend",
      "Databases",
      "Python"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-eng-restapis",
    "name": "REST APIs",
    "groupName": "Engineering",
    "description": "RESTful service design: HTTP verbs, status code semantics, idempotent operations, pagination, filtering, rate limiting, and API versioning.",
    "icon": "link",
    "color": "#0284c7",
    "relatedSkills": [
      "FastAPI",
      "Backend",
      "Networks"
    ],
    "relatedTopics": [
      "HTTP Semantics",
      "API Versioning",
      "Pagination Strategies",
      "Rate Limiting",
      "Error Handling Standards"
    ],
    "defaultXp": 80,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "HTTP Semantics",
      "API Versioning",
      "Pagination Strategies",
      "Rate Limiting",
      "Error Handling Standards"
    ],
    "relatedSkillIds": [
      "FastAPI",
      "Backend",
      "Networks"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-eng-docker",
    "name": "Docker",
    "groupName": "Engineering",
    "description": "Container virtualization: multi-stage Dockerfiles, image size minimization, non-root user security, volume mounts, and Docker Compose networking.",
    "icon": "boat",
    "color": "#0284c7",
    "relatedSkills": [
      "CI/CD",
      "Kubernetes",
      "Engineering"
    ],
    "relatedTopics": [
      "Multi-Stage Builds",
      "Docker Compose",
      "Image Optimization",
      "Container Security",
      "Volume Management"
    ],
    "defaultXp": 85,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Multi-Stage Builds",
      "Docker Compose",
      "Image Optimization",
      "Container Security",
      "Volume Management"
    ],
    "relatedSkillIds": [
      "CI/CD",
      "Kubernetes",
      "Engineering"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-eng-databases",
    "name": "Databases",
    "groupName": "Engineering",
    "description": "Polyglot database systems: relational (PostgreSQL), document (MongoDB), key-value (Redis), and columnar analytics stores (ClickHouse).",
    "icon": "server-outline",
    "color": "#3b82f6",
    "relatedSkills": [
      "SQL",
      "DBMS",
      "System Design"
    ],
    "relatedTopics": [
      "PostgreSQL",
      "Redis Caching",
      "ClickHouse Columnar",
      "Database Indexing",
      "Connection Pooling"
    ],
    "defaultXp": 85,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "PostgreSQL",
      "Redis Caching",
      "ClickHouse Columnar",
      "Database Indexing",
      "Connection Pooling"
    ],
    "relatedSkillIds": [
      "SQL",
      "DBMS",
      "System Design"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-eng-backend",
    "name": "Backend",
    "groupName": "Engineering",
    "description": "Server-side systems: authentication (JWT, OAuth2), authorization, connection pooling, graceful shutdowns, and horizontal stateless scaling.",
    "icon": "hardware-chip",
    "color": "#6366f1",
    "relatedSkills": [
      "FastAPI",
      "Databases",
      "System Design"
    ],
    "relatedTopics": [
      "OAuth2 / JWT",
      "Graceful Shutdown",
      "Connection Pools",
      "Stateless Scaling",
      "Session Management"
    ],
    "defaultXp": 85,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "OAuth2 / JWT",
      "Graceful Shutdown",
      "Connection Pools",
      "Stateless Scaling",
      "Session Management"
    ],
    "relatedSkillIds": [
      "FastAPI",
      "Databases",
      "System Design"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-eng-dataeng",
    "name": "Data Engineering",
    "groupName": "Engineering",
    "description": "Data platform architecture: batch and streaming ingestion, lakehouse formats (Iceberg, Delta Lake), data modeling, and orchestration.",
    "icon": "git-branch",
    "color": "#10b981",
    "relatedSkills": [
      "Kafka",
      "Spark",
      "SQL"
    ],
    "relatedTopics": [
      "Lakehouse Architecture",
      "Batch & Streaming",
      "Partitioning Strategies",
      "Data Quality Gates",
      "Data Catalogs"
    ],
    "defaultXp": 90,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Lakehouse Architecture",
      "Batch & Streaming",
      "Partitioning Strategies",
      "Data Quality Gates",
      "Data Catalogs"
    ],
    "relatedSkillIds": [
      "Kafka",
      "Spark",
      "SQL"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-eng-kafka",
    "name": "Kafka",
    "groupName": "Engineering",
    "description": "Distributed event streaming platform: topics, partitions, consumer groups, offsets, replication factor, Avro schemas, and KRaft consensus.",
    "icon": "repeat",
    "color": "#f97316",
    "relatedSkills": [
      "Data Engineering",
      "System Design",
      "Backend"
    ],
    "relatedTopics": [
      "Partitioning & Offsets",
      "Consumer Groups",
      "Exactly-Once Semantics",
      "Schema Registry (Avro)",
      "Kafka Connect"
    ],
    "defaultXp": 90,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Partitioning & Offsets",
      "Consumer Groups",
      "Exactly-Once Semantics",
      "Schema Registry (Avro)",
      "Kafka Connect"
    ],
    "relatedSkillIds": [
      "Data Engineering",
      "System Design",
      "Backend"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-eng-spark",
    "name": "Spark",
    "groupName": "Engineering",
    "description": "Large-scale distributed data processing: Apache Spark RDDs, DataFrames, Catalyst query optimizer, Tungsten execution, and PySpark streaming.",
    "icon": "sparkles-outline",
    "color": "#e11d48",
    "relatedSkills": [
      "Data Engineering",
      "SQL",
      "Python"
    ],
    "relatedTopics": [
      "Catalyst Optimizer",
      "Tungsten Engine",
      "Partition Shuffling",
      "PySpark DataFrames",
      "Structured Streaming"
    ],
    "defaultXp": 90,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Catalyst Optimizer",
      "Tungsten Engine",
      "Partition Shuffling",
      "PySpark DataFrames",
      "Structured Streaming"
    ],
    "relatedSkillIds": [
      "Data Engineering",
      "SQL",
      "Python"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-prodai-mlops",
    "name": "MLOps",
    "groupName": "Production AI",
    "description": "Machine Learning Operations: automated retraining triggers, model registries, experiment tracking, training-serving parity, and governance.",
    "icon": "infinite",
    "color": "#06b6d4",
    "relatedSkills": [
      "CI/CD",
      "MLflow",
      "Model Serving"
    ],
    "relatedTopics": [
      "Automated Retraining",
      "Model Governance",
      "Data Drift Monitoring",
      "Experiment Tracking",
      "Training-Serving Skew"
    ],
    "defaultXp": 95,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Automated Retraining",
      "Model Governance",
      "Data Drift Monitoring",
      "Experiment Tracking",
      "Training-Serving Skew"
    ],
    "relatedSkillIds": [
      "CI/CD",
      "MLflow",
      "Model Serving"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-prodai-llmops",
    "name": "LLMOps",
    "groupName": "Production AI",
    "description": "Large Language Model Operations: prompt registries, semantic caching, token cost tracking, rate limit gateways, and guardrails enforcement.",
    "icon": "sparkles",
    "color": "#ec4899",
    "relatedSkills": [
      "MLOps",
      "LLMs",
      "Monitoring"
    ],
    "relatedTopics": [
      "Semantic Caching",
      "Token Cost FinOps",
      "Prompt Versioning",
      "Rate-Limiting Gateways",
      "Guardrails AI"
    ],
    "defaultXp": 90,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Semantic Caching",
      "Token Cost FinOps",
      "Prompt Versioning",
      "Rate-Limiting Gateways",
      "Guardrails AI"
    ],
    "relatedSkillIds": [
      "MLOps",
      "LLMs",
      "Monitoring"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-prodai-mlflow",
    "name": "MLflow",
    "groupName": "Production AI",
    "description": "Standardized ML platform: tracking parameters and metrics, artifact logging, model registry staging, and reproducible MLproject environments.",
    "icon": "file-tray-full",
    "color": "#0284c7",
    "relatedSkills": [
      "MLOps",
      "Model Serving",
      "Python"
    ],
    "relatedTopics": [
      "Experiment Tracking",
      "Artifact Storage",
      "Model Registry",
      "Model Flavors",
      "Run Comparison"
    ],
    "defaultXp": 85,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Experiment Tracking",
      "Artifact Storage",
      "Model Registry",
      "Model Flavors",
      "Run Comparison"
    ],
    "relatedSkillIds": [
      "MLOps",
      "Model Serving",
      "Python"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-prodai-cicd",
    "name": "CI/CD",
    "groupName": "Production AI",
    "description": "Continuous Integration & Deployment: automated GitHub Actions pipelines, linting, unit testing, Docker image packaging, and deployment gates.",
    "icon": "git-commit-outline",
    "color": "#10b981",
    "relatedSkills": [
      "Docker",
      "Kubernetes",
      "Software Engineering"
    ],
    "relatedTopics": [
      "GitHub Actions",
      "Automated Testing",
      "Docker Buildx",
      "Deployment Strategies",
      "Branch Protection"
    ],
    "defaultXp": 85,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "GitHub Actions",
      "Automated Testing",
      "Docker Buildx",
      "Deployment Strategies",
      "Branch Protection"
    ],
    "relatedSkillIds": [
      "Docker",
      "Kubernetes",
      "Software Engineering"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-prodai-cloud",
    "name": "Cloud",
    "groupName": "Production AI",
    "description": "Cloud infrastructure fundamentals (AWS / GCP): compute instances, object storage buckets (S3/GCS), IAM permissions, VPC networking, and Terraform.",
    "icon": "cloud",
    "color": "#38bdf8",
    "relatedSkills": [
      "Kubernetes",
      "Monitoring",
      "System Design"
    ],
    "relatedTopics": [
      "IAM Roles & Policies",
      "S3 / GCS Storage",
      "VPC Networking",
      "Terraform IaC",
      "Cloud Compute"
    ],
    "defaultXp": 85,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "IAM Roles & Policies",
      "S3 / GCS Storage",
      "VPC Networking",
      "Terraform IaC",
      "Cloud Compute"
    ],
    "relatedSkillIds": [
      "Kubernetes",
      "Monitoring",
      "System Design"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-prodai-monitoring",
    "name": "Monitoring",
    "groupName": "Production AI",
    "description": "Observability and telemetry: Prometheus metric scraping, OpenTelemetry distributed tracing, Grafana dashboards, and alert manager rules.",
    "icon": "pulse",
    "color": "#f59e0b",
    "relatedSkills": [
      "Production AI",
      "Cloud",
      "System Design"
    ],
    "relatedTopics": [
      "Prometheus Metrics",
      "OpenTelemetry Tracing",
      "Grafana Dashboards",
      "Alert Manager",
      "SLA / SLO Tracking"
    ],
    "defaultXp": 85,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Prometheus Metrics",
      "OpenTelemetry Tracing",
      "Grafana Dashboards",
      "Alert Manager",
      "SLA / SLO Tracking"
    ],
    "relatedSkillIds": [
      "Production AI",
      "Cloud",
      "System Design"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-prodai-kubernetes",
    "name": "Kubernetes",
    "groupName": "Production AI",
    "description": "Container orchestration: Pods, Deployments, Services, Ingress, Horizontal Pod Autoscaling (HPA), Helm charts, and GPU node scheduling.",
    "icon": "logo-docker",
    "color": "#3b82f6",
    "relatedSkills": [
      "Docker",
      "Cloud",
      "CI/CD"
    ],
    "relatedTopics": [
      "Pods & Deployments",
      "Horizontal Pod Autoscaler",
      "Helm Charts",
      "GPU Operator",
      "Ingress Controllers"
    ],
    "defaultXp": 95,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Pods & Deployments",
      "Horizontal Pod Autoscaler",
      "Helm Charts",
      "GPU Operator",
      "Ingress Controllers"
    ],
    "relatedSkillIds": [
      "Docker",
      "Cloud",
      "CI/CD"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-prodai-modelserving",
    "name": "Model Serving",
    "groupName": "Production AI",
    "description": "High-throughput inference architectures: NVIDIA Triton Inference Server, vLLM, ONNX Runtime, TensorRT, dynamic batching, and model quantization.",
    "icon": "flash-outline",
    "color": "#f97316",
    "relatedSkills": [
      "MLOps",
      "PyTorch",
      "FastAPI"
    ],
    "relatedTopics": [
      "Triton Inference Server",
      "vLLM High-Throughput",
      "ONNX Runtime",
      "Dynamic Batching",
      "INT8 Quantization"
    ],
    "defaultXp": 90,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Triton Inference Server",
      "vLLM High-Throughput",
      "ONNX Runtime",
      "Dynamic Batching",
      "INT8 Quantization"
    ],
    "relatedSkillIds": [
      "MLOps",
      "PyTorch",
      "FastAPI"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-prodai-responsibleai",
    "name": "Responsible AI",
    "groupName": "Production AI",
    "description": "Ethics and governance in AI: fairness auditing, bias mitigation, differential privacy, transparency documentation (Model Cards), and compliance.",
    "icon": "shield",
    "color": "#14b8a6",
    "relatedSkills": [
      "Explainability",
      "Evaluation",
      "Software Engineering"
    ],
    "relatedTopics": [
      "Fairness Audits",
      "Differential Privacy",
      "Model Cards",
      "Bias Mitigation",
      "Regulatory Compliance"
    ],
    "defaultXp": 80,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Fairness Audits",
      "Differential Privacy",
      "Model Cards",
      "Bias Mitigation",
      "Regulatory Compliance"
    ],
    "relatedSkillIds": [
      "Explainability",
      "Evaluation",
      "Software Engineering"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-res-paperreading",
    "name": "Paper Reading",
    "groupName": "Research",
    "description": "Critical analysis of primary research literature: identifying novelty claims, analyzing mathematical formulations, and evaluating empirical integrity.",
    "icon": "book",
    "color": "#6366f1",
    "relatedSkills": [
      "Research Writing",
      "Reproduction",
      "Deep Learning"
    ],
    "relatedTopics": [
      "Literature Review",
      "Novelty Assessment",
      "Mathematical Verification",
      "ArXiv Traversal",
      "Conference Proceedings"
    ],
    "defaultXp": 75,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Literature Review",
      "Novelty Assessment",
      "Mathematical Verification",
      "ArXiv Traversal",
      "Conference Proceedings"
    ],
    "relatedSkillIds": [
      "Research Writing",
      "Reproduction",
      "Deep Learning"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-res-reproduction",
    "name": "Reproduction",
    "groupName": "Research",
    "description": "Empirical reproduction of published AI papers: environment replication, dataset curation, code refactoring, and verifying reported benchmarks.",
    "icon": "copy",
    "color": "#a855f7",
    "relatedSkills": [
      "Paper Reading",
      "PyTorch",
      "Benchmarking"
    ],
    "relatedTopics": [
      "Baseline Replication",
      "Seed Sensitivity",
      "Hyperparameter Matching",
      "Dataset Re-Creation",
      "Discrepancy Analysis"
    ],
    "defaultXp": 90,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Baseline Replication",
      "Seed Sensitivity",
      "Hyperparameter Matching",
      "Dataset Re-Creation",
      "Discrepancy Analysis"
    ],
    "relatedSkillIds": [
      "Paper Reading",
      "PyTorch",
      "Benchmarking"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-res-benchmarking",
    "name": "Benchmarking",
    "groupName": "Research",
    "description": "Rigorous performance benchmarking: standardized datasets, hardware metric profiling (TFLOPS, memory bandwidth), latency P99, and statistical variance.",
    "icon": "timer",
    "color": "#ec4899",
    "relatedSkills": [
      "Reproduction",
      "Ablation",
      "Model Serving"
    ],
    "relatedTopics": [
      "Standardized Datasets",
      "TFLOPS Compute Efficiency",
      "Latency Percentiles",
      "Variance Bounds",
      "Benchmark Suites"
    ],
    "defaultXp": 85,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Standardized Datasets",
      "TFLOPS Compute Efficiency",
      "Latency Percentiles",
      "Variance Bounds",
      "Benchmark Suites"
    ],
    "relatedSkillIds": [
      "Reproduction",
      "Ablation",
      "Model Serving"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-res-ablation",
    "name": "Ablation",
    "groupName": "Research",
    "description": "Systematic scientific ablation studies: isolating component contributions, hyperparameter sensitivity matrices, and negative control testing.",
    "icon": "cut",
    "color": "#e11d48",
    "relatedSkills": [
      "Benchmarking",
      "Experimental Design",
      "Research Writing"
    ],
    "relatedTopics": [
      "Component Isolation",
      "Sensitivity Matrices",
      "Negative Controls",
      "Statistical Significance",
      "Ablation Tables"
    ],
    "defaultXp": 85,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Component Isolation",
      "Sensitivity Matrices",
      "Negative Controls",
      "Statistical Significance",
      "Ablation Tables"
    ],
    "relatedSkillIds": [
      "Benchmarking",
      "Experimental Design",
      "Research Writing"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-res-researchwriting",
    "name": "Research Writing",
    "groupName": "Research",
    "description": "Academic and technical communication: LaTeX document typesetting, methodology exposition, publication-grade figures, and peer review rebuttals.",
    "icon": "create",
    "color": "#f43f5e",
    "relatedSkills": [
      "Paper Reading",
      "Technical Communication",
      "Career"
    ],
    "relatedTopics": [
      "LaTeX Typesetting",
      "Figure Generation",
      "Methodology Structuring",
      "Citation Management",
      "Peer Review Process"
    ],
    "defaultXp": 80,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "LaTeX Typesetting",
      "Figure Generation",
      "Methodology Structuring",
      "Citation Management",
      "Peer Review Process"
    ],
    "relatedSkillIds": [
      "Paper Reading",
      "Technical Communication",
      "Career"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-res-advancedai",
    "name": "Advanced AI",
    "groupName": "Research",
    "description": "Frontier AI paradigms: diffusion probabilistic models, state-space models (Mamba), neural algorithmic reasoning, and embodied foundation models.",
    "icon": "planet-outline",
    "color": "#8b5cf6",
    "relatedSkills": [
      "Transformers",
      "Deep Learning",
      "PyTorch"
    ],
    "relatedTopics": [
      "Diffusion Models",
      "State-Space Models (Mamba)",
      "Embodied AI",
      "Self-Supervised Learning",
      "Flow Matching"
    ],
    "defaultXp": 95,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Diffusion Models",
      "State-Space Models (Mamba)",
      "Embodied AI",
      "Self-Supervised Learning",
      "Flow Matching"
    ],
    "relatedSkillIds": [
      "Transformers",
      "Deep Learning",
      "PyTorch"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-career-resume",
    "name": "Resume",
    "groupName": "Career",
    "description": "Crafting elite technical resumes: quantified impact bullets (XYZ formula), ATS optimization, portfolio linking, and executive clarity.",
    "icon": "document-text",
    "color": "#38bdf8",
    "relatedSkills": [
      "Portfolio",
      "Technical Communication",
      "Networking"
    ],
    "relatedTopics": [
      "XYZ Bullet Formula",
      "ATS Optimization",
      "Impact Quantification",
      "Technical Focus",
      "Resume Screening"
    ],
    "defaultXp": 70,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "XYZ Bullet Formula",
      "ATS Optimization",
      "Impact Quantification",
      "Technical Focus",
      "Resume Screening"
    ],
    "relatedSkillIds": [
      "Portfolio",
      "Technical Communication",
      "Networking"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-career-portfolio",
    "name": "Portfolio",
    "groupName": "Career",
    "description": "Engineering public proof of work: GitHub documentation, live interactive demo deployments, clean README architectural diagrams, and video walkthroughs.",
    "icon": "briefcase",
    "color": "#0ea5e9",
    "relatedSkills": [
      "Resume",
      "Software Engineering",
      "Technical Communication"
    ],
    "relatedTopics": [
      "GitHub Readmes",
      "Live Demos",
      "Architecture Diagrams",
      "Proof of Work",
      "Project Walkthroughs"
    ],
    "defaultXp": 80,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "GitHub Readmes",
      "Live Demos",
      "Architecture Diagrams",
      "Proof of Work",
      "Project Walkthroughs"
    ],
    "relatedSkillIds": [
      "Resume",
      "Software Engineering",
      "Technical Communication"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-career-interviewprep",
    "name": "Interview Preparation",
    "groupName": "Career",
    "description": "Technical interview mastery: coding rounds (DSA), system design presentations, behavioral STAR responses, and machine learning case studies.",
    "icon": "chatbubble-ellipses",
    "color": "#6366f1",
    "relatedSkills": [
      "System Design",
      "DSA",
      "Technical Communication"
    ],
    "relatedTopics": [
      "STAR Method",
      "System Design Rounds",
      "Live Coding Protocol",
      "ML Case Studies",
      "Negotiation"
    ],
    "defaultXp": 85,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "STAR Method",
      "System Design Rounds",
      "Live Coding Protocol",
      "ML Case Studies",
      "Negotiation"
    ],
    "relatedSkillIds": [
      "System Design",
      "DSA",
      "Technical Communication"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-career-networking",
    "name": "Networking",
    "groupName": "Career",
    "description": "Strategic professional connections: open-source community engagement, technical conference participation, thoughtful outreach, and peer mentorship.",
    "icon": "people",
    "color": "#10b981",
    "relatedSkills": [
      "Technical Communication",
      "Career",
      "Portfolio"
    ],
    "relatedTopics": [
      "Open-Source Contribution",
      "Technical Conferences",
      "LinkedIn Outreach",
      "Peer Mentorship",
      "Community Presence"
    ],
    "defaultXp": 65,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Open-Source Contribution",
      "Technical Conferences",
      "LinkedIn Outreach",
      "Peer Mentorship",
      "Community Presence"
    ],
    "relatedSkillIds": [
      "Technical Communication",
      "Career",
      "Portfolio"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-career-techcomm",
    "name": "Technical Communication",
    "groupName": "Career",
    "description": "Articulating complex technical concepts: architectural decision records (ADRs), engineering blog posts, executive summaries, and cross-functional presentations.",
    "icon": "megaphone",
    "color": "#f59e0b",
    "relatedSkills": [
      "Resume",
      "Portfolio",
      "Software Engineering"
    ],
    "relatedTopics": [
      "Architecture Decision Records",
      "Engineering Blogs",
      "Cross-Functional Pitching",
      "Whitepapers",
      "Slide Design"
    ],
    "defaultXp": 75,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Architecture Decision Records",
      "Engineering Blogs",
      "Cross-Functional Pitching",
      "Whitepapers",
      "Slide Design"
    ],
    "relatedSkillIds": [
      "Resume",
      "Portfolio",
      "Software Engineering"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-fit-strength",
    "name": "Strength",
    "groupName": "Fitness and Personal Development",
    "description": "Progressive overload resistance training: compound barbell lifts (squat, bench, deadlift, overhead press), RPE autoregulation, and periodization.",
    "icon": "barbell",
    "color": "#ef4444",
    "relatedSkills": [
      "Endurance",
      "Mobility",
      "Nutrition"
    ],
    "relatedTopics": [
      "Compound Lifts",
      "Progressive Overload",
      "RPE Autoregulation",
      "Linear Periodization",
      "Hypertrophy"
    ],
    "defaultXp": 80,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Compound Lifts",
      "Progressive Overload",
      "RPE Autoregulation",
      "Linear Periodization",
      "Hypertrophy"
    ],
    "relatedSkillIds": [
      "Endurance",
      "Mobility",
      "Nutrition"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-fit-endurance",
    "name": "Endurance",
    "groupName": "Fitness and Personal Development",
    "description": "Cardiovascular stamina and energy capacity: Zone 2 aerobic base conditioning, VO2 max intervals, lactate threshold pacing, and resting heart rate reduction.",
    "icon": "heart",
    "color": "#f97316",
    "relatedSkills": [
      "Running",
      "Strength",
      "Nutrition"
    ],
    "relatedTopics": [
      "Zone 2 Conditioning",
      "VO2 Max Intervals",
      "Lactate Threshold",
      "Resting Heart Rate",
      "Mitochondrial Density"
    ],
    "defaultXp": 80,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Zone 2 Conditioning",
      "VO2 Max Intervals",
      "Lactate Threshold",
      "Resting Heart Rate",
      "Mitochondrial Density"
    ],
    "relatedSkillIds": [
      "Running",
      "Strength",
      "Nutrition"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-fit-running",
    "name": "Running",
    "groupName": "Fitness and Personal Development",
    "description": "Running biomechanics and volume progression: cadence optimization (170-180 SPM), midfoot striking, weekly mileage ramp rules, and recovery runs.",
    "icon": "walk",
    "color": "#eab308",
    "relatedSkills": [
      "Endurance",
      "Mobility",
      "Discipline"
    ],
    "relatedTopics": [
      "Cadence Optimization",
      "Midfoot Striking",
      "Weekly Mileage Ramp",
      "Aerobic Base",
      "Injury Prevention"
    ],
    "defaultXp": 75,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Cadence Optimization",
      "Midfoot Striking",
      "Weekly Mileage Ramp",
      "Aerobic Base",
      "Injury Prevention"
    ],
    "relatedSkillIds": [
      "Endurance",
      "Mobility",
      "Discipline"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-fit-mobility",
    "name": "Mobility",
    "groupName": "Fitness and Personal Development",
    "description": "Joint mobility and flexibility: thoracic spine extension, hip flexor opening, ankle dorsiflexion, dynamic warmups, and active recovery routines.",
    "icon": "body",
    "color": "#14b8a6",
    "relatedSkills": [
      "Strength",
      "Running",
      "Discipline"
    ],
    "relatedTopics": [
      "Thoracic Mobility",
      "Hip Flexor Opening",
      "Ankle Dorsiflexion",
      "Dynamic Warmups",
      "Joint Health"
    ],
    "defaultXp": 70,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Thoracic Mobility",
      "Hip Flexor Opening",
      "Ankle Dorsiflexion",
      "Dynamic Warmups",
      "Joint Health"
    ],
    "relatedSkillIds": [
      "Strength",
      "Running",
      "Discipline"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-fit-nutrition",
    "name": "Nutrition",
    "groupName": "Fitness and Personal Development",
    "description": "Macronutrient partitioning and metabolic optimization: protein targets (1.6-2.2g/kg), micronutrient adequacy, hydration electrolytes, and sleep hygiene.",
    "icon": "nutrition",
    "color": "#22c55e",
    "relatedSkills": [
      "Strength",
      "Endurance",
      "Discipline"
    ],
    "relatedTopics": [
      "Macronutrient Splits",
      "Protein Synthesis",
      "Micronutrient Density",
      "Electrolyte Balance",
      "Meal Timing"
    ],
    "defaultXp": 75,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Macronutrient Splits",
      "Protein Synthesis",
      "Micronutrient Density",
      "Electrolyte Balance",
      "Meal Timing"
    ],
    "relatedSkillIds": [
      "Strength",
      "Endurance",
      "Discipline"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-fit-skincare",
    "name": "Skincare",
    "groupName": "Fitness and Personal Development",
    "description": "Dermatological self-care protocol: daily broad-spectrum SPF50 protection, gentle pH-balanced cleansing, barrier moisturization, and retinoid night routines.",
    "icon": "sparkles-outline",
    "color": "#06b6d4",
    "relatedSkills": [
      "Grooming",
      "Discipline",
      "Nutrition"
    ],
    "relatedTopics": [
      "Broad-Spectrum Sunscreen",
      "Moisture Barrier",
      "Retinoid Night Routine",
      "Gentle Cleansing",
      "Hyaluronic Acid"
    ],
    "defaultXp": 65,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Broad-Spectrum Sunscreen",
      "Moisture Barrier",
      "Retinoid Night Routine",
      "Gentle Cleansing",
      "Hyaluronic Acid"
    ],
    "relatedSkillIds": [
      "Grooming",
      "Discipline",
      "Nutrition"
    ],
    "personalNotes": null
  },
  {
    "id": "skill-fit-grooming",
    "name": "Grooming",
    "groupName": "Fitness and Personal Development",
    "description": "Personal aesthetic presentation: precision haircut maintenance, beard shaping, dental hygiene, signature scent profiles, and wardrobe tailoring.",
    "icon": "cut-outline",
    "color": "#8b5cf6",
    "relatedSkills": [
      "Skincare",
      "Discipline",
      "Career"
    ],
    "relatedTopics": [
      "Haircut Maintenance",
      "Beard Shaping",
      "Dental Hygiene",
      "Fragrance Profiles",
      "Tailoring"
    ],
    "defaultXp": 65,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Haircut Maintenance",
      "Beard Shaping",
      "Dental Hygiene",
      "Fragrance Profiles",
      "Tailoring"
    ],
    "relatedSkillIds": [
      "Skincare",
      "Discipline",
      "Career"
    ],
    "personalNotes": null
  },
  {
    "id": "fit-discipline",
    "name": "Discipline",
    "groupName": "Fitness and Personal Development",
    "description": "Solo Leveling mental fortitude: non-negotiable daily morning routines, digital distraction detox, emotional regulation, and unshakable consistency.",
    "icon": "flame-outline",
    "color": "#e11d48",
    "relatedSkills": [
      "Strength",
      "Career",
      "Software Engineering"
    ],
    "relatedTopics": [
      "Morning Protocol",
      "Dopamine Detox",
      "Consistency Streaks",
      "Emotional Regulation",
      "Deep Focus Intervals"
    ],
    "defaultXp": 90,
    "isActive": false,
    "isFavorite": false,
    "status": "not_started",
    "practiceSessionsCount": 0,
    "totalFocusMinutes": 0,
    "earnedXp": 0,
    "relatedTopicIds": [
      "Morning Protocol",
      "Dopamine Detox",
      "Consistency Streaks",
      "Emotional Regulation",
      "Deep Focus Intervals"
    ],
    "relatedSkillIds": [
      "Strength",
      "Career",
      "Software Engineering"
    ],
    "personalNotes": null
  }
];

export const SKILLS_BY_GROUP = SKILL_GROUPS.reduce<Record<string, OpenSkillItem[]>>((acc, group) => {
  acc[group] = OPEN_SKILLS_DIRECTORY.filter((skill) => skill.groupName === group);
  return acc;
}, {});
