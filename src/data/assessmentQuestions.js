// 15 Multiple Choice Questions per Track (Python, Java, Data Science, AI/ML, Full Stack, SQL)

export const TRACK_BASE_PRICES = {
  'python': 4999,
  'python-programming': 4999,
  'java': 5499,
  'java-programming': 5499,
  'datascience': 8999,
  'data-science': 8999,
  'data-science-masterclass': 8999,
  'aiml': 11999,
  'ai-machine-learning': 11999,
  'ai-machine-learning-engineering': 11999,
  'fullstack': 9999,
  'full-stack-development': 9999,
  'full-stack-web-development': 9999,
  'sql': 3999,
  'sql-database': 3999,
  'sql-database-engineering': 3999
};

export const ASSESSMENT_QUESTIONS = {
  // 1. Python Programming Track
  python: [
    { id: 1, question: "What is the output of `print(type([]))` in Python 3?", options: ["<class 'tuple'>", "<class 'list'>", "<class 'set'>", "<class 'array'>"], correct: 1 },
    { id: 2, question: "Which of the following data types is immutable in Python?", options: ["List", "Dictionary", "Tuple", "Set"], correct: 2 },
    { id: 3, question: "What does the `pass` statement do in Python?", options: ["Exits a loop immediately", "Acts as a null placeholder statement", "Passes control to main thread", "Skips next iteration"], correct: 1 },
    { id: 4, question: "What is the correct syntax to create a function in Python?", options: ["function myFunc():", "def myFunc():", "create myFunc():", "func myFunc():"], correct: 1 },
    { id: 5, question: "What will `len({'a': 1, 'b': 2, 'a': 3})` return?", options: ["3", "2", "1", "TypeError"], correct: 1 },
    { id: 6, question: "Which built-in module in Python is used for regular expressions?", options: ["regex", "pyregex", "re", "string"], correct: 2 },
    { id: 7, question: "What is the output of `3 * '2'` in Python?", options: ["6", "'222'", "TypeError", "'6'"], correct: 1 },
    { id: 8, question: "How do you open a file for writing in binary mode in Python?", options: ["open('file.bin', 'w')", "open('file.bin', 'wb')", "open('file.bin', 'rw')", "open('file.bin', 'b')"], correct: 1 },
    { id: 9, question: "Which keyword is used to handle exceptions in Python?", options: ["catch", "except", "try-catch", "error"], correct: 1 },
    { id: 10, question: "What is list comprehension syntax in Python?", options: ["[x for x in iterable]", "{x : x in iterable}", "list(for x in iterable)", "[for x in iterable: x]"], correct: 0 },
    { id: 11, question: "What is the result of `bool([])`?", options: ["True", "False", "None", "ValueError"], correct: 1 },
    { id: 12, question: "Which method is used to remove leading and trailing whitespaces from a string?", options: ["trim()", "strip()", "clean()", "replace()"], correct: 1 },
    { id: 13, question: "What does `*args` allow a function to do?", options: ["Accept keyword arguments", "Accept variable number of positional arguments", "Return multiple values", "Multiply arguments"], correct: 1 },
    { id: 14, question: "Which operator is used for integer floor division in Python?", options: ["/", "//", "%", "^"], correct: 1 },
    { id: 15, question: "In Object-Oriented Python, what is `__init__`?", options: ["A static method", "The class constructor initializer", "A destructor", "A module importer"], correct: 1 }
  ],

  // 2. Java Programming Track
  java: [
    { id: 1, question: "Which keyword is used to prevent method overriding in Java?", options: ["static", "final", "abstract", "const"], correct: 1 },
    { id: 2, question: "What is the size of `int` primitive data type in Java?", options: ["16 bits", "32 bits", "64 bits", "8 bits"], correct: 1 },
    { id: 3, question: "What is the default value of an uninitialized Object reference in Java?", options: ["0", "null", "undefined", "empty"], correct: 1 },
    { id: 4, question: "Which collection interface in Java does NOT allow duplicate elements?", options: ["List", "Set", "Queue", "ArrayList"], correct: 1 },
    { id: 5, question: "What does JVM stand for?", options: ["Java Variable Machine", "Java Virtual Machine", "Java Verified Method", "Java Vector Module"], correct: 1 },
    { id: 6, question: "Which keyword is used by a class to inherit an interface in Java?", options: ["extends", "implements", "inherits", "using"], correct: 1 },
    { id: 7, question: "What is the output of `String s = \"A\" + 1 + 2;` in Java?", options: ["A3", "A12", "Compilation Error", "A"], correct: 1 },
    { id: 8, question: "Which exception is thrown when dividing an integer by zero in Java?", options: ["ArithmeticException", "NullPointerException", "IllegalArgumentException", "ZeroDivisionError"], correct: 0 },
    { id: 9, question: "What is the purpose of `super` keyword in Java?", options: ["Refers to static context", "Refers to immediate parent class object", "Creates super global variable", "Calls child constructor"], correct: 1 },
    { id: 10, question: "Which method is the entry point for any Java application?", options: ["public static void start(String[] args)", "public static void main(String[] args)", "public void main(String args)", "static void run()"], correct: 1 },
    { id: 11, question: "What is string immutability in Java?", options: ["String length cannot change", "String objects cannot be modified once created", "String cannot be passed to methods", "String references cannot change"], correct: 1 },
    { id: 12, question: "Which access modifier gives visibility only within the same class?", options: ["public", "protected", "default", "private"], correct: 3 },
    { id: 13, question: "What is the result of `5 / 2` in Java integer arithmetic?", options: ["2.5", "2", "3", "Error"], correct: 1 },
    { id: 14, question: "Which package is automatically imported in every Java program?", options: ["java.util", "java.io", "java.lang", "java.net"], correct: 2 },
    { id: 15, question: "What is method overloading in Java?", options: ["Methods with same name but different parameter lists", "Methods with same name and same parameters in child class", "Calling a method repeatedly", "Overloading memory heap"], correct: 0 }
  ],

  // 3. Data Science Masterclass Track
  datascience: [
    { id: 1, question: "Which Python library is primarily used for multi-dimensional array operations?", options: ["Pandas", "NumPy", "Matplotlib", "Seaborn"], correct: 1 },
    { id: 2, question: "What does Pandas `DataFrame.dropna()` do?", options: ["Drops columns with zeros", "Removes missing/NaN values", "Fills missing values with mean", "Deletes empty strings"], correct: 1 },
    { id: 3, question: "Which statistical metric measures the central tendency of a dataset?", options: ["Variance", "Standard Deviation", "Mean / Median", "Correlation"], correct: 2 },
    { id: 4, question: "In Seaborn, which plot is best for visualizing correlation matrices?", options: ["Barplot", "Heatmap", "Boxplot", "Scatterplot"], correct: 1 },
    { id: 5, question: "What is the main purpose of Exploratory Data Analysis (EDA)?", options: ["Deploying ML API", "Understanding data distributions & patterns before modeling", "Writing SQL database schema", "Compiling C++ code"], correct: 1 },
    { id: 6, question: "Which method in Pandas is used to group data by column values?", options: ["aggregate()", "groupby()", "pivot()", "cluster()"], correct: 1 },
    { id: 7, question: "What range do Pearson correlation coefficient values fall between?", options: ["0 to 1", "-1 to +1", "-100 to +100", "0 to 100"], correct: 1 },
    { id: 8, question: "Which function in Scikit-Learn splits data into training and test sets?", options: ["split_dataset()", "train_test_split()", "partition()", "kfold_split()"], correct: 1 },
    { id: 9, question: "What does IQR stand for in outlier detection?", options: ["Interquartile Range", "Internal Quality Ratio", "Index Quantile Result", "Integrated Outlier Range"], correct: 0 },
    { id: 10, question: "Which chart is ideal for showing frequency distribution of a continuous variable?", options: ["Pie Chart", "Histogram", "Line Chart", "Donut Chart"], correct: 1 },
    { id: 11, question: "What is p-value in statistical hypothesis testing?", options: ["Probability of observing results under null hypothesis", "Percentage of accuracy", "Parameter value", "Prediction score"], correct: 0 },
    { id: 12, question: "Which command merges two DataFrames based on a shared key in Pandas?", options: ["concat()", "pd.merge()", "join_all()", "combine()"], correct: 1 },
    { id: 13, question: "What is feature scaling?", options: ["Removing features", "Normalizing or standardizing numerical features to a uniform range", "Counting features", "Renaming columns"], correct: 1 },
    { id: 14, question: "Which metric evaluates classification models when classes are highly imbalanced?", options: ["Accuracy alone", "F1-Score / ROC-AUC", "Mean Squared Error", "R-Squared"], correct: 1 },
    { id: 15, question: "What is the difference between supervised and unsupervised learning?", options: ["Supervised has labeled target output; unsupervised does not", "Unsupervised uses more data", "Supervised requires GPUs", "There is no difference"], correct: 0 }
  ],

  // 4. AI & Machine Learning Engineering Track
  aiml: [
    { id: 1, question: "Which algorithm is a classic supervised classification method based on decision trees?", options: ["K-Means", "Random Forest", "PCA", "DBSCAN"], correct: 1 },
    { id: 2, question: "What is overfitting in Machine Learning?", options: ["Model performs well on training data but poorly on test data", "Model performs poorly on both training and test data", "Model runs too slowly", "Model has zero parameters"], correct: 0 },
    { id: 3, question: "What activation function outputs values strictly between 0 and 1?", options: ["ReLU", "Sigmoid", "Softmax", "Tanh"], correct: 1 },
    { id: 4, question: "Which gradient descent optimizer dynamically adapts learning rates for each parameter?", options: ["SGD", "Adam", "Batch GD", "Newton Method"], correct: 1 },
    { id: 5, question: "What is the main purpose of Convolutional Neural Networks (CNNs)?", options: ["Tabular data sorting", "Image and spatial grid processing", "Audio generation only", "Database querying"], correct: 1 },
    { id: 6, question: "What loss function is commonly used for binary classification models?", options: ["Mean Squared Error", "Binary Cross-Entropy", "Categorical Hinge Loss", "Huber Loss"], correct: 1 },
    { id: 7, question: "What does PCA (Principal Component Analysis) accomplish?", options: ["Feature selection by name", "Dimensionality reduction", "Text generation", "Hyperparameter tuning"], correct: 1 },
    { id: 8, question: "Which layer in a deep learning model helps prevent overfitting by randomly zeroing activations?", options: ["Dense layer", "Dropout layer", "Flatten layer", "BatchNormalization"], correct: 1 },
    { id: 9, question: "What architecture underpins ChatGPT and modern LLMs?", options: ["RNN", "Transformer", "LSTM", "SVM"], correct: 1 },
    { id: 10, question: "What is hyperparameter tuning?", options: ["Training weights via backpropagation", "Optimizing external parameters (e.g. learning rate, batch size) before training", "Formatting input dataset", "Deploying model"], correct: 1 },
    { id: 11, question: "What metric measures regression error in original target units?", options: ["RMSE (Root Mean Squared Error)", "Log Loss", "Confusion Matrix", "Precision"], correct: 0 },
    { id: 12, question: "What is the purpose of Softmax activation function in multi-class classification?", options: ["Normalizes raw logits into a probability distribution summing to 1", "Converts negative values to 0", "Differentiates vectors", "Clips outliers"], correct: 0 },
    { id: 13, question: "What is Transfer Learning in Deep Learning?", options: ["Copying dataset files", "Reusing a pre-trained model on a new related task", "Transferring code between Python versions", "Sharing GPUs"], correct: 1 },
    { id: 14, question: "Which open-source framework is developed by Google for deep learning?", options: ["PyTorch", "TensorFlow", "Scikit-Learn", "Caffe"], correct: 1 },
    { id: 15, question: "What is vanishing gradient problem in deep networks?", options: ["Gradients become too large", "Gradients approach zero during backpropagation, stopping weight updates", "Weights vanish from memory", "GPUs run out of VRAM"], correct: 1 }
  ],

  // 5. Full Stack Web Development Track
  fullstack: [
    { id: 1, question: "What does HTML stand for?", options: ["Hyper Text Markup Language", "High Tech Modern Language", "Hyperlink Textual Language", "Home Tool Markup Language"], correct: 0 },
    { id: 2, question: "Which Hook in React is used for managing side-effects?", options: ["useState", "useEffect", "useContext", "useReducer"], correct: 1 },
    { id: 3, question: "What is the default port for HTTP web servers?", options: ["443", "80", "8080", "3000"], correct: 1 },
    { id: 4, question: "Which CSS box-sizing property includes padding and border in element total width?", options: ["content-box", "border-box", "padding-box", "flex-box"], correct: 1 },
    { id: 5, question: "What is the purpose of `npm` in Node.js development?", options: ["Node Program Manager", "Node Package Manager", "Network Protocol Manager", "New Project Module"], correct: 1 },
    { id: 6, question: "Which HTTP status code represents successful request 'OK'?", options: ["200", "201", "404", "500"], correct: 0 },
    { id: 7, question: "What does REST stand for in web API architecture?", options: ["Representational State Transfer", "Remote Execution Service System", "Realtime Endpoint Server Technology", "Reliable Socket Transmission"], correct: 0 },
    { id: 8, question: "Which JavaScript keyword declares a block-scoped reassignable variable?", options: ["var", "let", "const", "static"], correct: 1 },
    { id: 9, question: "What is the purpose of Git `commit` command?", options: ["Uploads code to GitHub", "Saves staged changes to local repository history", "Downloads remote branches", "Merges pull requests"], correct: 1 },
    { id: 10, question: "Which database type is MongoDB?", options: ["Relational SQL", "NoSQL Document Store", "Graph Database", "In-memory Key-Value"], correct: 1 },
    { id: 11, question: "What is CORS in web security?", options: ["Cross-Origin Resource Sharing", "Central Operation Routing Server", "Client-side Object Request System", "Cookie Security Standard"], correct: 0 },
    { id: 12, question: "In Express.js, what is middleware?", options: ["Database ORM", "Functions executed during request-response cycle", "HTML template renderer", "CSS preprocessor"], correct: 1 },
    { id: 13, question: "Which CSS layout module is best for 1-dimensional flex layouts?", options: ["Grid", "Flexbox", "Float", "Position Absolute"], correct: 1 },
    { id: 14, question: "What does JWT stand for in web authentication?", options: ["Java Web Token", "JSON Web Token", "JavaScript Transfer Protocol", "Joint Web Technology"], correct: 1 },
    { id: 15, question: "What is Virtual DOM in React?", options: ["Direct copy of browser DOM", "In-memory lightweight JS representation of real DOM", "Server-side rendering engine", "Database caching system"], correct: 1 }
  ],

  // 6. SQL & Database Engineering Track
  sql: [
    { id: 1, question: "Which SQL clause is used to filter records after aggregation with GROUP BY?", options: ["WHERE", "ORDER BY", "HAVING", "LIMIT"], correct: 2 },
    { id: 2, question: "Which SQL constraint ensures unique values in a column and disallows NULL?", options: ["FOREIGN KEY", "PRIMARY KEY", "CHECK", "DEFAULT"], correct: 1 },
    { id: 3, question: "Which SQL keyword is used to sort the result set?", options: ["SORT BY", "ORDER BY", "GROUP BY", "ARRANGE BY"], correct: 1 },
    { id: 4, question: "What type of JOIN returns all records when there is a match in either left or right table?", options: ["INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL OUTER JOIN"], correct: 3 },
    { id: 5, question: "Which SQL command is used to delete all rows from a table without logging individual row deletions?", options: ["DELETE", "DROP", "TRUNCATE", "REMOVE"], correct: 2 },
    { id: 6, question: "Which SQL command modifies existing records in a table?", options: ["CHANGE", "UPDATE", "MODIFY", "ALTER"], correct: 1 },
    { id: 7, question: "What does ACID stand for in relational database transactions?", options: ["Atomicity, Consistency, Isolation, Durability", "Access, Control, Index, Data", "Automated, Concurrent, Integrated, Distributed", "Array, Column, Index, Directory"], correct: 0 },
    { id: 8, question: "Which aggregate function calculates the total sum of numerical values in a column?", options: ["TOTAL()", "SUM()", "ADD()", "COUNT()"], correct: 1 },
    { id: 9, question: "Which statement is used to remove a table schema completely from a database?", options: ["DELETE TABLE", "DROP TABLE", "REMOVE TABLE", "TRUNCATE TABLE"], correct: 1 },
    { id: 10, question: "What is a Foreign Key in relational databases?", options: ["A key from another country", "A column referencing Primary Key of another table", "An encrypted secret key", "A temporary table index"], correct: 1 },
    { id: 11, question: "Which SQL clause restricts rows before GROUP BY aggregation?", options: ["HAVING", "WHERE", "ORDER BY", "FILTER"], correct: 1 },
    { id: 12, question: "What is the purpose of database indexing?", options: ["Enforces password security", "Speeds up data retrieval queries", "Compresses database storage", "Duplicates database tables"], correct: 1 },
    { id: 13, question: "Which wildcard character represents zero or more characters in SQL `LIKE` operator?", options: ["%", "_", "*", "?"], correct: 0 },
    { id: 14, question: "What does `COUNT(*)` return in SQL?", options: ["Number of non-null columns", "Total number of rows in result set", "Sum of values", "Average count"], correct: 1 },
    { id: 15, question: "Which SQL transaction control command saves changes permanently?", options: ["ROLLBACK", "COMMIT", "SAVEPOINT", "CHECKPOINT"], correct: 1 }
  ]
};
