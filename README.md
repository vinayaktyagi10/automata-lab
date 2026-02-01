# Automata Lab 🧪

An interactive, course-aligned simulator for Deterministic Finite Automata (DFA) and Non-Deterministic Finite Automata (NFA). Designed to turn abstract Theory of Computation concepts into intuitive, visual experiences.

## ✨ Features

- **Interactive Graph Editor:** Drag-and-drop states and create transitions with ease.
- **Custom Self-Loops:** Visible, clear arcs for states that transition to themselves.
- **Live Simulation:** Step-by-step debugger for input strings with real-time state highlighting.
- **Machine Validator:** Live indicators for DFA conditions, reachability, and minimality.
- **Configurable Alphabet:** Set your own $\Sigma$ (e.g., `a, b` or `0, 1`) to match your homework problems.
- **Syllabus Navigator:** Quick reference mapping to standard ToC lecture topics.
- **Undo/Redo:** Full history support with `Ctrl+Z` and `Ctrl+R`.

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- Docker (optional)

### Local Development
1. **Install Dependencies:**
   ```bash
   npm install
   ```
2. **Run Development Server:**
   ```bash
   npm run dev
   ```
3. **Open in Browser:** [http://localhost:3000](http://localhost:3000)

### Docker Deployment
1. **Launch with Compose:**
   ```bash
   docker-compose up -d --build
   ```
2. **Access the Lab:** [http://localhost:3001](http://localhost:3001)

## 🛠️ How to Use

- **Add State:** Click the `NEW_STATE` button.
- **Transitions:** Drag from one state to another. Dragging between the same states automatically handles self-loops.
- **Edit Symbols:** Click an existing edge to modify its symbols (e.g., `a, b`).
- **Set Start State:** Right-click any node.
- **Toggle Accept State:** Left-click any node.
- **Validate:** Check the sidebar for live DFA/Minimal status feedback.

## 🎓 Syllabus Alignment
This tool is built to follow the **Hopcroft/Ullman** curriculum, supporting:
- Lecture 3-4: DFA Design
- Lecture 5-7: NFA & $\epsilon$-NFA logic
- Lecture 8-9: DFA Minimization & Equivalence

## 📝 Tech Stack
- **Framework:** Next.js 16 (App Router)
- **Engine:** @xyflow/react (React Flow)
- **Logic:** Custom TypeScript Automata Engine
- **Icons:** Lucide React
- **Deployment:** Docker Multi-stage builds
