---
description: How to run the Tax Optimizer development server
---

# Running the Development Server

// turbo-all

1. Navigate to the project directory:
```
cd c:\Users\anozi\OneDrive\Documents\PROJECTS\tax-optimizer
```

2. Install dependencies (if needed):
```
npm install
```

3. Start the development server:
```
npm run dev
```

4. Open your browser to http://localhost:3000

## Project Structure

- `/src/app/page.tsx` - Landing page
- `/src/app/chat/page.tsx` - Main chat interface
- `/src/app/results/page.tsx` - Tax results display
- `/src/lib/tax-engine/` - Tax calculation engine
- `/src/lib/rules/ty2025/` - Tax Year 2025 rules
- `/src/lib/store.ts` - Zustand state management
- `/src/components/chat/` - Chat UI components

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run start` - Start production server
