# Round 1 Coding Problems

## Problem 1: Find All Pairs With Given Sum

### Problem Statement

Given an array `arr[]` and a target value, the task is to find all possible indices `(i, j)` of pairs `(arr[i], arr[j])` whose sum is equal to target and `i != j`. 

We can return pairs in any order, but all the returned pairs should be internally sorted, that is for any pair `(i, j)`, `i` should be less than `j`.

### Difficulty: Medium
### Marks: 10
### Time Limit: 60 seconds
### Languages: JavaScript, Python, Java, C++

### Examples

#### Example 1:
```
Input: arr[] = {10, 20, 30, 20, 10, 30}, target = 50
Output: {{1, 2}, {1, 5}, {2, 3}, {3, 5}}
Explanation: All pairs with sum = 50 are:
- arr[1] + arr[2] = 20 + 30 = 50
- arr[1] + arr[5] = 20 + 30 = 50
- arr[2] + arr[3] = 30 + 20 = 50
- arr[3] + arr[5] = 20 + 30 = 50
```

#### Example 2:
```
Input: arr[] = {10, 20, 30, 20, 10, 30}, target = 80
Output: { }
Explanation: No pairs have sum = 80.
```

### Approach

**Naive Approach - O(n²) Time, O(1) Space:**
- Generate all possible pairs
- Check if sum equals target
- Add to result if valid

**Optimized Approach - O(n) Time, O(n) Space (using Hashing):**
- Use a hash map/set to store seen numbers
- For each element, check if `target - element` exists
- This reduces time complexity from O(n²) to O(n)

### Sample Solutions

#### JavaScript (Hashing Approach):
```javascript
function findPairs(arr, target) {
    const seen = new Set();
    const pairs = [];
    
    for (let i = 0; i < arr.length; i++) {
        const complement = target - arr[i];
        if (seen.has(complement)) {
            // Find index of complement
            for (let j = 0; j < i; j++) {
                if (arr[j] === complement) {
                    pairs.push([j, i]);
                    break;
                }
            }
        }
        seen.add(arr[i]);
    }
    
    return pairs;
}
```

#### Python (Hashing Approach):
```python
def findPairs(arr, target):
    seen = set()
    pairs = []
    
    for i in range(len(arr)):
        complement = target - arr[i]
        if complement in seen:
            for j in range(i):
                if arr[j] == complement:
                    pairs.append((j, i))
                    break
        seen.add(arr[i])
    
    return pairs
```

### Test Cases

1. **Basic case with duplicates**
   - Input: `arr = [10, 20, 30, 20, 10, 30]`, target = 50
   - Output: `[[1, 2], [1, 5], [2, 3], [3, 5]]`

2. **No valid pairs**
   - Input: `arr = [10, 20, 30]`, target = 80
   - Output: `[]`

3. **All same elements**
   - Input: `arr = [5, 5, 5, 5]`, target = 10
   - Output: `[[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]]`

4. **Single pair**
   - Input: `arr = [1, 2, 3]`, target = 5
   - Output: `[[1, 2]]`

5. **Negative numbers**
   - Input: `arr = [-5, -3, 0, 3, 5]`, target = 0
   - Output: `[[0, 4], [1, 3]]`

---

## Problem 2: Detect Cycle in an Undirected Graph

### Problem Statement

Given an adjacency list `adj[][]` representing an undirected graph, determine whether the graph contains a cycle/loop or not.

A cycle is a path that starts and ends at the same vertex without repeating any edge.

### Difficulty: Medium
### Marks: 10
### Time Limit: 60 seconds
### Languages: JavaScript, Python, Java, C++

### Examples

#### Example 1:
```
Input: adj[][] = [[1, 2], [0, 2], [0, 1, 3], [2]]
Output: true
Explanation: There is a cycle 0 → 2 → 1 → 0
```

#### Example 2:
```
Input: adj[][] = [[1], [0, 2], [1, 3], [2]]
Output: false
Explanation: There is no cycle in the given graph.
```

### Approach

**DFS Approach - O(V+E) Time, O(V) Space:**

The idea is to use Depth First Search (DFS). When we start a DFS from a node, we visit all its connected neighbors one by one. 

**Key Insight:** In an undirected graph, every edge is bidirectional. If there's an edge from `u → v`, there's also an edge from `v → u`.

When performing DFS from `u` to `v`, we keep track of the parent node. While checking neighbors of `v`:
- If a neighbor is not visited, continue DFS
- If a neighbor is already visited AND it's not the parent, we found a cycle!

This avoids false positives where we immediately see the parent node.

### Sample Solutions

#### JavaScript (DFS Approach):
```javascript
function isCyclicUtil(node, visited, parent, adj) {
    visited[node] = true;
    
    for (let neighbor of adj[node]) {
        if (!visited[neighbor]) {
            if (isCyclicUtil(neighbor, visited, node, adj)) {
                return true;
            }
        } else if (neighbor !== parent) {
            return true; // Found a cycle
        }
    }
    
    return false;
}

function detectCycle(adj) {
    const n = adj.length;
    const visited = new Array(n).fill(false);
    
    for (let i = 0; i < n; i++) {
        if (!visited[i]) {
            if (isCyclicUtil(i, visited, -1, adj)) {
                return true;
            }
        }
    }
    
    return false;
}
```

#### Python (DFS Approach):
```python
def isCyclicUtil(node, visited, parent, adj):
    visited[node] = True
    
    for neighbor in adj[node]:
        if not visited[neighbor]:
            if isCyclicUtil(neighbor, visited, node, adj):
                return True
        elif neighbor != parent:
            return True  # Found a cycle
    
    return False

def detectCycle(adj):
    n = len(adj)
    visited = [False] * n
    
    for i in range(n):
        if not visited[i]:
            if isCyclicUtil(i, visited, -1, adj):
                return True
    
    return False
```

### Test Cases

1. **Simple cycle**
   - Input: `adj = [[1, 2], [0, 2], [0, 1, 3], [2]]`
   - Output: `true` (cycle: 0-1-2-0)

2. **No cycle (tree)**
   - Input: `adj = [[1], [0, 2], [1, 3], [2]]`
   - Output: `false`

3. **Single node (no cycle)**
   - Input: `adj = [[]]`
   - Output: `false`

4. **Two nodes connected (no cycle)**
   - Input: `adj = [[1], [0]]`
   - Output: `false`

5. **Self loop**
   - Input: `adj = [[0, 1], [0]]`
   - Output: `true`

6. **Disconnected components, one with cycle**
   - Input: `adj = [[1], [0, 2], [1], [4, 5], [3], [3]]`
   - Output: `true` (cycle in component: 3-4-5-3)

---

## How Scoring Works

Each coding problem awards points based on:

- **All test cases pass**: 10/10 marks ✓
- **8/10 test cases pass**: 8/10 marks
- **6/10 test cases pass**: 6/10 marks
- **4/10 test cases pass**: 4/10 marks
- **2/10 test cases pass**: 2/10 marks
- **0/10 test cases pass**: 0/10 marks

Partial credit is awarded for partial solutions!

---

## Submission Guidelines

1. **Code Quality**: Write clean, readable code
2. **Efficiency**: Optimal time/space complexity preferred
3. **Edge Cases**: Handle all edge cases properly
4. **Comments**: Add comments explaining your approach
5. **Variable Names**: Use meaningful variable names

---

## Tips for Success

1. Read the problem carefully, especially examples
2. Think of your approach before coding
3. Start with a simple solution, optimize if needed
4. Test with provided examples first
5. Test with edge cases (empty arrays, single element, etc.)
6. Don't spend too much time on one problem - move to next if stuck

Good luck! 🚀
