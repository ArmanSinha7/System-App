/**
 * SYSTEM — Continuous Development Roadmap Templates
 * 
 * Provides continuous, checkbox-driven development roadmaps across:
 * - Academics & Core CS
 * - Software Engineering & Architecture
 * - AI & Emerging Tech
 * - Physical Fitness & Athletics
 * - Looksmaxing & Personal Care
 * - Systems & Life Architecture
 * 
 * NO artificial L1-L5 mastery locks: All items are accessible, transparent, and checkbox-driven.
 */

export type RoadmapCategory =
  | 'Academics & Core CS'
  | 'Software Engineering & Architecture'
  | 'AI & Emerging Tech'
  | 'Physical Fitness & Athletics'
  | 'Looksmaxing & Personal Care'
  | 'Systems & Life Architecture';

export type RoadmapImportance = 'Critical' | 'High' | 'Medium' | 'Foundational';

export interface RoadmapSubtask {
  id: string;
  title: string;
}

export interface RoadmapItemTemplate {
  id: string;
  title: string;
  shortDescription: string;
  detailedExplanation: string;
  category: RoadmapCategory;
  importance: RoadmapImportance;
  weight: number; // Critical = 4, High = 3, Medium = 2, Foundational = 1
  estimatedTime: string;
  associatedSkills: string[];
  xpReward: number; // 25 to 150 XP
  categoryIcon: string;
  subtasks?: Array<{ id: string; title: string }>;
}

export const ROADMAP_CATEGORIES: readonly RoadmapCategory[] = [
  'Academics & Core CS',
  'Software Engineering & Architecture',
  'AI & Emerging Tech',
  'Physical Fitness & Athletics',
  'Looksmaxing & Personal Care',
  'Systems & Life Architecture',
] as const;

export const IMPORTANCE_WEIGHT_MAP: Record<RoadmapImportance, number> = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Foundational: 1,
} as const;

export const INITIAL_ROADMAP_ITEMS: RoadmapItemTemplate[] = [
  // =========================================================================
  // 1. Academics & Core CS (7 Continuous Items)
  // =========================================================================
  {
    id: 'roadmap-cs-discrete-math',
    title: 'Discrete Mathematics & Mathematical Proofs',
    shortDescription: 'Master propositional logic, predicate calculus, mathematical induction, set theory, and combinatorics.',
    detailedExplanation: 'Rigorous formal proofs form the foundation of theoretical computer science. Focus on direct proofs, proof by contradiction, contrapositive reasoning, and strong induction. Study recurrence relations, the pigeonhole principle, and modular arithmetic to establish rock-solid theoretical intuition for algorithm analysis.',
    category: 'Academics & Core CS',
    importance: 'Foundational',
    weight: 1,
    estimatedTime: '30 hours',
    associatedSkills: ['Mathematics', 'Logic', 'Proof Techniques', 'Core CS'],
    xpReward: 60,
    categoryIcon: 'school',
    subtasks: [
      { id: 'math-proofs', title: 'Master Direct, Contradiction, and Contrapositive proof techniques' },
      { id: 'math-induction', title: 'Prove mathematical statements via Weak and Strong Mathematical Induction' },
      { id: 'math-recurrences', title: 'Solve linear recurrence relations using characteristic equations' },
      { id: 'math-combinatorics', title: 'Apply Pigeonhole Principle and Inclusion-Exclusion Principle to counting problems' },
    ],
  },
  {
    id: 'roadmap-cs-dsa-trees-graphs',
    title: 'Data Structures: Trees, Graphs & Disjoint Sets',
    shortDescription: 'Implement and analyze Binary Search Trees, AVL / Red-Black Trees, Heaps, Trie, Graphs, and Union-Find.',
    detailedExplanation: 'Non-linear data structures represent hierarchical and networked information. Implement from scratch: self-balancing BSTs, binary heaps, disjoint set union with path compression and rank heuristic, adjacency lists, and prefix trees (Tries). Analyze amortized time complexity and pointer manipulation mechanics.',
    category: 'Academics & Core CS',
    importance: 'Critical',
    weight: 4,
    estimatedTime: '40 hours',
    associatedSkills: ['DSA', 'Data Structures', 'Algorithms', 'Problem Solving'],
    xpReward: 120,
    categoryIcon: 'code-working',
    subtasks: [
      { id: 'dsa-bst-avl', title: 'Implement Binary Search Tree with AVL tree rotations for self-balancing' },
      { id: 'dsa-heaps', title: 'Build Min/Max Binary Heap with heapify-up and heapify-down in O(log N)' },
      { id: 'dsa-union-find', title: 'Construct Disjoint Set Union (DSU) with Path Compression and Union by Rank' },
      { id: 'dsa-trie', title: 'Implement Trie prefix tree with insert, search, and prefix matching' },
    ],
  },
  {
    id: 'roadmap-cs-algorithms-dynamic-programming',
    title: 'Algorithmic Mastery: Dynamic Programming & Greedy Strategies',
    shortDescription: 'Formulate optimal substructure, overlapping subproblems, state transitions, and memory-optimized bottom-up DP.',
    detailedExplanation: 'Dynamic Programming solves complex problems by decomposing them into simpler overlapping subproblems. Master state definition, base case identification, recurrence relations, and space optimization (sliding windows, state compression). Cover 0/1 Knapsack, Longest Common Subsequence, Matrix Chain Multiplication, and Digit DP.',
    category: 'Academics & Core CS',
    importance: 'Critical',
    weight: 4,
    estimatedTime: '45 hours',
    associatedSkills: ['DSA', 'Algorithms', 'Optimization', 'Mathematical Logic'],
    xpReward: 140,
    categoryIcon: 'calculator',
    subtasks: [
      { id: 'algo-1d-dp', title: 'Formulate 1D DP states (Climbing Stairs, House Robber, Coin Change) with space optimization' },
      { id: 'algo-2d-dp', title: 'Derive 2D DP grids for Longest Common Subsequence and Edit Distance' },
      { id: 'algo-knapsack', title: 'Implement 0/1 Knapsack and Unbounded Knapsack variants with 1D row caching' },
      { id: 'algo-tree-dp', title: 'Solve Tree DP problems (Maximum Independent Set, Tree Diameter)' },
    ],
  },
  {
    id: 'roadmap-cs-operating-systems-internals',
    title: 'Operating Systems: Concurrency, Virtual Memory & Kernel Internals',
    shortDescription: 'Demystify process scheduling, thread synchronization, deadlocks, paging, TLB, and virtual memory.',
    detailedExplanation: 'Understand how the operating system multiplexes hardware resources safely. Deeply analyze process creation (fork/exec), CPU scheduling algorithms (CFS, Multi-Level Feedback Queue), mutual exclusion primitives (mutexes, semaphores, spinlocks, condition variables), deadlock conditions (Coffman conditions), virtual memory address translation, page faults, and page replacement policies.',
    category: 'Academics & Core CS',
    importance: 'High',
    weight: 3,
    estimatedTime: '35 hours',
    associatedSkills: ['Operating Systems', 'Concurrency', 'Systems Programming', 'Core CS'],
    xpReward: 90,
    categoryIcon: 'hardware-chip',
    subtasks: [
      { id: 'os-concurrency', title: 'Implement Producer-Consumer and Reader-Writer solutions using mutexes and condition variables' },
      { id: 'os-deadlock', title: 'Analyze Banker\'s Algorithm and resource allocation graphs for deadlock detection' },
      { id: 'os-virtual-memory', title: 'Trace two-level and multi-level page table address translation with TLB cache hits' },
      { id: 'os-ipc', title: 'Build inter-process communication using Unix domain sockets, pipes, and shared memory' },
    ],
  },
  {
    id: 'roadmap-cs-computer-networks',
    title: 'Computer Networks: TCP/IP Stack, Sockets & Transport Protocols',
    shortDescription: 'Trace the five-layer network model, TCP 3-way handshake, flow/congestion control, DNS, and TLS handshake.',
    detailedExplanation: 'The internet runs on layered protocols. Analyze physical transmission, Ethernet framing, IP packet routing (CIDR, BGP, OSPF), TCP reliability mechanisms (sequence numbers, ACKs, sliding window, Tahoe/Reno congestion control), UDP datagrams, DNS resolution hierarchy, and TLS 1.3 cryptographic handshakes.',
    category: 'Academics & Core CS',
    importance: 'High',
    weight: 3,
    estimatedTime: '30 hours',
    associatedSkills: ['Computer Networks', 'Protocols', 'Network Architecture', 'Core CS'],
    xpReward: 85,
    categoryIcon: 'globe',
    subtasks: [
      { id: 'net-tcp-handshake', title: 'Inspect TCP 3-way handshake and 4-way termination with Wireshark packet capture' },
      { id: 'net-congestion', title: 'Model TCP Slow Start, Congestion Avoidance, Fast Retransmit, and Fast Recovery' },
      { id: 'net-dns-http', title: 'Trace recursive DNS resolution and HTTP/1.1 vs HTTP/2 multiplexing vs HTTP/3 QUIC' },
      { id: 'net-socket-server', title: 'Write a non-blocking TCP socket server with event-driven I/O multiplexing' },
    ],
  },
  {
    id: 'roadmap-cs-dbms-sql-internals',
    title: 'Database Systems: Relational Engines, Indexing & ACID Transactions',
    shortDescription: 'Analyze B+Tree storage layouts, query execution plans, WAL logging, 2PL, and MVCC transaction isolation.',
    detailedExplanation: 'Databases guarantee data durability and consistent state under concurrent execution. Study page storage formats, buffer pool management (LRU/2Q), clustered vs non-clustered B+Tree indexes, query optimization with EXPLAIN ANALYZE, Write-Ahead Logging (ARIES recovery), Two-Phase Locking (2PL), and Multi-Version Concurrency Control (MVCC) isolation levels.',
    category: 'Academics & Core CS',
    importance: 'Critical',
    weight: 4,
    estimatedTime: '35 hours',
    associatedSkills: ['DBMS', 'SQL', 'Transaction Integrity', 'Database Engines'],
    xpReward: 110,
    categoryIcon: 'server',
    subtasks: [
      { id: 'db-indexing', title: 'Design composite B+Tree indexes and analyze query execution plans with EXPLAIN' },
      { id: 'db-acid-mvcc', title: 'Demonstrate Dirty Read, Non-Repeatable Read, and Phantom Read under Read Committed vs Serializable' },
      { id: 'db-wal-recovery', title: 'Explain Write-Ahead Logging (WAL) and ARIES checkpointing and rollbacks' },
      { id: 'db-normalization', title: 'Normalize relational schemas from 1NF through Boyce-Codd Normal Form (BCNF)' },
    ],
  },
  {
    id: 'roadmap-cs-theory-of-computation',
    title: 'Theory of Computation: Automata, Formal Grammars & Complexity',
    shortDescription: 'Explore DFA, NFA, Regular Expressions, Pushdown Automata, Turing Machines, Decidability, and P vs NP.',
    detailedExplanation: 'Understand the mathematical limits of computation. Study Deterministic and Non-deterministic Finite Automata (DFA/NFA), regular grammar equivalence (Myhill-Nerode, Pumping Lemma for Regular Languages), Context-Free Grammars and Pushdown Automata, Turing Machine computability, the Halting Problem undecidability proof, and complexity classes P, NP, NP-Complete (Cook-Levin Theorem), and NP-Hard.',
    category: 'Academics & Core CS',
    importance: 'Medium',
    weight: 2,
    estimatedTime: '25 hours',
    associatedSkills: ['Theory of Computation', 'Automata', 'Complexity Theory', 'Core CS'],
    xpReward: 70,
    categoryIcon: 'cube',
    subtasks: [
      { id: 'toc-dfa-nfa', title: 'Convert NFA to DFA via subset construction and minimize states using Hopcroft\'s algorithm' },
      { id: 'toc-pumping-lemma', title: 'Apply the Pumping Lemma to prove non-regularity of candidate formal languages' },
      { id: 'toc-turing-halting', title: 'Formalize Turing Machine transitions and explain the diagonal proof of the Halting Problem' },
      { id: 'toc-p-vs-np', title: 'Formulate polynomial-time reductions for 3-SAT, Vertex Cover, and Independent Set' },
    ],
  },

  // =========================================================================
  // 2. Software Engineering & Architecture (7 Continuous Items)
  // =========================================================================
  {
    id: 'roadmap-swe-clean-code-patterns',
    title: 'Design Patterns & Object-Oriented Domain Architecture',
    shortDescription: 'Master SOLID principles, GoF design patterns (Factory, Strategy, Observer, Decorator), and Domain-Driven Design.',
    detailedExplanation: 'Maintainable software requires disciplined structural design. Implement SOLID principles (Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion), creational patterns (Factory, Builder), structural patterns (Adapter, Composite, Decorator, Facade), and behavioral patterns (Observer, Strategy, Command, State). Apply DDD aggregate roots and value objects.',
    category: 'Software Engineering & Architecture',
    importance: 'High',
    weight: 3,
    estimatedTime: '25 hours',
    associatedSkills: ['Design Patterns', 'Architecture', 'Clean Code', 'TypeScript'],
    xpReward: 80,
    categoryIcon: 'layers',
    subtasks: [
      { id: 'swe-solid', title: 'Refactor monolithic modules to strictly enforce SOLID principles' },
      { id: 'swe-gof-patterns', title: 'Implement Strategy, Observer, and Decorator patterns with clean TypeScript interfaces' },
      { id: 'swe-dep-injection', title: 'Establish Dependency Inversion using constructor-based dependency injection containers' },
      { id: 'swe-ddd-entities', title: 'Model clean domain boundaries with Entities, Value Objects, and Domain Events' },
    ],
  },
  {
    id: 'roadmap-swe-distributed-systems-basics',
    title: 'Distributed Systems: CAP Theorem, Partitioning & Consensus',
    shortDescription: 'Analyze CAP theorem tradeoffs, PACELC, consistent hashing, Raft consensus, and distributed transactions.',
    detailedExplanation: 'Building resilient large-scale systems requires navigating unreliability across networks. Study network partitions, clocks and drift (Lamport timestamps, Vector clocks), CAP theorem constraints, PACELC theorem, consistent hashing rings for distributed caches, replication strategies (leader-follower, multi-leader, leaderless Quorum N/W/R), and Raft leader election / log replication.',
    category: 'Software Engineering & Architecture',
    importance: 'Critical',
    weight: 4,
    estimatedTime: '40 hours',
    associatedSkills: ['Distributed Systems', 'System Design', 'Consensus', 'Architecture'],
    xpReward: 130,
    categoryIcon: 'git-network',
    subtasks: [
      { id: 'dist-consistent-hashing', title: 'Implement consistent hashing ring with virtual nodes for uniform shard distribution' },
      { id: 'dist-raft-consensus', title: 'Trace Raft consensus state machine: Leader Election, Log Replication, and Safety' },
      { id: 'dist-quorum-replication', title: 'Calculate read and write quorum configurations (W + R > N) for strong consistency' },
      { id: 'dist-two-phase-commit', title: 'Analyze Two-Phase Commit (2PC) vs Saga pattern for distributed business workflows' },
    ],
  },
  {
    id: 'roadmap-swe-api-design-rest-grpc',
    title: 'High-Performance API Engineering: REST, gRPC & WebSockets',
    shortDescription: 'Design idempotent REST APIs, protobuf-based high-throughput gRPC services, and real-time bi-directional WebSockets.',
    detailedExplanation: 'APIs are the contracts connecting distributed systems. Design RESTful schemas following Richardson Maturity Model with idempotency keys, pagination, and rate limiting. Build microservices communicating over HTTP/2 binary Protocol Buffers with gRPC unary and streaming RPCs. Architect low-latency WebSocket connections with heartbeat keep-alives and reconnection backoff.',
    category: 'Software Engineering & Architecture',
    importance: 'High',
    weight: 3,
    estimatedTime: '25 hours',
    associatedSkills: ['API Design', 'gRPC', 'WebSockets', 'Network Protocols'],
    xpReward: 85,
    categoryIcon: 'swap-horizontal',
    subtasks: [
      { id: 'api-rest-idempotency', title: 'Build REST endpoints with idempotent mutations using UUID idempotency headers' },
      { id: 'api-grpc-protobuf', title: 'Define Protocol Buffer schemas (.proto) and generate typed gRPC client/server stubs' },
      { id: 'api-websocket-stream', title: 'Implement bi-directional WebSocket channel with heartbeat ping/pong and exponential backoff' },
      { id: 'api-rate-limiting', title: 'Implement token bucket and sliding window counter rate limiters' },
    ],
  },
  {
    id: 'roadmap-swe-caching-queues',
    title: 'Asynchronous Architecture: Redis Caching & Message Brokers',
    shortDescription: 'Implement Cache-Aside, Write-Through, Redis data structures, and message queues with Kafka/RabbitMQ.',
    detailedExplanation: 'Decouple read latency and write throughput via caching and message queues. Master Redis caching topologies, eviction policies (LRU, LFU), cache stampede mitigation (mutex locks, probabilistic early expiration), and cache invalidation strategies. Architect message queues with RabbitMQ/Kafka, ensuring at-least-once delivery, dead-letter exchanges, and consumer group partitioning.',
    category: 'Software Engineering & Architecture',
    importance: 'Critical',
    weight: 4,
    estimatedTime: '30 hours',
    associatedSkills: ['Redis', 'Kafka', 'Caching', 'Asynchronous Systems'],
    xpReward: 110,
    categoryIcon: 'flash',
    subtasks: [
      { id: 'cache-patterns', title: 'Implement Cache-Aside and Write-Behind patterns with Redis TTLs' },
      { id: 'cache-stampede', title: 'Mitigate cache stampede using distributed locks and deterministic jitter' },
      { id: 'queue-event-driven', title: 'Construct publisher-subscriber event pipeline with durable Kafka/RabbitMQ queues' },
      { id: 'queue-dead-letter', title: 'Configure dead-letter queues (DLQ) and exponential retry policies for failed consumer tasks' },
    ],
  },
  {
    id: 'roadmap-swe-microservices-containers',
    title: 'Containerization & Microservices: Docker & Kubernetes Architecture',
    shortDescription: 'Build multi-stage Docker images, container networks, Kubernetes Pods, Deployments, Services, and Ingress.',
    detailedExplanation: 'Package and orchestrate services reliably across heterogeneous environments. Write minimal multi-stage Dockerfiles utilizing distroless/alpine images and non-root users. Understand Linux namespaces and cgroups. Deploy applications to Kubernetes clusters configuring Pods, ReplicaSets, Deployments (RollingUpdate), ClusterIP/NodePort Services, ConfigMaps, Secrets, and Ingress controllers.',
    category: 'Software Engineering & Architecture',
    importance: 'High',
    weight: 3,
    estimatedTime: '30 hours',
    associatedSkills: ['Docker', 'Kubernetes', 'DevOps', 'Microservices'],
    xpReward: 95,
    categoryIcon: 'cube',
    subtasks: [
      { id: 'docker-multi-stage', title: 'Author secure, minimal multi-stage Dockerfile with non-root runtime user' },
      { id: 'docker-compose-mesh', title: 'Orchestrate multi-container backend, database, and cache environment via Docker Compose' },
      { id: 'k8s-deployments', title: 'Define declarative Kubernetes Deployment and Service YAML specs with health probes' },
      { id: 'k8s-config-secrets', title: 'Mount external ConfigMaps and encrypted Secrets into Kubernetes container workloads' },
    ],
  },
  {
    id: 'roadmap-swe-database-sharding-scaling',
    title: 'Database Scaling: Read Replicas, Horizontal Sharding & Pooling',
    shortDescription: 'Scale databases beyond single-node bottlenecks through connection pooling, read replicas, and sharding.',
    detailedExplanation: 'When database traffic exceeds vertical limits, architectural scaling patterns are required. Configure database connection pools (HikariCP/pgBouncer) to prevent connection starvation. Route read queries to read replicas while directing writes to the primary node. Implement horizontal table sharding via hash-based, range-based, and directory-based sharding keys.',
    category: 'Software Engineering & Architecture',
    importance: 'High',
    weight: 3,
    estimatedTime: '30 hours',
    associatedSkills: ['Databases', 'Sharding', 'Scalability', 'System Design'],
    xpReward: 100,
    categoryIcon: 'server',
    subtasks: [
      { id: 'db-connection-pooling', title: 'Tune database connection pool sizing and timeout thresholds to prevent thread starvation' },
      { id: 'db-read-replicas', title: 'Configure read-write query routing splitting analytical reads from transactional writes' },
      { id: 'db-sharding-keys', title: 'Design hash-based sharding key strategy and resolve cross-shard query challenges' },
      { id: 'db-online-migrations', title: 'Execute zero-downtime database schema migrations using expand-contract pattern' },
    ],
  },
  {
    id: 'roadmap-swe-testing-ci-cd',
    title: 'Automated Testing Pyramid, Static Analysis & CI/CD Pipelines',
    shortDescription: 'Build comprehensive test suites (Unit, Integration, E2E), linters, and automated GitHub Actions workflows.',
    detailedExplanation: 'High-velocity engineering demands rigorous automation. Establish the testing pyramid: fast unit tests for business logic, integration tests with testcontainers or in-memory databases, and contract tests. Configure strict TypeScript linters, code formatters, security vulnerability scans, and GitHub Actions pipelines enforcing automated testing and automated semantic releases.',
    category: 'Software Engineering & Architecture',
    importance: 'Medium',
    weight: 2,
    estimatedTime: '20 hours',
    associatedSkills: ['Testing', 'CI/CD', 'Code Quality', 'DevOps'],
    xpReward: 75,
    categoryIcon: 'shield-checkmark',
    subtasks: [
      { id: 'test-unit-integration', title: 'Write unit and integration tests achieving >85% branch coverage on core logic' },
      { id: 'test-mocking-boundaries', title: 'Isolate external third-party dependencies using typed test doubles and mocks' },
      { id: 'ci-github-actions', title: 'Create GitHub Actions CI workflow executing linting, typechecks, and tests in parallel' },
      { id: 'cd-automated-release', title: 'Configure automated release pipeline with semantic versioning and artifact deployment' },
    ],
  },

  // =========================================================================
  // 3. AI & Emerging Tech (7 Continuous Items)
  // =========================================================================
  {
    id: 'roadmap-ai-python-numpy-foundations',
    title: 'Scientific Computing: NumPy, Linear Algebra & PyTorch Tensors',
    shortDescription: 'Master matrix operations, broadcasting, vectorization, PyTorch autograd, and GPU tensor acceleration.',
    detailedExplanation: 'AI computations are matrix transformations at scale. Understand multi-dimensional tensor representations, memory layout (strides, contiguous arrays), vectorized operations eliminating Python loops, and broadcasting rules. Learn PyTorch tensor creation, GPU CUDA allocation, and the computational graph autograd engine computing backward gradients.',
    category: 'AI & Emerging Tech',
    importance: 'Foundational',
    weight: 1,
    estimatedTime: '25 hours',
    associatedSkills: ['Python', 'NumPy', 'PyTorch', 'Linear Algebra'],
    xpReward: 50,
    categoryIcon: 'hardware-chip',
    subtasks: [
      { id: 'ai-numpy-vectorization', title: 'Vectorize iterative mathematical calculations using NumPy array broadcasting' },
      { id: 'ai-pytorch-tensors', title: 'Manipulate PyTorch tensors, matrix multiplication, and GPU device transfers' },
      { id: 'ai-autograd-engine', title: 'Build a toy automatic differentiation engine computing partial derivatives' },
      { id: 'ai-linear-regression', title: 'Train linear and logistic regression models from scratch using gradient descent' },
    ],
  },
  {
    id: 'roadmap-ai-transformer-architecture',
    title: 'Transformer Architecture: Self-Attention & Deep LLM Foundations',
    shortDescription: 'Implement Scaled Dot-Product Attention, Multi-Head Attention, positional encodings, and decoder blocks.',
    detailedExplanation: 'The Transformer is the foundational engine of modern artificial intelligence. Study "Attention Is All You Need" from first principles: Scaled Dot-Product Attention, Queries, Keys, Values (Q, K, V), Multi-Head Attention mechanisms, sinusoidal and Rotary Position Embeddings (RoPE), Layer Normalization, Residual Connections, and Feed-Forward Networks.',
    category: 'AI & Emerging Tech',
    importance: 'Critical',
    weight: 4,
    estimatedTime: '35 hours',
    associatedSkills: ['Deep Learning', 'Transformers', 'Attention Mechanisms', 'AI Architecture'],
    xpReward: 135,
    categoryIcon: 'sparkles',
    subtasks: [
      { id: 'trans-scaled-dot-product', title: 'Code Scaled Dot-Product Attention with causal triangular masking in PyTorch' },
      { id: 'trans-multi-head', title: 'Implement Multi-Head Attention module with projection layers and tensor reshaping' },
      { id: 'trans-position-encoding', title: 'Implement Rotary Positional Embeddings (RoPE) and sinusoidal encodings' },
      { id: 'trans-decoder-block', title: 'Assemble complete Transformer Decoder block and generate autoregressive text tokens' },
    ],
  },
  {
    id: 'roadmap-ai-llm-prompt-evals',
    title: 'LLM Prompt Engineering, Structured Outputs & Evaluation Benchmarks',
    shortDescription: 'Master Chain-of-Thought, Few-Shot prompting, JSON schema enforcement, and automated LLM-as-a-Judge evals.',
    detailedExplanation: 'Harness LLMs deterministically for production software. Master advanced prompting paradigms: Chain-of-Thought (CoT), Few-Shot in-context learning, System prompt guardrails, and role prompting. Enforce strict JSON Schema output validation with Pydantic/Zod. Build evaluation suites measuring precision, recall, hallucination rate, and semantic similarity using LLM-as-a-Judge.',
    category: 'AI & Emerging Tech',
    importance: 'High',
    weight: 3,
    estimatedTime: '20 hours',
    associatedSkills: ['Prompt Engineering', 'Structured Output', 'LLM Evals', 'AI Systems'],
    xpReward: 80,
    categoryIcon: 'code-working',
    subtasks: [
      { id: 'llm-structured-json', title: 'Enforce strict typed JSON outputs using schema definitions and constrained decoding' },
      { id: 'llm-cot-reasoning', title: 'Design multi-turn Chain-of-Thought prompts with edge case handling' },
      { id: 'llm-eval-benchmark', title: 'Construct an automated evaluation harness with ground truth test cases' },
      { id: 'llm-guardrails-defense', title: 'Implement prompt injection defenses and content safety guardrails' },
    ],
  },
  {
    id: 'roadmap-ai-rag-vector-databases',
    title: 'Production RAG: Chunking, Vector Embeddings & Hybrid Search',
    shortDescription: 'Architect end-to-end Retrieval-Augmented Generation with semantic chunking, Pinecone/Qdrant, and rerankers.',
    detailedExplanation: 'Ground language models in external factual knowledge. Explore embedding models (text-embedding-3, BGE), document parsing, semantic vs sliding-window chunking, vector indexing (HNSW, IVFFlat), similarity metrics (cosine, dot product), hybrid search blending BM25 lexical search with dense vector embeddings, and cross-encoder rerankers (Cohere Rerank).',
    category: 'AI & Emerging Tech',
    importance: 'Critical',
    weight: 4,
    estimatedTime: '35 hours',
    associatedSkills: ['RAG', 'Vector Search', 'Embeddings', 'Information Retrieval'],
    xpReward: 125,
    categoryIcon: 'search',
    subtasks: [
      { id: 'rag-chunking-strategy', title: 'Build intelligent document ingestion pipeline with semantic and recursive chunking' },
      { id: 'rag-vector-indexing', title: 'Index document embeddings into vector store using HNSW approximate nearest neighbor search' },
      { id: 'rag-hybrid-search', title: 'Implement Reciprocal Rank Fusion (RRF) combining BM25 keyword and dense vector results' },
      { id: 'rag-reranking-synthesis', title: 'Integrate cross-encoder reranker and synthesize grounded answers with citations' },
    ],
  },
  {
    id: 'roadmap-ai-agents-mcp-tools',
    title: 'Autonomous AI Agents: ReAct, Tool Calling & Model Context Protocol',
    shortDescription: 'Develop multi-step reasoning agents with Function Calling, ReAct loop, tool integration, and MCP servers.',
    detailedExplanation: 'Empower AI models to act upon environments. Understand ReAct (Reasoning + Acting) loops, Plan-and-Solve patterns, and tool-calling execution lifecycles. Build Model Context Protocol (MCP) clients and servers to safely expose files, databases, APIs, and tools to reasoning agents with validation and error recovery.',
    category: 'AI & Emerging Tech',
    importance: 'Critical',
    weight: 4,
    estimatedTime: '40 hours',
    associatedSkills: ['AI Agents', 'Tool Calling', 'MCP Protocol', 'Autonomous Systems'],
    xpReward: 140,
    categoryIcon: 'git-network',
    subtasks: [
      { id: 'agent-react-loop', title: 'Code custom ReAct autonomous agent loop with Thought-Action-Observation lifecycle' },
      { id: 'agent-function-calling', title: 'Implement typed function calling with parameter validation and graceful error recovery' },
      { id: 'agent-mcp-server', title: 'Build and deploy a custom Model Context Protocol (MCP) server providing external tool capabilities' },
      { id: 'agent-memory-state', title: 'Implement persistent agent memory with short-term buffer and long-term vector recall' },
    ],
  },
  {
    id: 'roadmap-ai-fine-tuning-lora',
    title: 'Fine-Tuning Foundations: LoRA, QLoRA & Parameter-Efficient Tuning',
    shortDescription: 'Curate domain instruction datasets and fine-tune open-weights LLMs using LoRA/QLoRA on consumer GPUs.',
    detailedExplanation: 'Adapt open-source models (Llama, Mistral) to domain-specific syntax and tasks. Understand full parameter fine-tuning vs Parameter-Efficient Fine-Tuning (PEFT). Master Low-Rank Adaptation (LoRA) decomposition matrices, 4-bit Quantized LoRA (QLoRA), memory-saving techniques (Paged Optimizers, Gradient Checkpointing), dataset formatting, and loss curve evaluation.',
    category: 'AI & Emerging Tech',
    importance: 'High',
    weight: 3,
    estimatedTime: '30 hours',
    associatedSkills: ['Fine-Tuning', 'PEFT', 'LoRA', 'Model Optimization'],
    xpReward: 105,
    categoryIcon: 'construct',
    subtasks: [
      { id: 'ft-dataset-curation', title: 'Curate and format high-quality instruction-tuning JSONL dataset with validation splits' },
      { id: 'ft-qlora-training', title: 'Configure and train QLoRA adapters using HuggingFace TRL (SFTTrainer) and BitsAndBytes' },
      { id: 'ft-adapter-merging', title: 'Merge LoRA weights back into base model and quantize with GGUF / AWQ for inference' },
      { id: 'ft-benchmark-eval', title: 'Evaluate fine-tuned model against base model on domain benchmark metrics' },
    ],
  },
  {
    id: 'roadmap-ai-multimodal-vision-audio',
    title: 'Multimodal AI: Vision-Language Models & Audio Synthesis',
    shortDescription: 'Process visual and audio inputs with CLIP embeddings, Vision-Language Models, and Speech-to-Text pipelines.',
    detailedExplanation: 'AI applications increasingly bridge text, image, and voice. Explore contrastive multimodal pretraining (CLIP), Vision-Language Models (VLM) image patch tokenization, zero-shot visual classification, Whisper automatic speech recognition (ASR), and low-latency text-to-speech synthesis (TTS).',
    category: 'AI & Emerging Tech',
    importance: 'Medium',
    weight: 2,
    estimatedTime: '20 hours',
    associatedSkills: ['Multimodal AI', 'Computer Vision', 'Audio Processing', 'VLMs'],
    xpReward: 75,
    categoryIcon: 'mic',
    subtasks: [
      { id: 'multi-clip-search', title: 'Build text-to-image semantic search system using CLIP image and text embeddings' },
      { id: 'multi-vlm-inference', title: 'Extract structured information and bounding boxes from images using Vision-Language Models' },
      { id: 'multi-whisper-transcribe', title: 'Implement offline speech-to-text transcription pipeline using OpenAI Whisper' },
      { id: 'multi-streaming-voice', title: 'Integrate real-time bi-directional streaming audio with VAD (Voice Activity Detection)' },
    ],
  },

  // =========================================================================
  // 4. Physical Fitness & Athletics (7 Continuous Items)
  // =========================================================================
  {
    id: 'roadmap-fit-compound-strength',
    title: 'Compound Strength Foundations: The Big 4 Barbell Movements',
    shortDescription: 'Master mechanical execution and progressive overload on Barbell Back Squat, Deadlift, Bench Press, and Overhead Press.',
    detailedExplanation: 'Compound multi-joint barbell movements generate supreme neuromuscular adaptations, bone mineral density, and functional force transfer. Learn setup biomechanics: foot rooting, Valsalva breathing maneuver, intra-abdominal bracing, bar path efficiency, hip hinge mechanics, and scapular retraction. Establish safe linear progression.',
    category: 'Physical Fitness & Athletics',
    importance: 'Critical',
    weight: 4,
    estimatedTime: '60 hours',
    associatedSkills: ['Strength', 'Powerlifting', 'Biomechanics', 'Neuromuscular Drive'],
    xpReward: 130,
    categoryIcon: 'barbell',
    subtasks: [
      { id: 'fit-squat-form', title: 'Achieve parallel or below-parallel Barbell Back Squat with stable ankle and hip mechanics' },
      { id: 'fit-deadlift-hinge', title: 'Execute conventional or Romanian deadlift maintaining neutral spine and lat engagement' },
      { id: 'fit-bench-press', title: 'Perform Barbell Bench Press with leg drive, retracted scapulae, and controlled bar descent' },
      { id: 'fit-overhead-press', title: 'Strict Overhead Press locking out overhead with engaged core and glutes' },
    ],
  },
  {
    id: 'roadmap-fit-aerobic-zone2-running',
    title: 'Cardiovascular Base: Zone 2 Aerobic Conditioning & 5K Run',
    shortDescription: 'Build aerobic capacity through conversational Zone 2 running and complete a continuous 5-kilometer run.',
    detailedExplanation: 'Zone 2 cardiovascular training expands mitochondrial volume and cardiac stroke volume while sparing the central nervous system. Maintain target heart rate (65-75% max HR) where nasal breathing or conversational speech is sustainable. Progressively accumulate running volume from 15 minutes to continuous 5K and 10K runs.',
    category: 'Physical Fitness & Athletics',
    importance: 'High',
    weight: 3,
    estimatedTime: '40 hours',
    associatedSkills: ['Running', 'Endurance', 'Cardiovascular Health', 'Mitochondrial Density'],
    xpReward: 100,
    categoryIcon: 'walk',
    subtasks: [
      { id: 'fit-zone2-pacing', title: 'Determine conversational Zone 2 heart rate baseline and maintain 30-minute steady state' },
      { id: 'fit-cadence-gait', title: 'Optimize running cadence to 170-180 SPM with midfoot ground strike' },
      { id: 'fit-continuous-5k', title: 'Complete a verified continuous 5-kilometer run with consistent splits' },
      { id: 'fit-aerobic-tempo', title: 'Integrate weekly progressive aerobic tempo runs to elevate lactate threshold' },
    ],
  },
  {
    id: 'roadmap-fit-grip-neuromuscular',
    title: 'Neuromuscular Grip Strength & Forearm Development (Target 65kg+)',
    shortDescription: 'Develop crushing grip, pinch strength, and support grip using dynamometer verification and heavy holds.',
    detailedExplanation: 'Grip strength is one of the strongest clinical biomarkers of systemic neuromuscular integrity and longevity. Train the three grip vectors: crushing grip (heavy hand grippers), supporting grip (timed dead hangs and heavy farmer walks), and pinch grip (weight plate pinches). Target a calibrated dynamometer reading of 65kg+.',
    category: 'Physical Fitness & Athletics',
    importance: 'High',
    weight: 3,
    estimatedTime: '30 hours',
    associatedSkills: ['Grip Strength', 'Neuromuscular', 'Athletics', 'Forearms'],
    xpReward: 90,
    categoryIcon: 'fitness',
    subtasks: [
      { id: 'fit-dead-hang', title: 'Hold a continuous bodyweight two-arm dead hang for 90 seconds' },
      { id: 'fit-farmers-walk', title: 'Execute heavy dumbbell/kettlebell Farmer Walks carrying 50%+ bodyweight per hand for 60 seconds' },
      { id: 'fit-pinch-grip', title: 'Perform 20kg smooth plate pinch holds for 30 seconds per hand' },
      { id: 'fit-dynamometer-test', title: 'Log a protocol-verified grip dynamometer test measuring >60kg force' },
    ],
  },
  {
    id: 'roadmap-fit-calisthenics-core',
    title: 'Relative Bodyweight Strength: Strict Pull-Ups, Dips & Core Hollow Hold',
    shortDescription: 'Build mastery over bodyweight mechanics with strict pull-ups, parallel bar dips, and gymnastic core stability.',
    detailedExplanation: 'Relative strength measures force generation per kilogram of bodyweight. Master dead-stop strict pull-ups without kipping, full-depth parallel bar dips with forward torso lean, hanging leg raises to 90 degrees, and gymnastic hollow body holds ensuring posterior pelvic tilt and total core tension.',
    category: 'Physical Fitness & Athletics',
    importance: 'Medium',
    weight: 2,
    estimatedTime: '30 hours',
    associatedSkills: ['Calisthenics', 'Bodyweight Strength', 'Core Stability', 'Discipline'],
    xpReward: 80,
    categoryIcon: 'body',
    subtasks: [
      { id: 'fit-strict-pullups', title: 'Achieve 10 consecutive dead-hang strict chest-to-bar pull-ups' },
      { id: 'fit-parallel-dips', title: 'Perform 15 full-depth parallel bar dips with controlled tempo' },
      { id: 'fit-hanging-leg-raises', title: 'Execute 12 strict hanging leg raises with toes reaching the bar without swinging' },
      { id: 'fit-hollow-hold', title: 'Maintain unbroken 60-second gymnastic hollow body hold with lower back pressed flat' },
    ],
  },
  {
    id: 'roadmap-fit-mobility-joint-health',
    title: 'Joint Mobility, Hip Opening & Thoracic Spine Flexibility',
    shortDescription: 'Restore full range of motion in ankles, hips, and thoracic spine to eliminate lifter stiffness and desk-bound posture.',
    detailedExplanation: 'Heavy lifting and prolonged desk work create muscular tightness and impingement. Implement targeted daily mobility drills: 90/90 hip rotations for internal and external hip rotation, deep bodyweight goblet squat sits, thoracic spine foam roller extensions, and ankle dorsiflexion stretches.',
    category: 'Physical Fitness & Athletics',
    importance: 'Foundational',
    weight: 1,
    estimatedTime: '20 hours',
    associatedSkills: ['Mobility', 'Flexibility', 'Joint Health', 'Injury Prevention'],
    xpReward: 50,
    categoryIcon: 'refresh',
    subtasks: [
      { id: 'fit-deep-squat-sit', title: 'Accumulate 5 minutes of deep resting Asian squat hold with flat heels' },
      { id: 'fit-90-90-hip', title: 'Perform 90/90 hip mobility sequence maintaining upright torso posture' },
      { id: 'fit-thoracic-extension', title: 'Improve thoracic extension through foam roller mobilization and thread-the-needle drills' },
      { id: 'fit-ankle-dorsiflexion', title: 'Achieve 12cm+ knee-to-wall ankle dorsiflexion measurement' },
    ],
  },
  {
    id: 'roadmap-fit-hypertrophy-periodization',
    title: 'Hypertrophy Periodization, Progressive Overload & RPE Tracking',
    shortDescription: 'Structure mesocycles with progressive volume, Rate of Perceived Exertion (RPE), and Reps in Reserve (RIR).',
    detailedExplanation: 'Muscular hypertrophy requires progressive mechanical tension across trained muscle groups. Plan training in 4-6 week mesocycles tracking sets within 1-3 Reps in Reserve (RIR). Apply double progression: increasing reps within target range, then increasing load. Calibrate volume landmarks (MEV, MAV, MRV).',
    category: 'Physical Fitness & Athletics',
    importance: 'High',
    weight: 3,
    estimatedTime: '45 hours',
    associatedSkills: ['Hypertrophy', 'Periodization', 'Training Volume', 'Athletics'],
    xpReward: 105,
    categoryIcon: 'trending-up',
    subtasks: [
      { id: 'fit-rpe-calibration', title: 'Accurately gauge 1-2 Reps in Reserve (RIR) across all primary working sets' },
      { id: 'fit-double-progression', title: 'Implement double progression protocol over a full 6-week training block' },
      { id: 'fit-volume-tracking', title: 'Calculate weekly direct set volume per muscle group maintaining 12-20 sets within MAV' },
      { id: 'fit-workout-logging', title: 'Maintain 100% workout execution and weight/rep logging in workout diary' },
    ],
  },
  {
    id: 'roadmap-fit-recovery-sleep-optimization',
    title: 'Athletic Recovery Architecture: Deep Sleep & Deload Protocol',
    shortDescription: 'Optimize REM/deep sleep cycles, hydration electrolytes, scheduled deload weeks, and CNS recovery.',
    detailedExplanation: 'Growth occurs during recovery, not inside the gym. Structure nighttime recovery: pitch-black 18°C sleep environment, blue-light curfew 60 minutes before bed, magnesium glycinate supplementation, and scheduled deload weeks every 5-7 weeks cutting working set volume by 50% to clear systemic fatigue.',
    category: 'Physical Fitness & Athletics',
    importance: 'High',
    weight: 3,
    estimatedTime: '25 hours',
    associatedSkills: ['Recovery', 'Sleep Hygiene', 'Physiology', 'Wellness'],
    xpReward: 75,
    categoryIcon: 'moon',
    subtasks: [
      { id: 'fit-sleep-environment', title: 'Establish optimized dark, cool (18°C), and quiet sleep sanctuary' },
      { id: 'fit-7hr-streak', title: 'Achieve 14 consecutive nights of >7.5 hours tracked sleep' },
      { id: 'fit-hydration-electrolytes', title: 'Maintain daily 3.5L hydration with sodium, potassium, and magnesium balance' },
      { id: 'fit-scheduled-deload', title: 'Execute full scheduled 7-day deload week resetting fatigue indicators' },
    ],
  },

  // =========================================================================
  // 5. Looksmaxing & Personal Care (7 Continuous Items)
  // =========================================================================
  {
    id: 'roadmap-looks-skincare-regimen',
    title: 'Dermatological Skincare Architecture: AM/PM Protocol & Sun Defense',
    shortDescription: 'Establish rigorous double-cleansing, active ingredients (Retinoids, Vitamin C, Niacinamide), and daily SPF 50.',
    detailedExplanation: 'Skin quality determines perceived health, youth, and attractiveness. AM Routine: Gentle hydrating cleanser, Vitamin C antioxidant serum, lightweight ceramide moisturizer, broad-spectrum SPF 50 PA++++ sunscreen. PM Routine: Oil/micellar double cleanse to remove pollutants and sunscreen, hydrating toner, active treatment (Adapalene/Retinol or AHA/BHA), and barrier repair cream.',
    category: 'Looksmaxing & Personal Care',
    importance: 'Critical',
    weight: 4,
    estimatedTime: '30 hours',
    associatedSkills: ['Skincare', 'Dermatology', 'Grooming', 'Personal Care'],
    xpReward: 100,
    categoryIcon: 'sparkles',
    subtasks: [
      { id: 'skin-am-pm-routine', title: 'Execute unbroken 30-day morning and evening skincare ritual' },
      { id: 'skin-spf-defense', title: 'Apply broad-spectrum SPF 50 sunscreen daily regardless of weather' },
      { id: 'skin-retinoid-titration', title: 'Safely introduce topical retinoid (Adapalene/Retinol) with proper sandwich moisturization' },
      { id: 'skin-barrier-health', title: 'Monitor skin barrier integrity eliminating flaking, redness, and irritation' },
    ],
  },
  {
    id: 'roadmap-looks-body-composition',
    title: 'Body Composition Optimization: Leaning Down to 12-14% Body Fat',
    shortDescription: 'Dial in macronutrient tracking, high-protein intake (2g/kg), caloric deficit, and facial leanness.',
    detailedExplanation: 'Lowering body fat percentage sharpens facial angularity, reveals the jawline, and optimizes muscle definition. Calculate TDEE, establish a moderate 300-500 kcal daily deficit, prioritize 1.8-2.2g protein per kg of bodyweight to preserve lean mass, incorporate fiber-rich whole foods, and monitor weekly weigh-in trends.',
    category: 'Looksmaxing & Personal Care',
    importance: 'Critical',
    weight: 4,
    estimatedTime: '60 hours',
    associatedSkills: ['Nutrition', 'Body Composition', 'Caloric Deficit', 'Physique'],
    xpReward: 140,
    categoryIcon: 'flame',
    subtasks: [
      { id: 'comp-macro-tracking', title: 'Track 100% of daily caloric and macronutrient intake for 30 consecutive days' },
      { id: 'comp-protein-target', title: 'Hit minimum 2.0g protein per kilogram of bodyweight daily' },
      { id: 'comp-waist-measurement', title: 'Measure and record waist-to-height ratio aiming for sub-0.45 athletic range' },
      { id: 'comp-physique-check', title: 'Take standardized weekly physique check-in photos with consistent lighting' },
    ],
  },
  {
    id: 'roadmap-looks-posture-spine-alignment',
    title: 'Posture Correction: Cervical Spine & Scapular Retraction',
    shortDescription: 'Eliminate forward head tilt, rounded shoulders, and anterior pelvic tilt for an upright commanding stature.',
    detailedExplanation: 'Commanding physical presence begins with postural alignment. Forward head carriage and rounded shoulders diminish visual height and project low confidence. Perform daily chin tucks to strengthen deep neck flexors, face pulls with external rotation for lower traps and rear delts, and glute bridges to neutralize anterior pelvic tilt.',
    category: 'Looksmaxing & Personal Care',
    importance: 'High',
    weight: 3,
    estimatedTime: '20 hours',
    associatedSkills: ['Posture', 'Spine Alignment', 'Body Language', 'Presence'],
    xpReward: 85,
    categoryIcon: 'body',
    subtasks: [
      { id: 'post-chin-tucks', title: 'Perform 3 sets of 15 chin tucks daily to correct forward head posture' },
      { id: 'post-face-pulls', title: 'Incorporate high-rep cable face pulls with external rotation twice weekly' },
      { id: 'post-pelvic-alignment', title: 'Strengthen glutes and abs to correct anterior pelvic tilt while standing' },
      { id: 'post-ergonomic-desk', title: 'Calibrate workstation monitor to exact eye level and sit with neutral spine' },
    ],
  },
  {
    id: 'roadmap-looks-hair-scalp-care',
    title: 'Hair Architecture & Scalp Health Optimization',
    shortDescription: 'Optimize hair density, scalp microcirculation, shampoo frequency, and find a signature flattering haircut.',
    detailedExplanation: 'Hair frames facial symmetry. Maintain optimal scalp health: use sulfate-free shampoo 2-3 times per week, condition hair ends, perform scalp massage to stimulate blood flow, consider rosemary oil or ketoconazole shampoo for follicular health, and consult a master barber to cut hair according to your specific skull shape.',
    category: 'Looksmaxing & Personal Care',
    importance: 'Medium',
    weight: 2,
    estimatedTime: '15 hours',
    associatedSkills: ['Hair Care', 'Scalp Health', 'Grooming', 'Aesthetics'],
    xpReward: 65,
    categoryIcon: 'cut',
    subtasks: [
      { id: 'hair-wash-cadence', title: 'Establish healthy 2-3x weekly washing cadence with hydrating conditioner' },
      { id: 'hair-scalp-massage', title: 'Perform 5-minute scalp microcirculation massage before bedtime' },
      { id: 'hair-face-shape-style', title: 'Identify face shape (oval, square, rectangle) and select complementary hairstyle' },
      { id: 'hair-barber-maintenance', title: 'Schedule recurring 3-4 week barber appointments to maintain sharp edges and neckline' },
    ],
  },
  {
    id: 'roadmap-looks-dental-oral-health',
    title: 'Dental Architecture: Oral Hygiene, Enamel Protection & Teeth Whitening',
    shortDescription: 'Master sonic tooth brushing, nightly interdental flossing, tongue scraping, and safe enamel whitening.',
    detailedExplanation: 'A bright, straight, clean smile is an immediate signal of hygiene, vitality, and discipline. Brush twice daily for 2 minutes using an electric sonic toothbrush, floss between every tooth contact before bed, use a stainless steel tongue scraper to eliminate anaerobic bacteria causing halitosis, and utilize safe non-damaging peroxide whitening strips.',
    category: 'Looksmaxing & Personal Care',
    importance: 'High',
    weight: 3,
    estimatedTime: '15 hours',
    associatedSkills: ['Dental Hygiene', 'Oral Health', 'Aesthetics', 'Breath Freshness'],
    xpReward: 70,
    categoryIcon: 'happy',
    subtasks: [
      { id: 'dent-sonic-brushing', title: 'Brush twice daily for 2 full minutes using sonic electric toothbrush' },
      { id: 'dent-nightly-floss', title: 'Achieve 30-day streak of nightly interdental flossing before sleep' },
      { id: 'dent-tongue-scraping', title: 'Incorporate copper or stainless steel tongue scraping every morning' },
      { id: 'dent-whitening-protocol', title: 'Complete safe enamel whitening cycle and schedule 6-month dental cleaning' },
    ],
  },
  {
    id: 'roadmap-looks-wardrobe-capsule-style',
    title: 'Wardrobe Architecture: Minimalist Capsule Wardrobe & Tailored Fit',
    shortDescription: 'Curate a monochromatic minimalist capsule wardrobe where garments fit shoulder seams and waistlines flawlessly.',
    detailedExplanation: 'Elevated style is about fit and cohesion, not flashy logos. Build a high-quality capsule wardrobe: neutral tones (black, charcoal, navy, white, olive), heavyweight cotton t-shirts, tailored slim-tapered trousers, dark denim, minimalist leather sneakers, and structured jackets. Have key pieces tailored to fit your exact measurements.',
    category: 'Looksmaxing & Personal Care',
    importance: 'Medium',
    weight: 2,
    estimatedTime: '20 hours',
    associatedSkills: ['Style', 'Fashion', 'Capsule Wardrobe', 'Aesthetics'],
    xpReward: 70,
    categoryIcon: 'shirt',
    subtasks: [
      { id: 'style-wardrobe-purge', title: 'Donate or discard ill-fitting, faded, and low-quality clothing items' },
      { id: 'style-capsule-palette', title: 'Establish versatile neutral palette (black, navy, grey, white, earth tones)' },
      { id: 'style-tailoring-check', title: 'Have trousers and button-up shirts tailored for flawless drape and shoulder seam fit' },
      { id: 'style-footwear-rotation', title: 'Maintain clean, scuff-free minimalist leather sneakers and boots' },
    ],
  },
  {
    id: 'roadmap-looks-scent-hygiene-protocol',
    title: 'Olfactory Signature & Everyday Grooming Standards',
    shortDescription: 'Select versatile signature fragrance, trim facial hair with clean perimeter lines, and groom fingernails.',
    detailedExplanation: 'Hygiene and scent leave lasting subliminal impressions. Establish signature olfactory fragrance application (pulse points: inner wrists, neck, behind ears without rubbing). Keep fingernails trimmed and clean. Shape beard or facial stubble with a sharp safety razor along the natural cheek and neckline (two fingers above Adam\'s apple).',
    category: 'Looksmaxing & Personal Care',
    importance: 'Foundational',
    weight: 1,
    estimatedTime: '10 hours',
    associatedSkills: ['Grooming', 'Fragrance', 'Hygiene Standards', 'Self-Care'],
    xpReward: 40,
    categoryIcon: 'water',
    subtasks: [
      { id: 'groom-signature-scent', title: 'Select high-quality versatile signature Eau de Parfum fragrance' },
      { id: 'groom-facial-lines', title: 'Shape beard and neckline with crisp symmetrical lines twice weekly' },
      { id: 'groom-nail-care', title: 'Inspect and trim fingernails and toenails weekly with clean cuticles' },
      { id: 'groom-body-wash', title: 'Use exfoliating body wash and apply hydrating body lotion after showers' },
    ],
  },

  // =========================================================================
  // 6. Systems & Life Architecture (7 Continuous Items)
  // =========================================================================
  {
    id: 'roadmap-sys-second-brain-pkm',
    title: 'Second Brain & Knowledge Architecture: Zettelkasten & Atomic Notes',
    shortDescription: 'Construct a linked personal knowledge repository using markdown, atomic notes, and progressive summarization.',
    detailedExplanation: 'Externalize mental storage to unleash cognitive bandwidth. Adopt Tiago Forte\'s CODE framework (Capture, Organize, Distill, Express) and Zettelkasten bidirectional linking. Write atomic notes containing single ideas, link related concepts, practice progressive summarization, and tag notes systematically for fast associative retrieval.',
    category: 'Systems & Life Architecture',
    importance: 'Critical',
    weight: 4,
    estimatedTime: '30 hours',
    associatedSkills: ['PKM', 'Second Brain', 'Systems Thinking', 'Knowledge Management'],
    xpReward: 120,
    categoryIcon: 'library',
    subtasks: [
      { id: 'sys-vault-setup', title: 'Configure local markdown knowledge vault with folder hierarchy and tag structure' },
      { id: 'sys-atomic-notes', title: 'Write 25 atomic conceptual notes with bidirectional wikilinks' },
      { id: 'sys-progressive-summary', title: 'Apply 3-layer progressive summarization (bolding, highlighting, executive summary) on technical book notes' },
      { id: 'sys-search-retrieval', title: 'Demonstrate sub-10 second retrieval of any past technical learning note' },
    ],
  },
  {
    id: 'roadmap-sys-deep-work-chamber',
    title: 'Deep Work Architecture: 90-Minute Uninterrupted Focus Chambers',
    shortDescription: 'Ritualize Cal Newport Deep Work blocks with zero phone access, website blocking, and flow state triggers.',
    detailedExplanation: 'Deep work produces high-value creative and engineering breakthroughs. Design environmental cues for concentration: silent workspace, phone placed in separate room, website and notification blockers activated, noise-canceling headphones, and 90-minute Pomodoro/ultradian focus sprints with planned 15-minute cognitive rests.',
    category: 'Systems & Life Architecture',
    importance: 'Critical',
    weight: 4,
    estimatedTime: '35 hours',
    associatedSkills: ['Deep Work', 'Focus', 'Discipline', 'Cognitive Stamina'],
    xpReward: 130,
    categoryIcon: 'hourglass',
    subtasks: [
      { id: 'sys-focus-ritual', title: 'Establish pre-flight deep work checklist (water, clear desk, tools open, notifications killed)' },
      { id: 'sys-90m-sprint', title: 'Execute 10 verified 90-minute deep focus chambers with zero browser switching' },
      { id: 'sys-attention-audit', title: 'Log cognitive stamina and track distracting impulse triggers in daily focus log' },
      { id: 'sys-shutdown-ritual', title: 'Complete formal daily shutdown ritual closing open loops before evening hours' },
    ],
  },
  {
    id: 'roadmap-sys-weekly-review-retrospective',
    title: 'Weekly Synthesis & Retrospective: Eisenhower Matrix & Metric Audits',
    shortDescription: 'Conduct weekly Sunday reviews auditing habit streaks, completed tasks, failure logs, and next week\'s priorities.',
    detailedExplanation: 'Without regular calibration, even the best systems drift into entropy. Schedule 60 minutes every Sunday afternoon for systematic review: audit habit matrix adherence percentage, review Eisenhower Matrix quadrants (eliminating Q3/Q4 trivia), review failure analyses and lessons learned, and set top 3 non-negotiable milestones for the coming week.',
    category: 'Systems & Life Architecture',
    importance: 'High',
    weight: 3,
    estimatedTime: '25 hours',
    associatedSkills: ['Retrospectives', 'Self-Auditing', 'Eisenhower Matrix', 'Planning'],
    xpReward: 95,
    categoryIcon: 'calendar',
    subtasks: [
      { id: 'sys-weekly-audit', title: 'Execute 4 consecutive Sunday weekly reviews documenting achievements and setbacks' },
      { id: 'sys-eisenhower-sort', title: 'Categorize all backlog tasks into Urgent/Important Eisenhower quadrants' },
      { id: 'sys-metric-trends', title: 'Graph and analyze weekly trend lines for workout volume, study hours, and coding commits' },
      { id: 'sys-priority-trio', title: 'Select and lock in exactly 3 core mission objectives for the upcoming week' },
    ],
  },
  {
    id: 'roadmap-sys-financial-budgeting-runway',
    title: 'Personal Financial Architecture: Zero-Based Budgeting & Tech Runway',
    shortDescription: 'Map monthly cash flow, eliminate unnecessary subscriptions, and establish a 6-month emergency survival runway.',
    detailedExplanation: 'Financial sovereignty eliminates survival anxiety, granting the freedom to take calculated risks and build ambitious projects. Track every expense using zero-based budgeting (every dollar has a job), audit and cancel dormant software subscriptions, and build a liquid high-yield savings emergency runway covering 6 months of living expenses.',
    category: 'Systems & Life Architecture',
    importance: 'Medium',
    weight: 2,
    estimatedTime: '15 hours',
    associatedSkills: ['Financial Management', 'Budgeting', 'Runway', 'Discipline'],
    xpReward: 70,
    categoryIcon: 'cash',
    subtasks: [
      { id: 'sys-expense-tracking', title: 'Categorize 100% of past 90 days expenses into fixed, variable, and discretionary buckets' },
      { id: 'sys-sub-audit', title: 'Audit and cancel unused digital subscriptions and recurring charges' },
      { id: 'sys-emergency-runway', title: 'Calculate exact monthly baseline survival burn rate and track 6-month runway progress' },
      { id: 'sys-automated-savings', title: 'Automate transfer of monthly target savings on the day income arrives' },
    ],
  },
  {
    id: 'roadmap-sys-digital-minimalism',
    title: 'Digital Minimalism: Notification Stripping & Workspace Hygiene',
    shortDescription: 'Disable non-human phone notifications, curate a frictionless desktop, and reclaim 2+ hours daily.',
    detailedExplanation: 'Modern notification algorithms are engineered for attention capture. Strip all phone notifications except direct human communication (calls/direct messages). Set phone display to grayscale during work hours. Keep desktop computer desktop icon-free, organize file system hierarchically, and set strict daily app time limits on social media.',
    category: 'Systems & Life Architecture',
    importance: 'High',
    weight: 3,
    estimatedTime: '15 hours',
    associatedSkills: ['Digital Minimalism', 'Focus', 'Clean Environment', 'Productivity'],
    xpReward: 75,
    categoryIcon: 'phone-portrait',
    subtasks: [
      { id: 'sys-notification-purge', title: 'Disable lock-screen badges and notifications for all non-essential applications' },
      { id: 'sys-clean-desktop', title: 'Clear desktop down to zero loose files and establish clean directory structure' },
      { id: 'sys-app-limits', title: 'Configure hard 30-minute daily screen time limit on recreational browsing and social media' },
      { id: 'sys-morning-phone-fast', title: 'Keep phone in airplane mode for the first 60 minutes after waking for 14 days' },
    ],
  },
  {
    id: 'roadmap-sys-mental-resilience-stoicism',
    title: 'Stoic Cognitive Architecture: Dichotomy of Control & Adversity Protocols',
    shortDescription: 'Internalize the Dichotomy of Control, Amor Fati, Premeditatio Malorum, and cognitive reframing.',
    detailedExplanation: 'Emotional turbulence destroys productive momentum. Practice Stoic mental hygiene: separate external events from internal judgments (Dichotomy of Control), conduct Premeditatio Malorum (premeditation of adversity) before critical events to eliminate panic, reframe setbacks as deliberate tests of character (Amor Fati), and maintain emotional composure under pressure.',
    category: 'Systems & Life Architecture',
    importance: 'Medium',
    weight: 2,
    estimatedTime: '20 hours',
    associatedSkills: ['Stoicism', 'Resilience', 'Mental Models', 'Emotional Regulation'],
    xpReward: 80,
    categoryIcon: 'shield',
    subtasks: [
      { id: 'sys-control-dichotomy', title: 'Write daily reflective log separating situations into within-control vs outside-control' },
      { id: 'sys-premeditatio', title: 'Perform weekly worst-case scenario analysis and formulate proactive mitigation plans' },
      { id: 'sys-cognitive-reframe', title: 'Document 3 instances of reframing immediate frustrating setbacks into strategic growth opportunities' },
      { id: 'sys-unbroken-composure', title: 'Complete a high-stress sprint without emotional venting or reactive communication' },
    ],
  },
  {
    id: 'roadmap-sys-public-learning-personal-brand',
    title: 'Learn in Public: Engineering Blog, Build Logs & Technical Reputation',
    shortDescription: 'Publish technical deep-dives, open-source project build logs, and establish verifiable domain authority.',
    detailedExplanation: 'Working in total isolation forfeits compounding career luck. Learn in public: summarize complex bug fixes, document system architecture decisions, open-source reusable tools with clean README documentation, and publish detailed engineering articles explaining how you built and scaled your projects.',
    category: 'Systems & Life Architecture',
    importance: 'Medium',
    weight: 2,
    estimatedTime: '25 hours',
    associatedSkills: ['Writing', 'Communication', 'Technical Branding', 'Public Learning'],
    xpReward: 85,
    categoryIcon: 'globe',
    subtasks: [
      { id: 'sys-tech-blog-post', title: 'Write and publish a 1,200+ word technical deep-dive article on an engineering challenge solved' },
      { id: 'sys-github-readme', title: 'Craft production-grade README documentation for an active project with diagrams and architecture overview' },
      { id: 'sys-build-in-public', title: 'Post 5 structured build log updates detailing architectural tradeoffs and milestones' },
      { id: 'sys-code-share', title: 'Release a clean, modular open-source template or library to GitHub with test suites' },
    ],
  },
];

/**
 * Calculates weighted completion percentage across an arbitrary set of roadmap items.
 *
 * @param items Array of items with weight and completion status
 * @returns Weighted completion percentage from 0 to 100, rounded to one decimal place
 */
export function calculateWeightedProgress(
  items: Array<{ weight: number; isCompleted: boolean }>
): number {
  if (!items || items.length === 0) {
    return 0;
  }

  let totalWeight = 0;
  let completedWeight = 0;

  for (const item of items) {
    const w = item.weight > 0 ? item.weight : 1;
    totalWeight += w;
    if (item.isCompleted) {
      completedWeight += w;
    }
  }

  if (totalWeight === 0) {
    return 0;
  }

  const percentage = (completedWeight / totalWeight) * 100;
  return Math.min(100, Math.max(0, Math.round(percentage * 10) / 10));
}

/**
 * Calculates category-by-category breakdown of total items, completed items,
 * weighted completion percentage, earned XP, and remaining XP.
 *
 * @param items Array of items with category, weight, completion status, and optional xpReward
 * @returns Record keyed by category with aggregate statistics
 */
export function calculateCategoryProgress(
  items: Array<{ category: string; weight: number; isCompleted: boolean; xpReward?: number }>
): Record<string, { total: number; completed: number; percentage: number; earnedXp: number; remainingXp: number }> {
  const result: Record<string, { total: number; completed: number; percentage: number; earnedXp: number; remainingXp: number }> = {};

  if (!items || items.length === 0) {
    return result;
  }

  const categoryWeights: Record<string, { totalWeight: number; completedWeight: number }> = {};

  for (const item of items) {
    const cat = item.category;
    if (!result[cat]) {
      result[cat] = {
        total: 0,
        completed: 0,
        percentage: 0,
        earnedXp: 0,
        remainingXp: 0,
      };
      categoryWeights[cat] = {
        totalWeight: 0,
        completedWeight: 0,
      };
    }

    result[cat].total += 1;
    const w = item.weight > 0 ? item.weight : 1;
    const xp = typeof item.xpReward === 'number' ? item.xpReward : w * 25;
    categoryWeights[cat].totalWeight += w;

    if (item.isCompleted) {
      result[cat].completed += 1;
      result[cat].earnedXp += xp;
      categoryWeights[cat].completedWeight += w;
    } else {
      result[cat].remainingXp += xp;
    }
  }

  for (const cat of Object.keys(result)) {
    const { totalWeight, completedWeight } = categoryWeights[cat];
    if (totalWeight > 0) {
      const pct = (completedWeight / totalWeight) * 100;
      result[cat].percentage = Math.min(100, Math.max(0, Math.round(pct * 10) / 10));
    } else if (result[cat].total > 0) {
      const pct = (result[cat].completed / result[cat].total) * 100;
      result[cat].percentage = Math.min(100, Math.max(0, Math.round(pct * 10) / 10));
    } else {
      result[cat].percentage = 0;
    }
  }

  return result;
}
