export const COURSES = [
  {
    id: 'python-programming',
    title: 'Python Programming',
    slug: 'python-programming',
    level: 'Beginner to Advanced',
    duration: '8 Weeks (60+ Hours)',
    mode: 'Live Online + Hands-on Projects',
    price: '₹4,999',
    originalPrice: '₹8,999',
    rating: 4.9,
    enrolledCount: 340,
    shortDescription: 'Master Python from fundamentals to advanced concepts, object-oriented programming, data structures, and real-world project development.',
    badge: 'Popular',
    technologies: ['Python 3', 'OOP', 'Data Structures', 'Git', 'File I/O'],
    overview: 'This comprehensive course takes you from zero programming experience to building production-ready Python applications. You will work on real assignments, coding challenges, and portfolio projects.',
    topics: [
      'Python fundamentals & syntax',
      'Variables & Data types',
      'Conditions & Control flow',
      'Loops & Iterations',
      'Functions & Lambda expressions',
      'Object-Oriented Programming (OOP)',
      'File handling & Exception handling',
      'Modules, Packages & Pip',
      'Data structures (Lists, Tuples, Dicts, Sets)',
      'Real-world Capstone Projects'
    ],
    curriculum: [
      {
        module: 'Module 1: Introduction to Python & Setup',
        lessons: ['Installing Python & VS Code', 'Variables, Constants & Data Types', 'Operators & Input/Output']
      },
      {
        module: 'Module 2: Control Flow & Logic Development',
        lessons: ['If-Else Statements', 'For Loops & While Loops', 'Loop Control (Break, Continue, Pass)']
      },
      {
        module: 'Module 3: Functions & Modular Programming',
        lessons: ['Defining Functions & Parameters', 'Return Values & Scope', 'Lambda Functions & Higher-Order Functions']
      },
      {
        module: 'Module 4: Data Structures Deep Dive',
        lessons: ['Lists & List Comprehensions', 'Tuples & Sets', 'Dictionaries & Nested Structures']
      },
      {
        module: 'Module 5: Object-Oriented Programming (OOP)',
        lessons: ['Classes & Objects', 'Encapsulation & Abstraction', 'Inheritance & Polymorphism']
      },
      {
        module: 'Module 6: File I/O & Exception Handling',
        lessons: ['Reading & Writing Files', 'Try-Except-Finally Blocks', 'Custom Exceptions & Logging']
      },
      {
        module: 'Module 7: Capstone Projects & GitHub Portfolio',
        lessons: ['Building a Student Management System', 'Building a Command Line Utility', 'Pushing to GitHub & Documentation']
      }
    ],
    projects: ['Student Management System', 'Automated File Organizer', 'Digital Quiz Engine'],
    outcomes: [
      'Write clean, modular, and efficient Python code',
      'Understand OOP principles and apply them to build software',
      'Build a strong GitHub portfolio with 3+ projects',
      'Solve coding problems asked in technical interviews'
    ]
  },
  {
    id: 'java-programming',
    title: 'Java Programming',
    slug: 'java-programming',
    level: 'Beginner to Intermediate',
    duration: '10 Weeks (80+ Hours)',
    mode: 'Live Online + Mentorship',
    price: '₹5,499',
    originalPrice: '₹9,999',
    rating: 4.8,
    enrolledCount: 220,
    shortDescription: 'Build robust enterprise software and backend systems using Java, OOP design patterns, Collections, and JDBC database connectivity.',
    badge: 'Core Skill',
    technologies: ['Java 17', 'OOP', 'Collections', 'JDBC', 'Maven'],
    overview: 'Java remains the backbone of enterprise software engineering. Learn core Java syntax, object orientation, memory management, multithreading, and SQL database integration.',
    topics: [
      'Java fundamentals & JVM architecture',
      'OOP principles (Classes, Inheritance, Polymorphism)',
      'Abstraction & Interfaces',
      'Collections Framework (List, Set, Map)',
      'Exception handling & Custom Exceptions',
      'JDBC & Database Integration',
      'Multithreading & Concurrency fundamentals',
      'Java 8+ features (Streams & Lambdas)',
      'Enterprise Capstone Projects'
    ],
    curriculum: [
      {
        module: 'Module 1: Java Basics & Environment',
        lessons: ['JDK Setup & IntelliJ IDEA', 'Data Types & Memory', 'Control Flow Statements']
      },
      {
        module: 'Module 2: Master Class OOP',
        lessons: ['Classes & Objects', 'Inheritance & Super Keyword', 'Polymorphism & Method Overriding', 'Interfaces & Abstract Classes']
      },
      {
        module: 'Module 3: Java Collections & Generics',
        lessons: ['ArrayList & LinkedList', 'HashSet & TreeSet', 'HashMap & TreeMap', 'Iterators & Comparator']
      },
      {
        module: 'Module 4: Exception & Database Connectivity',
        lessons: ['Checked vs Unchecked Exceptions', 'JDBC Drivers & Connections', 'Executing SQL Statements via Java']
      }
    ],
    projects: ['Bank Management System', 'E-Library System', 'JDBC Data Manager'],
    outcomes: [
      'Master core Java and OOP principles',
      'Interact with PostgreSQL databases via JDBC',
      'Prepare for Java developer technical interviews'
    ]
  },
  {
    id: 'data-science',
    title: 'Data Science Masterclass',
    slug: 'data-science',
    level: 'Intermediate',
    duration: '12 Weeks (100+ Hours)',
    mode: 'Project-Driven BootCamp',
    price: '₹7,999',
    originalPrice: '₹14,999',
    rating: 4.95,
    enrolledCount: 410,
    shortDescription: 'Transform raw data into business insights using Python, NumPy, Pandas, Matplotlib, SQL, Statistics, and Machine Learning.',
    badge: 'Trending',
    technologies: ['Python', 'NumPy', 'Pandas', 'Matplotlib', 'Seaborn', 'SQL', 'Scikit-Learn'],
    overview: 'Become a data analyst or data scientist with hands-on practice in data manipulation, exploratory data analysis (EDA), statistical testing, and predictive modeling.',
    topics: [
      'Python for Data Analysis',
      'NumPy array computing',
      'Pandas dataframes & wrangling',
      'Data Visualization (Matplotlib & Seaborn)',
      'Descriptive & Inferential Statistics',
      'SQL for Data Analytics',
      'Data Preprocessing & Feature Engineering',
      'Exploratory Data Analysis (EDA)',
      'Machine Learning Models Overview'
    ],
    curriculum: [
      {
        module: 'Module 1: Data Analytics Foundations with Python',
        lessons: ['Python Refresher', 'NumPy Vectors & Matrices', 'Pandas Series & DataFrames']
      },
      {
        module: 'Module 2: Data Cleaning & Wrangling',
        lessons: ['Handling Missing Values', 'Data Merging & Joining', 'Groupby Aggregations']
      },
      {
        module: 'Module 3: Visualization & Storytelling',
        lessons: ['Matplotlib Line, Bar & Scatter Plots', 'Seaborn Heatmaps & Distributions', 'Building Executive Dashboards']
      },
      {
        module: 'Module 4: Applied Statistics & Machine Learning',
        lessons: ['Probability & Distributions', 'Hypothesis Testing', 'Linear & Logistic Regression']
      }
    ],
    projects: ['Customer Segmentation Analysis', 'House Price Prediction Model', 'Sales Analytics Dashboard'],
    outcomes: [
      'Analyze complex datasets using Python & SQL',
      'Build end-to-end data pipelines and visualization reports',
      'Apply machine learning models to solve business problems'
    ]
  },
  {
    id: 'ai-machine-learning',
    title: 'AI & Machine Learning Engineering',
    slug: 'ai-machine-learning',
    level: 'Intermediate to Advanced',
    duration: '14 Weeks (120+ Hours)',
    mode: 'Advanced AI Lab',
    price: '₹9,999',
    originalPrice: '₹18,999',
    rating: 4.98,
    enrolledCount: 290,
    shortDescription: 'Build intelligent AI systems, neural networks, computer vision models, and deep learning algorithms with Scikit-learn, TensorFlow & Keras.',
    badge: 'Flagship',
    technologies: ['Python', 'Scikit-Learn', 'TensorFlow', 'Keras', 'OpenCV', 'Deep Learning'],
    overview: 'Dive deep into supervised and unsupervised machine learning, neural networks, deep learning architectures, feature engineering, and model deployment.',
    topics: [
      'Python AI Ecosystem',
      'Supervised Learning (Regression & Classification)',
      'Unsupervised Learning (Clustering & Dimensionality Reduction)',
      'Model Evaluation & Hyperparameter Tuning',
      'Feature Engineering & Pipelines',
      'Neural Networks & Deep Learning',
      'TensorFlow & Keras Frameworks',
      'Computer Vision Basics with OpenCV',
      'Real-world AI Capstone Projects'
    ],
    curriculum: [
      {
        module: 'Module 1: Classical Machine Learning Algorithms',
        lessons: ['Decision Trees & Random Forests', 'Support Vector Machines (SVM)', 'K-Means Clustering & PCA']
      },
      {
        module: 'Module 2: Model Tuning & Evaluation',
        lessons: ['Cross-Validation', 'Confusion Matrix & ROC-AUC', 'GridSearchCV & RandomSearchCV']
      },
      {
        module: 'Module 3: Deep Learning & Neural Networks',
        lessons: ['Perceptrons & Backpropagation', 'TensorFlow Tensors & Keras Sequential API', 'Convolutional Neural Networks (CNN)']
      },
      {
        module: 'Module 4: AI Model Deployment',
        lessons: ['Saving Models with Joblib/Pickle', 'Building FastAPI/Flask Endpoints', 'Containerizing AI Apps']
      }
    ],
    projects: ['AI Medical Image Classification', 'Real-Time Spam Detection', 'Customer Churn Predictor'],
    outcomes: [
      'Design, train, and evaluate state-of-the-art ML & DL models',
      'Deploy AI models as REST APIs',
      'Master Scikit-Learn, TensorFlow, and Keras'
    ]
  },
  {
    id: 'full-stack-development',
    title: 'Full Stack Web Development',
    slug: 'full-stack-development',
    level: 'Beginner to Professional',
    duration: '16 Weeks (140+ Hours)',
    mode: 'Live Full Stack Studio',
    price: '₹8,999',
    originalPrice: '₹16,999',
    rating: 4.92,
    enrolledCount: 510,
    shortDescription: 'Build modern, responsive full-stack web applications using HTML5, CSS3, JavaScript, React, Node.js, Express.js, and PostgreSQL.',
    badge: 'High Demand',
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'React', 'Node.js', 'Express', 'PostgreSQL', 'Tailwind'],
    overview: 'From crafting slick UI components in React to designing secure backend APIs in Node/Express with PostgreSQL database architecture and session auth.',
    topics: [
      'HTML5, CSS3 & Responsive Design',
      'JavaScript ES6+ Masterclass',
      'React.js Components, State & Hooks',
      'Node.js & Express.js REST APIs',
      'PostgreSQL Database & Relational Design',
      'Authentication (Cookie & Sessions)',
      'Git, GitHub & Cloud Deployment'
    ],
    curriculum: [
      {
        module: 'Module 1: Frontend Foundations (HTML, CSS & JS)',
        lessons: ['Semantic HTML5 & Flexbox/Grid', 'JavaScript ES6+, Promises & Async/Await', 'DOM Manipulation & Fetch API']
      },
      {
        module: 'Module 2: React.js Modern Web Apps',
        lessons: ['JSX & Component Architecture', 'React State (useState, useEffect, useContext)', 'React Router DOM']
      },
      {
        module: 'Module 3: Node.js & Express REST Backend',
        lessons: ['Express Routing & Controllers', 'Middleware & Error Handling', 'Cookie-Based Session Auth']
      },
      {
        module: 'Module 4: Database & Production Deployment',
        lessons: ['PostgreSQL Schema Design & Joins', 'Connecting Node to Postgres', 'Deploying Full Stack Web Apps']
      }
    ],
    projects: ['NOOLBYTES E-Learning Portal', 'E-Commerce Platform', 'Real-Time Task Kanban Board'],
    outcomes: [
      'Build end-to-end full stack web applications',
      'Design RESTful APIs and integrate PostgreSQL databases',
      'Master modern React state management and Tailwind CSS'
    ]
  },
  {
    id: 'sql-database',
    title: 'SQL & Database Engineering',
    slug: 'sql-database',
    level: 'Beginner to Advanced',
    duration: '6 Weeks (45+ Hours)',
    mode: 'Interactive Query Lab',
    price: '₹3,999',
    originalPrice: '₹6,999',
    rating: 4.85,
    enrolledCount: 190,
    shortDescription: 'Master relational database design, complex SQL joins, indexing, stored procedures, triggers, views, and performance optimization in PostgreSQL.',
    badge: 'Essential',
    technologies: ['SQL', 'PostgreSQL', 'Database Design', 'Indexing', 'Stored Procedures'],
    overview: 'Data powers modern applications. Master SQL queries, data modeling, transaction management (ACID), and database performance tuning.',
    topics: [
      'SQL Fundamentals (SELECT, WHERE, ORDER BY)',
      'CRUD Operations & Data Manipulation',
      'Joins (INNER, LEFT, RIGHT, FULL OUTER)',
      'Aggregate Functions & GROUP BY / HAVING',
      'Subqueries & Common Table Expressions (CTEs)',
      'Views, Stored Procedures & Triggers',
      'Transactions, Locks & ACID properties',
      'Database Normalization (1NF to 3NF)'
    ],
    curriculum: [
      {
        module: 'Module 1: Relational Data & SQL Basics',
        lessons: ['Data Types & Table Creation', 'INSERT, UPDATE, DELETE Statements', 'Filtering & Sorting']
      },
      {
        module: 'Module 2: Complex Queries & Joins',
        lessons: ['Multi-table INNER and OUTER Joins', 'Subqueries & Correlated Queries', 'Window Functions (RANK, DENSE_RANK)']
      },
      {
        module: 'Module 3: Advanced DB Engineering',
        lessons: ['Indexes & Execution Plans', 'Stored Functions & Triggers', 'ACID Transactions & Isolation Levels']
      }
    ],
    projects: ['E-Commerce Database Schema', 'Analytics Data Mart', 'Student Grade System'],
    outcomes: [
      'Write optimized SQL queries for high performance',
      'Design normalized relational database schemas',
      'Understand database transactions and triggers'
    ]
  }
];

export const LEARNING_PATHS = [
  {
    id: 'python-developer',
    title: 'Python Developer Path',
    role: 'Python Software Engineer',
    description: 'A step-by-step track taking you from zero coding experience to building backend systems and tools with Python.',
    duration: '5 Months',
    skills: ['Python 3', 'OOP', 'Data Structures', 'SQL', 'Backend APIs', 'Git'],
    technologies: ['Python', 'PostgreSQL', 'REST API', 'Git', 'Linux'],
    roadmap: [
      { step: 1, title: 'Python Basics & Logic', desc: 'Variables, loops, functions, logic building' },
      { step: 2, title: 'Object Oriented Programming', desc: 'Classes, inheritance, encapsulation, patterns' },
      { step: 3, title: 'Data Structures & Algorithms', desc: 'Lists, stacks, queues, hash maps, sorting' },
      { step: 4, title: 'SQL & Database Design', desc: 'PostgreSQL, relational tables, joins, queries' },
      { step: 5, title: 'Backend Development & APIs', desc: 'Building RESTful endpoints & file systems' },
      { step: 6, title: 'Portfolio Projects', desc: 'Build and deploy 3 real-world Python applications' }
    ],
    recommendedCourses: ['python-programming', 'sql-database']
  },
  {
    id: 'ai-engineer',
    title: 'AI & Data Science Engineer Path',
    role: 'Artificial Intelligence / Machine Learning Engineer',
    description: 'Transform data into predictive intelligence and deep neural networks with Python, ML algorithms, and TensorFlow.',
    duration: '6 Months',
    skills: ['Python', 'Data Wrangling', 'Statistics', 'Supervised Learning', 'Deep Learning', 'TensorFlow'],
    technologies: ['Python', 'NumPy', 'Pandas', 'Scikit-Learn', 'TensorFlow', 'Keras', 'OpenCV'],
    roadmap: [
      { step: 1, title: 'Python & Math Foundations', desc: 'Python syntax, linear algebra, statistics' },
      { step: 2, title: 'NumPy & Pandas Analytics', desc: 'Data manipulation, cleaning, EDA' },
      { step: 3, title: 'Data Visualization & SQL', desc: 'Matplotlib, Seaborn, SQL data extraction' },
      { step: 4, title: 'Machine Learning Engineering', desc: 'Scikit-learn models, tuning, evaluation' },
      { step: 5, title: 'Deep Learning & Neural Nets', desc: 'TensorFlow, Keras, CNNs, model deployment' },
      { step: 6, title: 'AI Capstone Projects', desc: 'Deploy image classifier & NLP spam filter' }
    ],
    recommendedCourses: ['data-science', 'ai-machine-learning', 'python-programming']
  },
  {
    id: 'full-stack-developer',
    title: 'Full Stack Web Developer Path',
    role: 'Full Stack React & Node Engineer',
    description: 'Master frontend React interfaces and backend Node.js microservices with PostgreSQL databases.',
    duration: '6 Months',
    skills: ['HTML/CSS', 'JavaScript ES6+', 'React.js', 'Node.js', 'Express.js', 'PostgreSQL', 'Auth'],
    technologies: ['React', 'Node.js', 'Express', 'PostgreSQL', 'Tailwind CSS', 'Git'],
    roadmap: [
      { step: 1, title: 'HTML5, CSS3 & Responsive UI', desc: 'Layouts, Tailwind CSS, modern styling' },
      { step: 2, title: 'JavaScript Mastery', desc: 'Async JS, DOM, Fetch API, ES6+ features' },
      { step: 3, title: 'React Frontend Architecture', desc: 'Components, hooks, router, state management' },
      { step: 4, title: 'Node & Express Backend APIs', desc: 'REST architecture, middleware, controllers' },
      { step: 5, title: 'PostgreSQL Relational DB', desc: 'Schemas, SQL queries, connections' },
      { step: 6, title: 'Full Stack Deployment', desc: 'Session auth, cloud hosting, production build' }
    ],
    recommendedCourses: ['full-stack-development', 'sql-database']
  }
];

export const PROJECTS = [
  {
    id: 'digital-notice-board',
    title: 'Digital Notice Board',
    category: 'Web Development',
    description: 'An interactive web portal for colleges and organizations to publish dynamic announcements and updates in real-time.',
    technologies: ['React', 'Node.js', 'Express', 'PostgreSQL', 'Tailwind CSS'],
    github: 'https://github.com/noolbytes/digital-notice-board',
    demo: 'https://demo.noolbytes.com/notice-board',
    image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'ai-chatbot',
    title: 'AI Customer Support Chatbot',
    category: 'AI & ML',
    description: 'An intelligent NLP-powered chatbot capable of answering student FAQs and guiding learners through course selection.',
    technologies: ['Python', 'TensorFlow', 'FastAPI', 'React', 'Tailwind'],
    github: 'https://github.com/noolbytes/ai-chatbot',
    demo: 'https://demo.noolbytes.com/ai-chatbot',
    image: 'https://images.unsplash.com/photo-1531746790731-6c087fecd65a?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'student-management-system',
    title: 'Student Management System',
    category: 'Software Engineering',
    description: 'A desktop and web system for tracking student enrollment, attendance, grades, and certificate issuance.',
    technologies: ['Python', 'PostgreSQL', 'OOP', 'CustomTkinter'],
    github: 'https://github.com/noolbytes/student-management',
    demo: 'https://demo.noolbytes.com/student-mgmt',
    image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'e-commerce-website',
    title: 'E-Commerce Platform',
    category: 'Full Stack',
    description: 'A modern online store featuring product catalogs, shopping cart, user checkout, and order status dashboard.',
    technologies: ['React', 'Node.js', 'Express', 'PostgreSQL', 'Stripe Integration'],
    github: 'https://github.com/noolbytes/ecommerce-platform',
    demo: 'https://demo.noolbytes.com/ecommerce',
    image: 'https://images.unsplash.com/photo-1556742049-0a67daf64f42?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'house-price-prediction',
    title: 'House Price Prediction Model',
    category: 'Data Science',
    description: 'A machine learning regression pipeline that estimates property values based on location, area, and historical data.',
    technologies: ['Python', 'Pandas', 'Scikit-Learn', 'Matplotlib', 'Streamlit'],
    github: 'https://github.com/noolbytes/house-price-prediction',
    demo: 'https://demo.noolbytes.com/price-prediction',
    image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'spam-detection-system',
    title: 'Email & SMS Spam Detection',
    category: 'AI & ML',
    description: 'A Naive Bayes and Logistic Regression text classification model that filters out spam messages with 98% accuracy.',
    technologies: ['Python', 'NLTK', 'Scikit-Learn', 'Flask'],
    github: 'https://github.com/noolbytes/spam-detection',
    demo: 'https://demo.noolbytes.com/spam-detector',
    image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80'
  }
];

export const EVENTS = [
  {
    id: 'weekly-sunday-python-free-workshop',
    title: 'Weekly Free Python Programming Online Workshop',
    category: 'Free Sunday Workshop',
    isFreeSunday: true,
    price: 'FREE',
    status: 'Upcoming',
    date: 'Every Sunday (Recurring Weekly)',
    time: '10:00 AM - 1:00 PM IST',
    location: 'Live Interactive Online Stream',
    speaker: 'M. DEEPHAN (Lead Instructor & Director)',
    description: 'Weekly free Python live interactive online workshop for beginners and students. Master Python syntax, variables, loops, functions, and logic building from scratch.',
    image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'fullstack-web-workshop',
    title: 'Full Stack React & Node.js Live Online Workshop',
    category: 'Online Workshop',
    isFreeSunday: false,
    price: '₹499',
    status: 'Upcoming',
    date: 'April 05, 2026',
    time: '11:00 AM - 5:00 PM IST',
    location: 'Live Interactive Online Stream',
    speaker: 'K. Vignesh (Senior Full Stack Architect)',
    description: 'Build and deploy a full stack web application from scratch using React, Express, and PostgreSQL in a 1-day intensive live online workshop.',
    image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'datascience-sql-workshop',
    title: 'Data Science & SQL Analytics Live Online Workshop',
    category: 'Online Workshop',
    isFreeSunday: false,
    price: 'Recorded',
    status: 'Past',
    date: 'February 20, 2026',
    time: '2:00 PM - 6:00 PM IST',
    location: 'Live Online Stream (Recording Available)',
    speaker: 'S. Meenakshi (Lead Data Mentor)',
    description: 'Over 450 students joined to learn exploratory data analysis with Pandas, SQL joins, and business intelligence dashboards. Access recording in student portal.',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80'
  }
];

export const BLOG_POSTS = [
  {
    id: 'how-to-start-learning-python',
    title: 'How to Start Learning Python in 2026: A Step-by-Step Roadmap',
    category: 'Python',
    author: 'NOOLBYTES Editorial Team',
    date: 'Feb 24, 2026',
    readTime: '6 min read',
    image: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=800&q=80',
    summary: 'Python continues to dominate programming, AI, and data science. Learn the exact order of topics to master Python effectively from day one.',
    content: `
      Python is one of the most versatile, high-demand programming languages in the tech industry today. Whether your target is Web Development, Data Science, AI, or Automation, starting with Python provides a clean syntax and powerful ecosystem.

      ### 1. Master Core Syntax First
      Don't jump directly into complex frameworks like Django or TensorFlow. First spend 2 weeks understanding fundamental building blocks:
      - Variables and data types (Integers, Strings, Floats, Booleans)
      - Control statements (if-else, loops)
      - Functions and parameter passing

      ### 2. Practice Data Structures
      Learn how Lists, Tuples, Dictionaries, and Sets work under the hood. Practice list comprehensions and dictionary operations.

      ### 3. Move to Object-Oriented Programming (OOP)
      Classes, inheritance, polymorphism, and encapsulation are vital when building real applications.

      ### 4. Build 3 Practical Projects
      - Project 1: Command line Student Management System
      - Project 2: Web scraper using BeautifulSoup
      - Project 3: Automated PDF and file organizer

      Join NOOLBYTES Python Programming course to get step-by-step mentor guidance!
    `
  },
  {
    id: 'python-vs-java',
    title: 'Python vs Java: Which Language Should Beginners Choose?',
    category: 'Programming',
    author: 'K. Vignesh',
    date: 'Feb 18, 2026',
    readTime: '8 min read',
    image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
    summary: 'A detailed breakdown comparing Python and Java in terms of syntax simplicity, performance, career opportunities, and enterprise usage.',
    content: `
      Choosing your first programming language can feel overwhelming. Python offers concise syntax and rapid prototyping, while Java delivers strong static typing and enterprise scalability.

      ### Key Differences
      1. **Syntax**: Python requires fewer lines of code. Java is explicit and type-safe.
      2. **Use Cases**: Python dominates Data Science, AI, and scripting. Java dominates Enterprise Backend systems and Android development.
      3. **Performance**: Java compiles to JVM bytecode and generally runs faster for large parallel tasks.

      ### Conclusion
      If you want to enter AI or Data Analytics fast, choose **Python**. If you aim for corporate enterprise backend development, **Java** is a stellar choice.
    `
  },
  {
    id: 'what-is-machine-learning',
    title: 'What is Machine Learning? An Intuitive Guide for Beginners',
    category: 'AI',
    author: 'Dr. A. Rajesh',
    date: 'Feb 12, 2026',
    readTime: '7 min read',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
    summary: 'Explore how computers learn from data without explicit programming, covering Supervised, Unsupervised, and Deep Learning.',
    content: `
      Machine Learning (ML) is a subset of Artificial Intelligence that allows computer algorithms to recognize patterns in historical data and make predictions on new data.

      ### Three Main Branches of ML
      - **Supervised Learning**: Training models on labeled datasets (e.g. predicting house prices or spam detection).
      - **Unsupervised Learning**: Finding hidden patterns in unlabeled data (e.g. customer segmentation with K-Means).
      - **Reinforcement Learning**: Learning optimal actions through rewards and penalties (e.g. chess engines, robotics).
    `
  }
];

export const TESTIMONIALS = [
  {
    id: 1,
    name: 'Arun Kumar',
    role: 'Student Learner',
    course: 'Python & AI Course',
    rating: 5,
    verified: true,
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    testimonial: 'The concepts were explained very clearly, and the practical sessions helped me understand how to apply what I learned in real projects.'
  },
  {
    id: 2,
    name: 'Priya S',
    role: 'Student Learner',
    course: 'Full Stack Development',
    rating: 5,
    verified: true,
    photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    testimonial: 'Noolbytes made programming much easier to understand. The teaching was practical, interactive, and beginner-friendly.'
  },
  {
    id: 3,
    name: 'Rahul M',
    role: 'Student Learner',
    course: 'Data Science & AI',
    rating: 5,
    verified: true,
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    testimonial: 'I really liked the way every concept was connected with real-world examples. The project-based learning gave me more confidence.'
  },
  {
    id: 4,
    name: 'Kavitha R',
    role: 'Engineering Student',
    course: 'Java & SQL Masterclass',
    rating: 5,
    verified: true,
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    testimonial: 'Hands-on assignments, mentor support, and verifiable certificates made all the difference in my learning journey.'
  },
  {
    id: 5,
    name: 'Suresh V',
    role: 'Tech Aspirant',
    course: 'AI Engineering',
    rating: 5,
    verified: true,
    photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
    testimonial: 'The weekly Sunday free workshops and practical GitHub projects helped me build a portfolio I am truly proud of.'
  }
];

export const CERTIFICATES = [
  {
    certificateId: 'NB-2026-00125',
    studentName: 'Priya Sundaram',
    courseName: 'Full Stack Web Development',
    issueDate: 'January 15, 2026',
    duration: '16 Weeks (140 Hours)',
    status: 'Verified',
    issuer: 'NOOLBYTES Technology & Learning Platform',
    grade: 'Excellence (Distinction)'
  },
  {
    certificateId: 'NB-2026-00188',
    studentName: 'Karthik Subramanian',
    courseName: 'AI & Machine Learning Engineering',
    issueDate: 'February 20, 2026',
    duration: '14 Weeks (120 Hours)',
    status: 'Verified',
    issuer: 'NOOLBYTES Technology & Learning Platform',
    grade: 'Excellence'
  }
];

export const CAREERS = [
  {
    id: 'python-trainer',
    title: 'Python & Data Structures Instructor',
    department: 'Education',
    type: 'Full-time / Part-time',
    location: 'Hybrid / Remote',
    experience: '1-3 Years',
    description: 'We are seeking an enthusiastic Python instructor to deliver hands-on live training, mentor students, and review practical coding assignments.',
    requirements: ['Strong mastery of Python 3, OOP, and Data Structures', 'Passionate about teaching and mentoring students', 'Good communication skills in English & Tamil']
  },
  {
    id: 'ai-mentor',
    title: 'AI & Machine Learning Mentor',
    department: 'Technology',
    type: 'Part-time',
    location: 'Remote',
    experience: '2+ Years',
    description: 'Guide learners through hands-on Scikit-Learn, TensorFlow, and Deep Learning capstone projects.',
    requirements: ['Hands-on ML model training experience', 'Proficiency in NumPy, Pandas, Scikit-Learn, TensorFlow', 'Experience conducting live workshops']
  },
  {
    id: 'web-dev-trainer',
    title: 'Full Stack Web Development Trainer',
    department: 'Education',
    type: 'Full-time',
    location: 'On-site / Hybrid',
    experience: '2+ Years',
    description: 'Train students in modern React.js, Node.js, Express, PostgreSQL, and REST API development.',
    requirements: ['Solid experience in React, Node, SQL', 'Ability to lead college workshops & hackathons', 'Git & Cloud deployment knowledge']
  }
];

export const FAQS = [
  {
    question: 'Who can join NOOLBYTES courses?',
    answer: 'Anyone with an interest in technology! College students, engineering graduates, working professionals looking to upskill, or beginners with zero prior experience can join.'
  },
  {
    question: 'Do I need previous programming experience?',
    answer: 'No! Our courses are structured starting from absolute fundamentals before progressing step-by-step toward advanced projects.'
  },
  {
    question: 'Are classes online or offline?',
    answer: 'We offer flexible learning modes: Live interactive online classes with recorded sessions, plus on-campus college workshops and offline bootcamps.'
  },
  {
    question: 'Will I receive a verified certificate?',
    answer: 'Yes! Upon successful completion of course projects and assignments, you will receive an official NOOLBYTES certificate with a unique Certificate ID that can be publicly verified on our portal.'
  },
  {
    question: 'Are real-world projects included in the curriculum?',
    answer: 'Absolutely! Every course features 3+ hands-on projects designed to build your GitHub portfolio and demonstrate real technical skills to recruiters.'
  },
  {
    question: 'Do you provide college workshops and corporate training?',
    answer: 'Yes! We conduct technical workshops, faculty development programs, hackathons, and customized corporate upskilling sessions for organizations.'
  }
];

export const STATS = [
  { label: 'Students Trained', value: '500+', key: 'totalStudents' },
  { label: 'Projects Built', value: '50+', key: 'totalProjects' },
  { label: 'Workshops Conducted', value: '20+', key: 'totalWorkshops' },
  { label: 'Satisfaction Rate', value: '95%', key: 'satisfaction' }
];
