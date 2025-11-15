const mongoose = require("mongoose");
require("dotenv").config();

const MCQ = require("../models/mcq.model");
const CodingQuestion = require("../models/codingQuestion.model");

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/hackathon", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

async function seedQuestions() {
  try {
    console.log("Starting seed...");

    // Clear existing round1 questions (optional)
    // await MCQ.deleteMany({ round: "round1" });
    // await CodingQuestion.deleteMany({ round: "round1" });

    // ===== Sample MCQs for Round 1 =====
    const mcqs = [
      {
        round: "round1",
        questionNumber: 1,
        question: "What is the time complexity of binary search?",
        options: [
          { id: "A", text: "O(n)" },
          { id: "B", text: "O(log n)" },
          { id: "C", text: "O(n log n)" },
          { id: "D", text: "O(1)" },
        ],
        correctAnswer: "B",
        marks: 1,
        difficulty: "easy",
      },
      {
        round: "round1",
        questionNumber: 2,
        question: "Which of the following is NOT a primitive data type in JavaScript?",
        options: [
          { id: "A", text: "String" },
          { id: "B", text: "Number" },
          { id: "C", text: "Array" },
          { id: "D", text: "Boolean" },
        ],
        correctAnswer: "C",
        marks: 1,
        difficulty: "easy",
      },
      {
        round: "round1",
        questionNumber: 3,
        question: "What is the space complexity of merge sort?",
        options: [
          { id: "A", text: "O(1)" },
          { id: "B", text: "O(log n)" },
          { id: "C", text: "O(n)" },
          { id: "D", text: "O(n²)" },
        ],
        correctAnswer: "C",
        marks: 1,
        difficulty: "medium",
      },
      {
        round: "round1",
        questionNumber: 4,
        question: "In a min heap, which property is satisfied?",
        options: [
          { id: "A", text: "Parent < Children" },
          { id: "B", text: "Parent > Children" },
          { id: "C", text: "Parent = Children" },
          { id: "D", text: "No specific order" },
        ],
        correctAnswer: "A",
        marks: 1,
        difficulty: "medium",
      },
      {
        round: "round1",
        questionNumber: 5,
        question: "What does DFS stand for?",
        options: [
          { id: "A", text: "Direct File System" },
          { id: "B", text: "Depth First Search" },
          { id: "C", text: "Dynamic Function Stack" },
          { id: "D", text: "Distributed File Server" },
        ],
        correctAnswer: "B",
        marks: 1,
        difficulty: "easy",
      },
    ];

    // Insert MCQs
    const createdMCQs = await MCQ.insertMany(mcqs);
    console.log(`✓ Created ${createdMCQs.length} MCQs`);

    // ===== Coding Questions for Round 1 =====
    const codingQuestions = [
      {
        round: "round1",
        questionNumber: 1,
        title: "Find All Pairs With Given Sum",
        description: `Given an array arr[] and a target value, the task is to find all possible indices (i, j) of pairs (arr[i], arr[j]) whose sum is equal to target and i != j. We can return pairs in any order, but all the returned pairs should be internally sorted, that is for any pair(i, j), i should be less than j.

Examples:
- Input: arr[] = {10, 20, 30, 20, 10, 30}, target = 50
  Output: {{1, 2}, {1, 5}, {2, 3}, {3, 5}}
  
- Input: arr[] = {10, 20, 30, 20, 10, 30}, target = 80
  Output: { }
  Explanation: No pairs have sum = 80.

Approach: You can use hashing to achieve O(n) time complexity.`,
        examples: [
          {
            input: "arr = [10, 20, 30, 20, 10, 30], target = 50",
            output: "[[1, 2], [1, 5], [2, 3], [3, 5]]",
            explanation:
              "All pairs with sum = 50 are: arr[1] + arr[2] = 20 + 30, arr[1] + arr[5] = 20 + 30, arr[2] + arr[3] = 30 + 20, arr[3] + arr[5] = 20 + 30",
          },
          {
            input: "arr = [10, 20, 30, 20, 10, 30], target = 80",
            output: "[]",
            explanation: "No pairs with sum = 80",
          },
        ],
        testCases: [
          {
            input: "arr = [10, 20, 30, 20, 10, 30], target = 50",
            expectedOutput: "[[1, 2], [1, 5], [2, 3], [3, 5]]",
            isHidden: false,
          },
          {
            input: "arr = [10, 20, 30, 20, 10, 30], target = 80",
            expectedOutput: "[]",
            isHidden: false,
          },
          {
            input: "arr = [1, 5, 7, -1, 5], target = 6",
            expectedOutput: "[[0, 2], [1, 4]]",
            isHidden: true,
          },
          {
            input: "arr = [2, 3, 4], target = 7",
            expectedOutput: "[[1, 2]]",
            isHidden: true,
          },
        ],
        marks: 10,
        difficulty: "medium",
        timeLimit: 60,
        memoryLimit: 256,
        languages: ["javascript", "python", "java", "cpp"],
      },
      {
        round: "round1",
        questionNumber: 2,
        title: "Detect Cycle in an Undirected Graph",
        description: `Given an adjacency list adj[][] representing an undirected graph, determine whether the graph contains a cycle/loop or not.

A cycle is a path that starts and ends at the same vertex without repeating any edge.

Examples:
- Input: adj[][] = [[1, 2], [0, 2], [0, 1, 3], [2]]
  Output: true
  Explanation: There is a cycle 0 → 2 → 1 → 0

- Input: adj[][] = [[1], [0, 2], [1, 3], [2]]
  Output: false
  Explanation: There is no cycle in the given graph.

Approach: Use Depth First Search (DFS) to detect cycles. Keep track of the parent node to avoid considering the edge back to the parent as a cycle.`,
        examples: [
          {
            input: "adj = [[1, 2], [0, 2], [0, 1, 3], [2]]",
            output: "true",
            explanation: "There is a cycle: 0 → 2 → 1 → 0",
          },
          {
            input: "adj = [[1], [0, 2], [1, 3], [2]]",
            output: "false",
            explanation: "There is no cycle in the graph",
          },
        ],
        testCases: [
          {
            input: "adj = [[1, 2], [0, 2], [0, 1, 3], [2]]",
            expectedOutput: "true",
            isHidden: false,
          },
          {
            input: "adj = [[1], [0, 2], [1, 3], [2]]",
            expectedOutput: "false",
            isHidden: false,
          },
          {
            input: "adj = [[1], [0]]",
            expectedOutput: "false",
            isHidden: true,
          },
          {
            input: "adj = [[1, 2], [0], [0, 3], [2]]",
            expectedOutput: "false",
            isHidden: true,
          },
        ],
        marks: 10,
        difficulty: "medium",
        timeLimit: 60,
        memoryLimit: 256,
        languages: ["javascript", "python", "java", "cpp"],
      },
    ];

    // Insert Coding Questions
    const createdCQ = await CodingQuestion.insertMany(codingQuestions);
    console.log(`✓ Created ${createdCQ.length} Coding Questions for Round 1`);

    // ===== Sample MCQs for Round 2 =====
    const mcqs2 = [
      {
        round: "round2",
        questionNumber: 1,
        question: "What is the time complexity of quicksort in the worst case?",
        options: [
          { id: "A", text: "O(n)" },
          { id: "B", text: "O(n log n)" },
          { id: "C", text: "O(n²)" },
          { id: "D", text: "O(2^n)" },
        ],
        correctAnswer: "C",
        marks: 1,
        difficulty: "medium",
      },
      {
        round: "round2",
        questionNumber: 2,
        question: "In a max heap, which property is satisfied?",
        options: [
          { id: "A", text: "Parent < Children" },
          { id: "B", text: "Parent > Children" },
          { id: "C", text: "Parent = Children" },
          { id: "D", text: "No specific order" },
        ],
        correctAnswer: "B",
        marks: 1,
        difficulty: "medium",
      },
      {
        round: "round2",
        questionNumber: 3,
        question: "What does BFS stand for?",
        options: [
          { id: "A", text: "Binary First Search" },
          { id: "B", text: "Breadth First Search" },
          { id: "C", text: "Best First Search" },
          { id: "D", text: "Bidirectional File System" },
        ],
        correctAnswer: "B",
        marks: 1,
        difficulty: "easy",
      },
      {
        round: "round2",
        questionNumber: 4,
        question: "What is the time complexity of linear search?",
        options: [
          { id: "A", text: "O(1)" },
          { id: "B", text: "O(log n)" },
          { id: "C", text: "O(n)" },
          { id: "D", text: "O(n²)" },
        ],
        correctAnswer: "C",
        marks: 1,
        difficulty: "easy",
      },
      {
        round: "round2",
        questionNumber: 5,
        question: "Which sorting algorithm has the best average-case time complexity?",
        options: [
          { id: "A", text: "Bubble Sort" },
          { id: "B", text: "Insertion Sort" },
          { id: "C", text: "Merge Sort" },
          { id: "D", text: "Selection Sort" },
        ],
        correctAnswer: "C",
        marks: 1,
        difficulty: "medium",
      },
    ];

    // Insert Round 2 MCQs
    const createdMCQs2 = await MCQ.insertMany(mcqs2);
    console.log(`✓ Created ${createdMCQs2.length} MCQs for Round 2`);

    // ===== Coding Questions for Round 2 =====
    const codingQuestions2 = [
      {
        round: "round2",
        questionNumber: 1,
        title: "Longest Substring Without Repeating Characters",
        description: `Given a string s, find the length of the longest substring without repeating characters.

Examples:
- Input: s = "abcabcbb"
  Output: 3
  Explanation: The longest substring without repeating characters is "abc" with length 3.

- Input: s = "bbbbb"
  Output: 1
  Explanation: The longest substring without repeating characters is "b" with length 1.

- Input: s = "pwwkew"
  Output: 3
  Explanation: The longest substring without repeating characters is "wke" with length 3.

Approach: Use a sliding window with a hash map to track character positions.`,
        examples: [
          {
            input: 's = "abcabcbb"',
            output: "3",
            explanation: 'The longest substring is "abc"',
          },
          {
            input: 's = "bbbbb"',
            output: "1",
            explanation: 'The longest substring is "b"',
          },
          {
            input: 's = "pwwkew"',
            output: "3",
            explanation: 'The longest substring is "wke"',
          },
        ],
        testCases: [
          {
            input: 's = "abcabcbb"',
            expectedOutput: "3",
            isHidden: false,
          },
          {
            input: 's = "bbbbb"',
            expectedOutput: "1",
            isHidden: false,
          },
          {
            input: 's = "pwwkew"',
            expectedOutput: "3",
            isHidden: false,
          },
          {
            input: 's = "au"',
            expectedOutput: "2",
            isHidden: true,
          },
          {
            input: 's = "dvdf"',
            expectedOutput: "3",
            isHidden: true,
          },
        ],
        marks: 15,
        difficulty: "medium",
        timeLimit: 60,
        memoryLimit: 256,
        languages: ["javascript", "python", "java", "cpp"],
      },
      {
        round: "round2",
        questionNumber: 2,
        title: "Reverse a Linked List",
        description: `Given the head of a singly linked list, reverse the list, and return the reversed list.

Examples:
- Input: head = [1,2,3,4,5]
  Output: [5,4,3,2,1]

- Input: head = [1,2]
  Output: [2,1]

- Input: head = []
  Output: []

Approach: Use three pointers (prev, current, next) to reverse the links.`,
        examples: [
          {
            input: "head = [1,2,3,4,5]",
            output: "[5,4,3,2,1]",
            explanation: "The linked list is reversed",
          },
          {
            input: "head = [1,2]",
            output: "[2,1]",
            explanation: "Two node list is reversed",
          },
          {
            input: "head = []",
            output: "[]",
            explanation: "Empty list remains empty",
          },
        ],
        testCases: [
          {
            input: "head = [1,2,3,4,5]",
            expectedOutput: "[5,4,3,2,1]",
            isHidden: false,
          },
          {
            input: "head = [1,2]",
            expectedOutput: "[2,1]",
            isHidden: false,
          },
          {
            input: "head = []",
            expectedOutput: "[]",
            isHidden: false,
          },
          {
            input: "head = [1]",
            expectedOutput: "[1]",
            isHidden: true,
          },
        ],
        marks: 15,
        difficulty: "medium",
        timeLimit: 60,
        memoryLimit: 256,
        languages: ["javascript", "python", "java", "cpp"],
      },
    ];

    // Insert Round 2 Coding Questions
    const createdCQ2 = await CodingQuestion.insertMany(codingQuestions2);
    console.log(`✓ Created ${createdCQ2.length} Coding Questions for Round 2`);

    console.log("✓ Seed completed successfully!");
    process.exit(0);
  } catch (err) {
    console.error("Error during seed:", err);
    process.exit(1);
  }
}

seedQuestions();
