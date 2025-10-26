# Smart Recruit AI

Smart Recruit AI is a powerful, modern recruitment platform designed to streamline the hiring process. It leverages the Google Gemini API to intelligently parse resumes, perform a sophisticated hybrid analysis to match candidates against job descriptions, and provides an interactive RAG (Retrieval-Augmented Generation) chatbot for recruiters to conduct in-depth analysis and verification of candidate profiles.

## Features

-   **AI-Powered Resume Parsing**: Upload resumes in PDF, PNG, or JPG format and have them instantly parsed into structured data.
-   **Hybrid Matching Model**: Goes beyond simple keyword matching by combining:
    -   **Explicit Hard Skill Analysis**: Programmatically checks for the presence of key skills required by the job.
    -   **Deep Semantic Analysis**: Uses an advanced LLM to evaluate career progression, contextual experience, and semantic relevance of job titles and responsibilities.
-   **Detailed Match Scoring**: Each candidate is given a score from 0-100, complete with a detailed explanation of their strengths and weaknesses for the role.
-   **RAG-Powered Chatbot**: Select any candidate to open an interactive chat session. Ask questions, verify claims from their resume against web search results, and dive deeper into their qualifications.
-   **Responsive & Modern UI**: A clean, intuitive, and fully responsive interface built with React and Tailwind CSS.

## Technology Stack

-   **Frontend**: React, TypeScript, Tailwind CSS
-   **AI & Core Logic**: Google Gemini API
    -   `gemini-2.5-flash`: Used for fast and accurate resume parsing (OCR and structured data extraction).
    -   `gemini-2.p-pro`: Used for the advanced hybrid matching analysis and the RAG-powered chat functionality with web search grounding.

## Local Development Setup (VS Code on Windows)

Follow these steps to run the application on your local machine using Visual Studio Code.

### Prerequisites

1. **Node.js**: Install Node.js (v18.x or 20.x LTS recommended) from the [official website](https://nodejs.org/).
2. **Visual Studio Code**: Download and install it from the [official website](https://code.visualstudio.com/).
3. **Google Gemini API Key**: You must have a valid API key. You can get one from [Google AI Studio](https://aistudio.google.com/app/apikey).

### Setup Instructions

1. **Get the Code**
   - Clone this repository or download and extract the ZIP archive to your preferred location.

2. **Open in VS Code**
   - Launch Visual Studio Code
   - Go to `File` > `Open Folder...` and select the project folder

3. **Install Dependencies**
   - Open the integrated terminal in VS Code (View > Terminal)
   - Run the following command:

   ```powershell
   npm install
   ```

4. **Configure the API Key**
   - Create a `.env` file in the project root
   - Add your Gemini API key:

   ```env
   VITE_API_KEY=your_api_key_here
   ```

   - **IMPORTANT**: Never commit the `.env` file. It's already in `.gitignore`.

5. **Run the Development Server**
   - Start the Vite dev server:

   ```powershell
   npm run dev
   ```

   - Open your browser to the URL shown in the terminal (usually [http://localhost:5173](http://localhost:5173))
   - The app will automatically reload when you make changes

### Building for Production

To create a production build:

```powershell
npm run build
```

To preview the production build locally:

```powershell
npm run preview
```
