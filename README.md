# Future Skill Compass

A comprehensive career guidance and mentorship platform that helps users discover their potential and connect with expert mentors.

## Features

- **AI-Powered Skill Assessment** - Personalized career recommendations based on your interests and strengths
- **Mentor Marketplace** - Connect with industry experts across various domains
- **Career Roadmaps** - Guided learning paths tailored to your goals
- **Progress Tracking** - Monitor your development and achievements
- **Interactive Chat** - Real-time communication with mentors

## Tech Stack

- **Frontend**: React, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Functions)
- **AI Integration**: Gemini API for intelligent recommendations
- **State Management**: React Context, Zustand

## Getting Started

```bash
# Install dependencies
bun install

# Start development server
bun run dev
```

## Environment Variables

Create a `.env` file with:
```
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_GEMINI_API_KEY=your-gemini-api-key
```

## Project Structure

- `src/pages/` - Application pages
- `src/components/` - Reusable UI components
- `src/lib/` - Business logic and utilities
- `src/integrations/` - External service integrations
- `supabase/` - Database schemas and functions

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
