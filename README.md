### **GovBridge: Product Overview & Tech Stack**

#### **Product Idea & Description**
**GovBridge** is an AI-powered platform designed to connect citizens with relevant government schemes, grants, and programs. Navigating government services can be complex and overwhelming. GovBridge simplifies this by allowing users to search or input their personal details, while an intelligent AI backend processes the request to:
1. **Discover** relevant government schemes tailored to the user's profile (handled by a Discovery Agent).
2. **Explain & Summarize** the complex eligibility parameters and benefits of those schemes into easy-to-understand language (handled by a Batched Explanation Agent).

It features a streamlined user interface where users can view matched schemes and continuously load more recommendations without seeing duplicates, thanks to a stateful orchestration layer.

---

#### **Tech Stack**

**Frontend (Client side):**
* **Framework:** React 18 with TypeScript
* **Build Tool:** Vite
* **Styling:** Tailwind CSS & PostCSS
* **State Management:** Zustand (for global app state)
* **Data Fetching:** React Query (@tanstack/react-query) & Axios
* **Other Tools:** React Router (for navigation), i18n (for translations)

**Backend (API & AI logic):**
* **Framework:** FastAPI (Python)
* **AI Model:** Google Cloud GenAI Gemini (gemini-3.1-flash-lite-preview)
* **AI Architecture:** Multi-agent system (Orchestrator, Discovery Agent, Explanation Agent) using Batched Prompts for low latency.
* **Database/ORM:** 
  * Currently testing with SQLite & SQLAlchemy.
  * **Google Cloud AlloyDB for PostgreSQL:** Planned for future implementation. This scalable, fully-managed PostgreSQL-compatible database will be used for storing persistent user profiles, saved scheme preferences, and powering complex future analytical features.
* **Validation:** Pydantic (for strictly typed schema data models)

**DevOps & Deployment:**
* **Containerization:** Docker & Docker Compose
* **Cloud Infrastructure:** Google Cloud Platform (GCP)
* **Hosting:** Google Cloud Run (Serverless deployment for both Backend API & Frontend static artifacts)
* **Server:** Uvicorn (Backend ASGI) & Nginx (Frontend proxy)
