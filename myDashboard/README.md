# Dev Productivity Dashboard

A Next.js-based dashboard to track your GitHub activity, coding time, and daily productivity metrics.

## Features

- **👨‍💻 Today's Focus**: Manage your daily focus items and to-do list
- **📊 GitHub Activity**: Real-time GitHub stats (commits, PRs, issues)
- **⏱ Coding Time**: Track and visualize time spent on different languages/frameworks
- **🤖 AI Summary**: Get AI-powered insights about your daily coding activity (v2)
- **📈 Analytics**: Visual charts and breakdowns of your productivity

## Prerequisites

- Node.js 18+ and npm/yarn
- A GitHub Personal Access Token (with `repo` and `read:user` scopes)

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your values:

```env
NEXT_PUBLIC_GITHUB_TOKEN=your_github_pat_here
NEXT_PUBLIC_GITHUB_USERNAME=your_github_username_here
```

### 3. Create GitHub Personal Access Token

1. Go to https://github.com/settings/tokens/new
2. Select scopes: `repo`, `read:user`, `public_repo`
3. Generate token and copy it
4. Paste into `.env.local`

### 4. Run Development Server

```bash
npm run dev
```

The dashboard will be available at http://localhost:3000

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── github/stats/route.ts      # GitHub stats API endpoint
│   │   ├── time-entries/route.ts      # Time tracking CRUD API
│   │   └── summary/generate/route.ts  # AI summary generation (v2)
│   ├── layout.tsx                      # Root layout
│   ├── page.tsx                        # Main dashboard page
│   └── globals.css                     # Global styles
├── components/
│   ├── TodaysFocus.tsx                # Today's focus items component
│   ├── GitHubStats.tsx                # GitHub stats display
│   ├── CodingTime.tsx                 # Coding time tracking & visualization
│   └── AISummary.tsx                  # AI summary component
├── lib/
│   └── github/
│       └── client.ts                  # GitHub API client using Octokit
├── .env.local.example                 # Environment variables template
├── tailwind.config.js                 # Tailwind CSS configuration
└── next.config.js                     # Next.js configuration
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## API Endpoints

### GitHub Stats
- **GET** `/api/github/stats` - Fetch GitHub user statistics (commits, PRs, issues today)

### Time Entries
- **GET** `/api/time-entries` - Get all time entries
- **POST** `/api/time-entries` - Create new time entry
  ```json
  { "language": "React", "hours": 2.5 }
  ```
- **DELETE** `/api/time-entries?id=<id>` - Delete time entry

### Summary
- **POST** `/api/summary/generate` - Generate AI summary (placeholder in v1)

## Roadmap (v2)

- ✅ GitHub API integration
- ✅ Manual time logging
- ✅ Coding time visualization
- ⏳ Jira task integration
- ⏳ AI-powered summaries (OpenAI/Claude)
- ⏳ Wakatime integration for automatic time tracking
- ⏳ Database persistence (SQLite/PostgreSQL)
- ⏳ Dark/Light theme toggle
- ⏳ Export productivity reports
- ⏳ Mobile app

## Deployment

### Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Set environment variables in Vercel dashboard:
- `NEXT_PUBLIC_GITHUB_TOKEN`
- `NEXT_PUBLIC_GITHUB_USERNAME`

## Troubleshooting

### GitHub API returns 404 errors
- Verify `NEXT_PUBLIC_GITHUB_TOKEN` is valid
- Ensure `NEXT_PUBLIC_GITHUB_USERNAME` matches your GitHub username
- Check token has proper scopes (`repo`, `read:user`)

### Dashboard shows "Loading..." forever
- Open browser DevTools → Console to check for errors
- Verify `.env.local` is properly configured
- Check that your GitHub token is valid

### Build fails during deployment
- Ensure all environment variables are set in Vercel
- Run `npm run build` locally to verify build success

## License

MIT

## Contributing

Feel free to submit issues and enhancement requests!
