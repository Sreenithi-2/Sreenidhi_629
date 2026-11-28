/**
 * THIRAN (திறன்) - LocalStorage Data Engine & State Management
 * Handles course catalog, authentication state, enrollments, user profile, and themes.
 */

// Key constants
const STORAGE_KEYS = {
    COURSES: 'thiran_courses',
    USERS: 'thiran_users',
    CURRENT_USER: 'thiran_current_user',
    ENROLLMENTS: 'thiran_enrollments',
    THEME: 'thiran_theme',
    LESSON_NOTES: 'thiran_lesson_notes',
    AUTH_TOKEN: 'thiran_auth_token'
};

// Initial Sample Courses Data
const DEFAULT_COURSES = [
    {
        id: 'c1',
        title: 'Full Stack Web Development Bootcamp',
        slug: 'full-stack-web-development-bootcamp',
        category: 'Web Development',
        level: 'Beginner',
        duration: '42 Hours',
        totalHours: 42,
        lessonCount: 48,
        price: 1999,
        originalPrice: 4999,
        isFree: false,
        rating: 4.9,
        reviewsCount: 1420,
        enrolledCount: 3820,
        badge: 'Bestseller',
        instructor: {
            name: 'Dr. Aravind Swaminathan',
            role: 'Lead Architect & Ex-Google Senior Engineer',
            avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
            bio: 'Over 12 years of industry experience building scalable distributed systems and training 30,000+ developers worldwide.'
        },
        thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80',
        description: 'Master frontend to backend engineering from scratch. Build production-grade responsive web apps with modern HTML5, CSS3, modern JavaScript, Node.js, REST APIs, and database connectivity.',
        outcomes: [
            'Build responsive modern web applications from scratch without frameworks',
            'Master asynchronous JavaScript, DOM manipulation, and REST API integration',
            'Understand backend architecture, Express routes, and database schemas',
            'Implement secure authentication, session management, and deployment pipelines',
            'Develop real-world portfolio projects ready for tech interviews'
        ],
        modules: [
            {
                title: 'Module 1: Foundations of Modern Web Architecture',
                lessons: [
                    { id: 'c1_l1', title: '1.1 Introduction to Web Protocols & Antigravity Architecture', duration: '28 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Understand HTTP/HTTPS, client-server models, DNS resolution, and modern browser rendering pipelines.' },
                    { id: 'c1_l2', title: '1.2 Semantic HTML5 & Modern Accessibility Standards (ARIA)', duration: '35 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Build robust semantic document trees, form accessibility, landmarks, and search engine optimization.' },
                    { id: 'c1_l3', title: '1.3 Responsive Layouts with Flexbox & CSS Grid Masters', duration: '45 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Create fully responsive multi-device interfaces with CSS Grid, Flexbox, and viewport techniques.' }
                ]
            },
            {
                title: 'Module 2: JavaScript Mastery & Asynchronous Programming',
                lessons: [
                    { id: 'c1_l4', title: '2.1 ES6+ Syntax, Scopes, Closures, and Prototypes', duration: '50 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Deep dive into modern JS features, arrow functions, destructuring, modules, and execution context.' },
                    { id: 'c1_l5', title: '2.2 Promises, Async/Await & Fetching RESTful Endpoints', duration: '40 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Master asynchronous JavaScript flow control, error handling, try/catch, and API consuming.' },
                    { id: 'c1_l6', title: '2.3 Client-Side Storage: LocalStorage, SessionStorage & IndexedDB', duration: '38 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Persist application state, manage offline preferences, cache payloads, and handle data synchronization.' }
                ]
            },
            {
                title: 'Module 3: Full-Stack Project & Capstone Deployment',
                lessons: [
                    { id: 'c1_l7', title: '3.1 Building a Real-World Interactive Dashboard UI', duration: '55 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Integrate charts, dynamic tables, sorting algorithms, and export capabilities in a unified UI.' },
                    { id: 'c1_l8', title: '3.2 Production Deployment, Performance Auditing & CWV', duration: '42 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Minification, asset caching, CDN delivery, performance optimization, and SEO best practices.' }
                ]
            }
        ]
    },
    {
        id: 'c2',
        title: 'Python for Everybody: Zero to Hero',
        slug: 'python-for-everybody-zero-to-hero',
        category: 'Programming',
        level: 'Beginner',
        duration: '28 Hours',
        totalHours: 28,
        lessonCount: 34,
        price: 0,
        originalPrice: 1999,
        isFree: true,
        rating: 4.8,
        reviewsCount: 2890,
        enrolledCount: 7600,
        badge: 'Free Course',
        instructor: {
            name: 'Priya Meenakshi',
            role: 'Python Software Foundation Fellow & Senior Mentor',
            avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80',
            bio: 'Passionate Python educator dedicated to demystifying programming for students and engineering graduates across South Asia.'
        },
        thumbnail: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=800&q=80',
        description: 'Start your coding journey with Python 3. Learn fundamentals, algorithms, file handling, object-oriented concepts, and automation scripts with hands-on practice problems.',
        outcomes: [
            'Write clean, readable, and idiomatic Python 3 code',
            'Understand data structures: Lists, Tuples, Dictionaries, and Sets',
            'Build file parsers, web scrapers, and task automation scripts',
            'Implement Object-Oriented Programming (OOP) paradigms with classes',
            'Handle exceptions gracefully and write automated unit tests'
        ],
        modules: [
            {
                title: 'Module 1: Getting Started with Python',
                lessons: [
                    { id: 'c2_l1', title: '1.1 Python Installation & Interactive Environment Setup', duration: '20 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Setting up VS Code, virtual environments, pip, and Python interpreter fundamentals.' },
                    { id: 'c2_l2', title: '1.2 Variables, Data Types, and Type Conversion', duration: '30 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Strings, integers, floats, booleans, and type casting in Python.' }
                ]
            },
            {
                title: 'Module 2: Flow Control and Functions',
                lessons: [
                    { id: 'c2_l3', title: '2.1 Conditional Logic and Loops (for, while)', duration: '35 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Master conditional branching, iteration, list comprehensions, and loop controls.' },
                    { id: 'c2_l4', title: '2.2 Function Arguments, Return Values, and Scope', duration: '40 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Building reusable modular functions with default parameters, *args, and **kwargs.' }
                ]
            }
        ]
    },
    {
        id: 'c3',
        title: 'Data Science & Machine Learning Masterclass',
        slug: 'data-science-machine-learning-masterclass',
        category: 'Data Science',
        level: 'Intermediate',
        duration: '50 Hours',
        totalHours: 50,
        lessonCount: 56,
        price: 2499,
        originalPrice: 6999,
        isFree: false,
        rating: 4.9,
        reviewsCount: 980,
        enrolledCount: 2450,
        badge: 'Trending',
        instructor: {
            name: 'Kavitha Ramachandran',
            role: 'Principal Data Scientist & AI Researcher',
            avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=250&q=80',
            bio: 'Data science practitioner with 10+ years designing predictive models and analytics pipelines for global fintech companies.'
        },
        thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
        description: 'Complete data science journey covering NumPy, Pandas, statistical inference, Matplotlib/Seaborn visualization, Scikit-Learn algorithms, and regression/classification workflows.',
        outcomes: [
            'Wrangle and clean real-world noisy datasets using Pandas',
            'Perform exploratory data analysis (EDA) and identify patterns',
            'Apply supervised and unsupervised machine learning algorithms',
            'Evaluate model precision, recall, ROC-AUC, and tune hyperparameters',
            'Build interactive data dashboards and deliver actionable insights'
        ],
        modules: [
            {
                title: 'Module 1: Exploratory Data Analysis & Manipulation',
                lessons: [
                    { id: 'c3_l1', title: '1.1 Vectorized Computing with NumPy Arrays', duration: '40 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Master array slicing, broadcasting, linear algebra operations, and performance comparisons.' },
                    { id: 'c3_l2', title: '1.2 Advanced Data Wrangling with Pandas DataFrames', duration: '55 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Filtering, grouping, pivoting, merging datasets, and imputing missing records.' }
                ]
            },
            {
                title: 'Module 2: Applied Machine Learning Models',
                lessons: [
                    { id: 'c3_l3', title: '2.1 Linear & Logistic Regression from Scratch', duration: '45 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Mathematical intuition behind gradient descent, cost functions, and decision boundaries.' },
                    { id: 'c3_l4', title: '2.2 Decision Trees, Random Forests & Ensemble Methods', duration: '50 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Building bagging and boosting models for robust predictive power.' }
                ]
            }
        ]
    },
    {
        id: 'c4',
        title: 'Generative AI & LLM Engineering with Prompting',
        slug: 'generative-ai-llm-engineering-prompting',
        category: 'Artificial Intelligence',
        level: 'Advanced',
        duration: '32 Hours',
        totalHours: 32,
        lessonCount: 38,
        price: 2999,
        originalPrice: 7999,
        isFree: false,
        rating: 4.9,
        reviewsCount: 840,
        enrolledCount: 1910,
        badge: 'Hot & New',
        instructor: {
            name: 'Siddharth Natarajan',
            role: 'Generative AI Systems Lead',
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
            bio: 'Leading generative AI researcher focusing on Retrieval-Augmented Generation (RAG), vector databases, and autonomous AI agents.'
        },
        thumbnail: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=800&q=80',
        description: 'Harness the power of Large Language Models (LLMs). Learn chain-of-thought prompt engineering, LangChain, vector databases (Chroma/Pinecone), RAG architectures, and fine-tuning concepts.',
        outcomes: [
            'Design production-ready prompts and multi-shot evaluation pipelines',
            'Build RAG systems that query proprietary PDFs and documents',
            'Connect vector databases with embeddings for semantic search',
            'Implement conversational agent workflows with function calling',
            'Understand AI safety, hallucination mitigation, and evaluation metrics'
        ],
        modules: [
            {
                title: 'Module 1: Foundations of LLMs & Attention Mechanisms',
                lessons: [
                    { id: 'c4_l1', title: '1.1 Transformer Architecture & Tokenization Deep Dive', duration: '45 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'How self-attention works, embedding spaces, tokens, and temperature parameters.' },
                    { id: 'c4_l2', title: '1.2 Advanced Prompt Design & Few-Shot In-Context Learning', duration: '35 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'ReAct, chain-of-thought, system instruction structuring, and JSON schemas.' }
                ]
            },
            {
                title: 'Module 2: Retrieval-Augmented Generation (RAG)',
                lessons: [
                    { id: 'c4_l3', title: '2.1 Embeddings, Chunking Strategies & Vector Stores', duration: '50 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Sentence transformers, semantic chunking, cosine similarity, and indexing.' },
                    { id: 'c4_l4', title: '2.2 Building a Domain Question-Answering Knowledge Bot', duration: '55 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'End-to-end integration of vector search with LLM response synthesis.' }
                ]
            }
        ]
    },
    {
        id: 'c5',
        title: 'Modern UI/UX Design with Figma & Prototyping',
        slug: 'modern-ui-ux-design-with-figma-prototyping',
        category: 'UI/UX Design',
        level: 'Beginner',
        duration: '22 Hours',
        totalHours: 22,
        lessonCount: 28,
        price: 1499,
        originalPrice: 3999,
        isFree: false,
        rating: 4.7,
        reviewsCount: 1150,
        enrolledCount: 3120,
        badge: 'Design Essential',
        instructor: {
            name: 'Ananya Sunder',
            role: 'Product Design Lead & Design System Advocate',
            avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=250&q=80',
            bio: 'Created design systems used by over 5M active app users; passionate about visual hierarchy, accessibility, and micro-interactions.'
        },
        thumbnail: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=800&q=80',
        description: 'Turn ideas into intuitive, elegant digital products. Learn wireframing, typography, color theory, design systems, auto-layout, interactive prototypes, and usability testing.',
        outcomes: [
            'Master Figma: Auto-layout, components, variants, and design tokens',
            'Conduct user interviews, build journey maps, and craft user personas',
            'Create cohesive visual design systems with scalable grids and typography',
            'Prototype high-fidelity interactive mobile and desktop experiences',
            'Prepare production-ready design handoff documentation for developers'
        ],
        modules: [
            {
                title: 'Module 1: Design Principles & Figma Workspace',
                lessons: [
                    { id: 'c5_l1', title: '1.1 Visual Hierarchy, Contrast, and White Space', duration: '30 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Core principles of human perception, scanning patterns (F & Z), and clean layout.' },
                    { id: 'c5_l2', title: '1.2 Figma Frames, Vector Tools, and Typography Scales', duration: '40 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Hands-on creation of modern design artboards and scalable type scales.' }
                ]
            },
            {
                title: 'Module 2: Advanced Prototyping and Design Systems',
                lessons: [
                    { id: 'c5_l3', title: '2.1 Auto-Layout Masters & Responsive Component Sets', duration: '45 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Building flexible navigation bars, cards, modal dialogs, and button states.' },
                    { id: 'c5_l4', title: '2.2 Micro-Interactions, Smart Animate, and Screen Transitions', duration: '35 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Adding realistic motion, gestures, drawer animations, and hover states.' }
                ]
            }
        ]
    },
    {
        id: 'c6',
        title: 'PostgreSQL & Database Systems Architecture',
        slug: 'postgresql-database-systems-architecture',
        category: 'Database Management',
        level: 'Intermediate',
        duration: '26 Hours',
        totalHours: 26,
        lessonCount: 30,
        price: 0,
        originalPrice: 2499,
        isFree: true,
        rating: 4.8,
        reviewsCount: 1730,
        enrolledCount: 4400,
        badge: 'Free Course',
        instructor: {
            name: 'Manoj Kumar',
            role: 'Principal Database Administrator & Storage Engineer',
            avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=250&q=80',
            bio: 'Expert in SQL optimization, indexing strategies, transaction isolation, and high-availability database clustering.'
        },
        thumbnail: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=800&q=80',
        description: 'Comprehensive guide to relational database engineering. Master SQL queries, ER diagram modeling, ACID transactions, B-Tree and GIN indexing, query query plan analysis, and performance tuning.',
        outcomes: [
            'Write complex SQL queries involving multi-table joins, subqueries, and window functions',
            'Design normalized database schemas (1NF, 2NF, 3NF, BCNF) with constraints',
            'Analyze EXPLAIN ANALYZE execution plans to eradicate slow queries',
            'Implement indexes (B-Tree, Hash, GIN) for multi-million row tables',
            'Manage transactions, locks, MVCC (Multi-Version Concurrency Control), and backups'
        ],
        modules: [
            {
                title: 'Module 1: Relational Modeling & Complex SQL',
                lessons: [
                    { id: 'c6_l1', title: '1.1 Schema Design, Foreign Keys & Referential Integrity', duration: '35 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Designing robust data models, cascading updates, and check constraints.' },
                    { id: 'c6_l2', title: '1.2 Advanced Window Functions & Analytical SQL', duration: '45 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Mastering ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD, and running sums.' }
                ]
            },
            {
                title: 'Module 2: Indexing & Performance Optimization',
                lessons: [
                    { id: 'c6_l3', title: '2.1 Query Execution Plans: Reading EXPLAIN ANALYZE', duration: '40 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Seq Scans vs Index Scans, cost formulas, and buffer cache hits.' },
                    { id: 'c6_l4', title: '2.2 Transactions, Isolation Levels & MVCC Internals', duration: '40 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Read Committed vs Serializable, deadlocks, and vacuum processes.' }
                ]
            }
        ]
    },
    {
        id: 'c7',
        title: 'Ethical Hacking & Modern Cybersecurity Defense',
        slug: 'ethical-hacking-modern-cybersecurity-defense',
        category: 'Cybersecurity',
        level: 'Intermediate',
        duration: '36 Hours',
        totalHours: 36,
        lessonCount: 40,
        price: 2199,
        originalPrice: 5499,
        isFree: false,
        rating: 4.8,
        reviewsCount: 890,
        enrolledCount: 2180,
        badge: 'High Demand',
        instructor: {
            name: 'Vikramaditya Bose',
            role: 'Certified Ethical Hacker (CEH) & Red Team Consultant',
            avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=250&q=80',
            bio: 'Security researcher with verified CVE discoveries; trains security operations teams and penetration testers.'
        },
        thumbnail: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80',
        description: 'Understand the attacker mindset to build impregnable systems. Learn reconnaissance, network scanning, OWASP Top 10 web vulnerabilities, cryptography, and defensive incident response.',
        outcomes: [
            'Perform vulnerability assessments using industry standard tools (Nmap, Wireshark, Burp Suite)',
            'Identify and remediate SQL Injection, XSS, CSRF, and SSRF flaws',
            'Understand symmetric and asymmetric encryption, digital signatures, and TLS',
            'Implement defensive controls, firewalls, and security monitoring protocols',
            'Adhere to legal, ethical penetration testing codes of conduct'
        ],
        modules: [
            {
                title: 'Module 1: Reconnaissance & Network Security',
                lessons: [
                    { id: 'c7_l1', title: '1.1 Ethical Hacking Fundamentals & Legal Boundaries', duration: '30 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Rules of engagement, scoping, documentation, and compliance standards.' },
                    { id: 'c7_l2', title: '1.2 Network Discovery with Nmap & Wireshark Packet Analysis', duration: '45 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Port scanning, service detection, TCP handshakes, and packet inspection.' }
                ]
            },
            {
                title: 'Module 2: OWASP Top 10 Web Application Attacks',
                lessons: [
                    { id: 'c7_l3', title: '2.1 SQL Injection & Cross-Site Scripting (XSS) Defenses', duration: '50 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Exploitation techniques and robust parameterization defenses.' },
                    { id: 'c7_l4', title: '2.2 Authentication Bypass, JWT Tampering & Session Hijacking', duration: '40 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Securing cookies, tokens, MFA mechanisms, and rate limiters.' }
                ]
            }
        ]
    },
    {
        id: 'c8',
        title: 'Cloud Computing with AWS & DevOps Practices',
        slug: 'cloud-computing-with-aws-devops-practices',
        category: 'Cloud Computing',
        level: 'Advanced',
        duration: '44 Hours',
        totalHours: 44,
        lessonCount: 50,
        price: 2799,
        originalPrice: 6499,
        isFree: false,
        rating: 4.9,
        reviewsCount: 1210,
        enrolledCount: 3050,
        badge: 'Industry Standard',
        instructor: {
            name: 'Divya Venkatesan',
            role: 'AWS Certified Solutions Architect Professional',
            avatar: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=250&q=80',
            bio: 'Cloud evangelist assisting companies migrate legacy monoliths to microservices, serverless, and containerized architectures on AWS.'
        },
        thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80',
        description: 'Design and deploy resilient, cost-effective infrastructure on AWS. Learn EC2, S3, RDS, Lambda, Docker containers, Kubernetes basics, and CI/CD automation with GitHub Actions.',
        outcomes: [
            'Architect secure VPC networks with subnets, NAT gateways, and security groups',
            'Deploy scalable serverless microservices using AWS Lambda and API Gateway',
            'Containerize applications with Docker and orchestrate with ECS/EKS',
            'Automate infrastructure as code (IaC) with Terraform and CloudFormation',
            'Build automated CI/CD deployment pipelines from Git commit to cloud staging'
        ],
        modules: [
            {
                title: 'Module 1: AWS Core Infrastructure & Networking',
                lessons: [
                    { id: 'c8_l1', title: '1.1 Cloud Concepts, Regions, and IAM Security Roles', duration: '35 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Identity and Access Management, least privilege policies, and multi-factor auth.' },
                    { id: 'c8_l2', title: '1.2 Virtual Private Clouds (VPC), Subnets & Route Tables', duration: '50 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Configuring public vs private subnets, internet gateways, and security groups.' }
                ]
            },
            {
                title: 'Module 2: Containerization & CI/CD Pipelines',
                lessons: [
                    { id: 'c8_l3', title: '2.1 Dockerizing Full-Stack Applications', duration: '45 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Writing efficient Dockerfiles, multi-stage builds, and docker-compose.' },
                    { id: 'c8_l4', title: '2.2 Automated CI/CD Workflows with GitHub Actions', duration: '40 min', videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', summary: 'Continuous integration, automated testing, and zero-downtime deployment.' }
                ]
            }
        ]
    }
];

// Default demo user
const DEFAULT_USER = {
    id: 'usr_thiran_001',
    name: 'Karthik Raja',
    email: 'karthik@thiran.edu',
    phone: '+91 98765 43210',
    password: 'password123', // Demo authentication only (LocalStorage mock)
    role: 'Student',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80',
    joinedDate: 'January 2026',
    bio: 'Aspiring Full Stack Engineer passionate about building modern web applications, learning system design, and AI integrations.',
    weeklyHours: [2.5, 3.8, 1.5, 4.2, 5.0, 3.2, 4.5] // Mon-Sun study hours
};

// Initial Enrollments for Demo Student (makes the dashboard immediately interactive!)
const DEFAULT_ENROLLMENTS = [
    {
        courseId: 'c1',
        userId: 'usr_thiran_001',
        enrolledAt: '2026-02-10T10:00:00.000Z',
        completedLessonIds: ['c1_l1', 'c1_l2', 'c1_l3', 'c1_l4', 'c1_l5'],
        lastAccessedLessonId: 'c1_l6',
        progressPercent: 62.5,
        isCompleted: false,
        hoursLearned: 26.2
    },
    {
        courseId: 'c2',
        userId: 'usr_thiran_001',
        enrolledAt: '2026-01-20T08:30:00.000Z',
        completedLessonIds: ['c2_l1', 'c2_l2', 'c2_l3', 'c2_l4'],
        lastAccessedLessonId: 'c2_l4',
        progressPercent: 100,
        isCompleted: true,
        hoursLearned: 28.0,
        completedAt: '2026-02-05T16:45:00.000Z'
    },
    {
        courseId: 'c5',
        userId: 'usr_thiran_001',
        enrolledAt: '2026-02-15T14:15:00.000Z',
        completedLessonIds: ['c5_l1'],
        lastAccessedLessonId: 'c5_l2',
        progressPercent: 25.0,
        isCompleted: false,
        hoursLearned: 5.5
    }
];

/**
 * Initialize storage with default data if missing
 */
function initStorage() {
    if (!localStorage.getItem(STORAGE_KEYS.COURSES)) {
        localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(DEFAULT_COURSES));
    }

    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([]));
    }

    // Do NOT automatically log in any default demo user.
    // Guest users must start logged out with Login/Register buttons.

    if (!localStorage.getItem(STORAGE_KEYS.ENROLLMENTS)) {
        localStorage.setItem(STORAGE_KEYS.ENROLLMENTS, JSON.stringify([]));
    }
}

// Ensure storage is initialized immediately
initStorage();

/**
 * Course Operations
 */
function getCourses() {
    try {
        const data = localStorage.getItem(STORAGE_KEYS.COURSES);
        return data ? JSON.parse(data) : DEFAULT_COURSES;
    } catch (e) {
        console.error('Error reading courses:', e);
        return DEFAULT_COURSES;
    }
}

function getCourseById(id) {
    const courses = getCourses();
    return courses.find(c => c.id === id) || null;
}

/**
 * User & Authentication Operations
 * Note: Demonstration authentication using LocalStorage for frontend showcase.
 */
function getUsers() {
    try {
        const users = localStorage.getItem(STORAGE_KEYS.USERS);
        return users ? JSON.parse(users) : [];
    } catch (e) {
        return [];
    }
}

function getCurrentUser() {
    try {
        const user = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
        if (!user) return null;
        const parsed = JSON.parse(user);
        if (parsed) {
            const resolvedName = parsed.name || parsed.full_name || 'Student';
            parsed.name = resolvedName;
            parsed.full_name = resolvedName;
        }
        return parsed;
    } catch (e) {
        return null;
    }
}

function setCurrentUser(user) {
    if (!user) {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    } else {
        const resolvedName = user.name || user.full_name || 'Student';
        user.name = resolvedName;
        user.full_name = resolvedName;
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    }
}

function getAuthToken() {
    return localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
}

function setAuthToken(token) {
    if (!token) {
        localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    } else {
        localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
    }
}

function logoutUser() {
    const token = getAuthToken();

    // 1. Immediately clear all authentication tokens, session data, and stored user information
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    sessionStorage.clear();

    // 2. Dispatch an auth change event for reactive subscribers (React / custom components)
    if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
        window.dispatchEvent(new CustomEvent('thiran:auth-change', { detail: { user: null } }));
    }

    // 3. Immediately update the header across the current page to display Login button
    if (typeof initNavbarAuth === 'function') {
        initNavbarAuth();
    }

    // 4. Invalidate session on backend asynchronously (if online)
    if (token) {
        fetch('http://localhost:5000/api/auth/logout', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        }).catch(() => {});
    }

    showToast('Logged out successfully. See you soon!', 'info');

    // 5. Redirect to Login page
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 500);
}

/**
 * Route protection: redirects unauthenticated users to login.html
 */
function requireAuth(redirectUrl = 'login.html') {
    const user = getCurrentUser();
    const token = getAuthToken();
    if (!user || !token) {
        const currentPath = window.location.pathname.split('/').pop() || 'dashboard.html';
        window.location.href = `${redirectUrl}?redirect=${encodeURIComponent(currentPath)}`;
        return false;
    }
    return true;
}

/**
 * Validates active session against backend /api/auth/me (Module 05)
 * Refreshes user details dynamically and handles expired/invalid tokens.
 */
async function verifyUserSession() {
    const token = getAuthToken();
    const user = getCurrentUser();
    if (!token || !user) return null;

    try {
        const res = await fetch('http://localhost:5000/api/auth/me', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (res.status === 401 || res.status === 403) {
            console.warn('[Session Expired] JWT token is no longer valid or has expired.');
            logoutUser();
            return null;
        }

        const data = await res.json();
        if (res.ok && data.success && data.user) {
            const apiUser = data.user;
            const resolvedName = apiUser.full_name || apiUser.name || user.name || 'Student';
            const resolvedId = apiUser.id || apiUser._id || user.id || '';
            const updatedUser = {
                ...user,
                id: resolvedId,
                _id: resolvedId,
                name: resolvedName,
                full_name: resolvedName,
                email: apiUser.email || user.email,
                phone: apiUser.phone || user.phone || '',
                role: (apiUser.role || user.role || 'student').toLowerCase()
            };
            setCurrentUser(updatedUser);
            return updatedUser;
        }
    } catch (e) {
        // Network/backend temporarily offline - allow offline cached user state
        console.warn('[Session Verification] Backend offline or unreachable:', e.message);
    }
    return user;
}

function registerUser(userData) {
    const users = getUsers();
    const existing = users.find(u => u.email.toLowerCase() === userData.email.toLowerCase());
    if (existing) {
        return { success: false, message: 'An account with this email address already exists.' };
    }

    const newUser = {
        id: 'usr_' + Date.now(),
        name: userData.name,
        email: userData.email,
        phone: userData.phone || '',
        password: userData.password, // Frontend demo authentication only
        role: 'Student',
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name)}&background=087E8B&color=fff&size=150`,
        joinedDate: 'November 2026',
        bio: 'Enthusiastic student on THIRAN (திறன்). Learning new skills to build the future!',
        weeklyHours: [1.0, 2.0, 1.5, 3.0, 2.5, 4.0, 3.5]
    };

    users.push(newUser);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    setCurrentUser(newUser);

    return { success: true, user: newUser };
}

function loginUser(email, password) {
    const users = getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
    
    if (!user) {
        return { success: false, message: 'Invalid email address. Please check or register an account.' };
    }
    
    if (user.password !== password) {
        return { success: false, message: 'Incorrect password. Please try again.' };
    }

    setCurrentUser(user);
    return { success: true, user };
}

function updateUserProfile(updates) {
    const currentUser = getCurrentUser();
    if (!currentUser) return false;

    const users = getUsers();
    const updatedUser = { ...currentUser, ...updates };

    const index = users.findIndex(u => u.id === currentUser.id);
    if (index !== -1) {
        users[index] = updatedUser;
    } else {
        users.push(updatedUser);
    }

    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    setCurrentUser(updatedUser);
    return true;
}

/**
 * Enrollment Operations
 */
function getEnrollments() {
    try {
        const data = localStorage.getItem(STORAGE_KEYS.ENROLLMENTS);
        return data ? JSON.parse(data) : [];
    } catch (e) {
        return [];
    }
}

function getUserEnrollments(userId) {
    const all = getEnrollments();
    const current = userId || (getCurrentUser() ? getCurrentUser().id : null);
    if (!current) return [];
    return all.filter(e => e.userId === current);
}

function isUserEnrolled(courseId) {
    const user = getCurrentUser();
    if (!user) return false;
    const enrollments = getUserEnrollments(user.id);
    return enrollments.some(e => e.courseId === courseId);
}

function enrollCourse(courseId) {
    const user = getCurrentUser();
    if (!user) {
        showToast('Please log in or create an account to enroll in courses.', 'warning');
        setTimeout(() => {
            window.location.href = `login.html?redirect=course-details.html?id=${courseId}`;
        }, 1200);
        return false;
    }

    if (isUserEnrolled(courseId)) {
        showToast('You are already enrolled in this course! Redirecting to classroom...', 'info');
        setTimeout(() => {
            window.location.href = `my-learning.html?id=${courseId}`;
        }, 1000);
        return true;
    }

    const course = getCourseById(courseId);
    if (!course) return false;

    const firstLessonId = (course.modules && course.modules[0] && course.modules[0].lessons && course.modules[0].lessons[0]) 
        ? course.modules[0].lessons[0].id : '';

    const newEnrollment = {
        courseId: course.id,
        userId: user.id,
        enrolledAt: new Date().toISOString(),
        completedLessonIds: [],
        lastAccessedLessonId: firstLessonId,
        progressPercent: 0,
        isCompleted: false,
        hoursLearned: 0
    };

    const all = getEnrollments();
    all.push(newEnrollment);
    localStorage.setItem(STORAGE_KEYS.ENROLLMENTS, JSON.stringify(all));

    // Also increment course enrolledCount
    const courses = getCourses();
    const targetCourse = courses.find(c => c.id === courseId);
    if (targetCourse) {
        targetCourse.enrolledCount = (targetCourse.enrolledCount || 0) + 1;
        localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(courses));
    }

    showToast(`Successfully enrolled in "${course.title}"! 🎉`, 'success');
    return true;
}

/**
 * Lesson & Learning Progress Engine
 */
function updateLessonProgress(courseId, lessonId, isCompleted = true) {
    const user = getCurrentUser();
    if (!user) return null;

    const all = getEnrollments();
    const enrollment = all.find(e => e.courseId === courseId && e.userId === user.id);
    if (!enrollment) return null;

    const course = getCourseById(courseId);
    if (!course) return null;

    // Count total lessons
    let totalLessons = 0;
    course.modules.forEach(m => {
        totalLessons += m.lessons.length;
    });

    if (!enrollment.completedLessonIds) {
        enrollment.completedLessonIds = [];
    }

    if (isCompleted) {
        if (!enrollment.completedLessonIds.includes(lessonId)) {
            enrollment.completedLessonIds.push(lessonId);
        }
    } else {
        enrollment.completedLessonIds = enrollment.completedLessonIds.filter(id => id !== lessonId);
    }

    enrollment.lastAccessedLessonId = lessonId;

    // Calculate progress percentage
    const progress = totalLessons > 0 ? Math.round((enrollment.completedLessonIds.length / totalLessons) * 100) : 0;
    enrollment.progressPercent = progress;

    // Approximate hours learned based on course total hours
    const ratio = totalLessons > 0 ? (enrollment.completedLessonIds.length / totalLessons) : 0;
    enrollment.hoursLearned = Math.round((course.totalHours || 20) * ratio * 10) / 10;

    if (progress >= 100) {
        enrollment.isCompleted = true;
        if (!enrollment.completedAt) {
            enrollment.completedAt = new Date().toISOString();
        }
    } else {
        enrollment.isCompleted = false;
    }

    localStorage.setItem(STORAGE_KEYS.ENROLLMENTS, JSON.stringify(all));
    return enrollment;
}

function getCourseEnrollment(courseId) {
    const user = getCurrentUser();
    if (!user) return null;
    const enrollments = getUserEnrollments(user.id);
    return enrollments.find(e => e.courseId === courseId) || null;
}

/**
 * User Analytics Calculator
 */
function getUserAnalytics(userId) {
    const user = userId ? getUsers().find(u => u.id === userId) : getCurrentUser();
    if (!user) {
        return {
            enrolledCount: 0,
            completedCount: 0,
            totalHours: 0,
            avgProgress: 0,
            inProgressCount: 0
        };
    }

    const enrollments = getUserEnrollments(user.id);
    const enrolledCount = enrollments.length;
    const completedCount = enrollments.filter(e => e.isCompleted || e.progressPercent >= 100).length;
    const inProgressCount = enrolledCount - completedCount;

    let totalHours = 0;
    let sumProgress = 0;

    enrollments.forEach(e => {
        totalHours += (e.hoursLearned || 0);
        sumProgress += (e.progressPercent || 0);
    });

    const avgProgress = enrolledCount > 0 ? Math.round(sumProgress / enrolledCount) : 0;

    return {
        enrolledCount,
        completedCount,
        inProgressCount,
        totalHours: Math.round(totalHours * 10) / 10,
        avgProgress
    };
}

/**
 * Toast Notification System
 */
function showToast(message, type = 'info', duration = 3500) {
    let container = document.getElementById('thiran-toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'thiran-toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'fa-info-circle';
    if (type === 'success') icon = 'fa-check-circle';
    if (type === 'error' || type === 'danger') icon = 'fa-exclamation-triangle';
    if (type === 'warning') icon = 'fa-exclamation-circle';

    toast.innerHTML = `
        <div class="toast-icon"><i class="fas ${icon}"></i></div>
        <div class="toast-content">${message}</div>
        <button class="toast-close" onclick="this.parentElement.remove()" aria-label="Close notification">&times;</button>
    `;

    container.appendChild(toast);

    // Animation trigger
    requestAnimationFrame(() => {
        toast.classList.add('show');
    });

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, duration);
}

/**
 * Theme Support (Dark / Light Mode)
 */
function initTheme() {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
    applyTheme(savedTheme);
}

function applyTheme(theme) {
    if (theme === 'dark') {
        document.documentElement.classList.add('dark');
        document.body.classList.add('dark-theme');
    } else {
        document.documentElement.classList.remove('dark');
        document.body.classList.remove('dark-theme');
    }
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
    updateThemeToggles(theme);
}

function toggleTheme() {
    const isDark = document.documentElement.classList.contains('dark') || document.body.classList.contains('dark-theme');
    const newTheme = isDark ? 'light' : 'dark';
    applyTheme(newTheme);
    showToast(`Switched to ${newTheme} mode`, 'info', 1800);
    return newTheme;
}

function updateThemeToggles(theme) {
    const toggles = document.querySelectorAll('.theme-toggle-btn');
    toggles.forEach(btn => {
        if (theme === 'dark') {
            btn.innerHTML = '<i class="fas fa-sun" aria-hidden="true"></i>';
            btn.setAttribute('title', 'Switch to Light Mode');
            btn.setAttribute('aria-label', 'Switch to Light Mode');
        } else {
            btn.innerHTML = '<i class="fas fa-moon" aria-hidden="true"></i>';
            btn.setAttribute('title', 'Switch to Dark Mode');
            btn.setAttribute('aria-label', 'Switch to Dark Mode');
        }
    });
}

// Reset Demo Data Helper (Useful for evaluators & demonstrations)
function resetDemoData() {
    localStorage.removeItem(STORAGE_KEYS.COURSES);
    localStorage.removeItem(STORAGE_KEYS.USERS);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    localStorage.removeItem(STORAGE_KEYS.ENROLLMENTS);
    initStorage();
    showToast('Demo data restored to pristine initial state.', 'success');
    setTimeout(() => {
        window.location.reload();
    }, 1000);
}

// Run theme setup on load
if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        initTheme();
    });
}
