# StudyHub AI — Your AI-Powered Study Companion

StudyHub AI is a production-ready student platform built with **Next.js 14**, **Supabase**, and **AI Models (Groq/Hugging Face)**. It helps students summarize notes, generate quizzes, flashcards, and study plans, while providing data-backed placement insights.

## ✨ Features

- **🔐 Secure Authentication**: Email/Password and Google OAuth via Supabase Auth.
- **📄 AI Note Summarizer**: Transform long notes into concise, bulleted summaries.
- **💬 Ask Your Notes**: Extractive Q&A over your uploaded material.
- **⚡ Interactive Flashcards**: AI-generated flashcards for rapid revision.
- **📝 Smart Quizzes**: Test your knowledge with multiple-choice questions and explanations.
- **📅 Study Planner**: Generate a structured 3-day intensive study schedule.
- **📈 Placement Advisor**: Career insights based on real campus recruitment statistics.
- **📂 Cloud Storage**: Persistent, private file history for every user.
- **📱 Fully Responsive**: Premium "Glassmorphism" UI optimized for mobile and desktop.

## 🚀 Quick Start

### 1. Clone & Install
```bash
git clone <repository-url>
cd studyhub-ai
npm install
```

### 2. Environment Variables
Create a `.env.local` file in the root directory and add your keys:

```env
# Hugging Face (Summarization & QA)
HUGGINGFACE_API_KEY=your_hf_token

# Groq (Flashcards, Quizzes, Study Plan, Placement)
GROQ_API_KEY=your_groq_api_key

# Supabase (Auth & Storage)
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

### 3. Supabase Setup
1. Create a project at [supabase.com](https://supabase.com).
2. Enable **Email/Password** and **Google** providers in the Auth settings.
3. Create a **Storage Bucket** named `notes`.
4. (Optional) Set up RLS policies to restrict folder access to `auth.uid()`.

### 4. Run Development Server
```bash
npm run dev
```

## 🌍 Deployment

The project is optimized for **Vercel**. 

1. Push your code to GitHub/GitLab.
2. Connect your repository to Vercel.
3. Add the environment variables listed above.
4. Deploy!

## 🛠 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Vanilla CSS + Tailwind (Design System)
- **Database/Auth**: Supabase
- **AI Models**: 
  - `sshleifer/distilbart-cnn-12-6` (Summarization)
  - `distilbert-base-cased-distilled-squad` (QA)
  - `llama3-8b-8192` via Groq (LLM Tasks)
- **Animations**: Framer Motion
- **Icons**: Lucide React
