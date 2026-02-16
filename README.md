# India AI Impact Summit 2026 Navigator

An advanced, AI-powered intelligence hub and navigation platform for the **India AI Impact Summit 2026**. This application serves as a central command center for attendees, providing real-time session discovery, speaker insights, and interactive analytics.

## 🚀 Core Features

### 1. Intelligence Dashboard (Analytics)
A multi-dimensional analytics suite for deep summit insights:
- **Interactive Topic Heatmap**: Visualize session density across all 5 days of the summit.
- **Speaker Network Visualization**: Explore the interconnected ecosystem of AI leaders. Nodes represent speakers (sized by session count), and edges show co-panelist relationships, color-coded by sector (Gov, Academia, Industry, etc.).
- **Geographic Diversity Map**: Track the global footprint of the summit with speaker distribution and sector breakdowns per country.
- **Learning Paths**: Follow AI-suggested "journeys" like *AI for Healthcare*, *Policy Maker's Guide*, or *Technical Deep Dive* with visual flowchart sequences.
- **Personalized Agenda Builder**: A drag-and-drop compatible planner with real-time conflict detection and export functionality (PDF/.ICS).

### 2. AI Summit Assistant (Gemini 3.0)
A sophisticated hybrid search assistant powered by Google's Gemini API:
- **Context-Aware Search**: Analyzes natural language queries to find relevant sessions among 120+ options.
- **Dynamic Context Optimization**: Intelligently selects the most pertinent session data to minimize token usage while maximizing answer relevance.
- **Progressive Disclosure**: Recommends sessions with "Show More" functionality to keep the UI clean.

### 3. Session Browser
Full-featured session exploration tool:
- **Smart Filtering**: Filter by date (Feb 16-20), session type, speaker, or global search keywords.
- **Dynamic Speaker Bios**: Fetches real-time professional biographies and LinkedIn profiles using the Gemini API and a verified internal database.
- **Excel Export**: Export filtered session lists or your entire personal schedule directly to XLSX.

## 🛠 Tech Stack

- **Framework**: React 19 (ES6+ Modules)
- **Styling**: Tailwind CSS
- **AI Engine**: Google Gemini 3.0 Flash & Pro (via `@google/genai`)
- **Visualizations**: Recharts (SVG Charts)
- **Data Handling**: XLSX.js for exports
- **Persistence**: LocalStorage for session saves and speaker bio caching

## 📁 Project Structure

- `App.tsx`: Main entry point and page routing.
- `pages/`:
    - `SessionBrowser.tsx`: The primary discovery interface.
    - `AIChat.tsx`: The Gemini-powered assistant interface.
    - `Analytics.tsx`: The multi-tab intelligence dashboard.
- `services/`:
    - `gemini.ts`: Core AI service handling weighted relevance scoring and tool-calling.
- `components/`:
    - `Sidebar.tsx`: Navigation and branding.
    - `Header.tsx`: Contextual status and user alerts.
- `constants.ts`: Mock session generator and learning path definitions.
- `speakerData.ts`: Verified database of global AI speakers with sector/country metadata.
- `types.ts`: TypeScript interfaces for the entire application.

## 📅 Summit Details
- **Date**: February 16 - 20, 2026
- **Location**: Bharat Mandapam, New Delhi, India
- **Themes**: Digital Sovereignty, Generative AI, Ethics, Healthcare, and Infrastructure.

---
*Built with excellence by the India AI Summit Dev Team.*