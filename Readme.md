# Harness Multi-Agent

A local multi-agent assistant built with FastAPI, LangGraph, and Groq. Harness checks each question with a guardrail, routes it to a specialist, and returns both the specialist's draft and reviewer feedback.

## Features

- **Technical agent** for programming, development, debugging, APIs, and software architecture.
- **Billing agent** for invoices, charges, subscriptions, payments, and refunds.
- **General agent** for other everyday questions.
- **Guardrail node** that blocks requests it classifies as harmful or abusive.
- **Reviewer agent** that assesses the specialist draft and returns specific feedback.
- **Web interface** with a separate, scrollable response pane.
- **JSON API** and interactive API documentation.

> The guardrail is an LLM-based filter, not a security guarantee. The reviewer provides feedback but does not currently rewrite the specialist draft: `final_answer` is the same text as `draft`.

## Requirements

- Python 3.12
- A Groq API key

## Setup

Run these commands from the repository root in PowerShell:

```powershell
py -3.12 -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirement.txt
```

Create a `.env` file in the repository root:

```env
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=openai/gpt-oss-120b
```

`GROQ_MODEL` is optional and defaults to `openai/gpt-oss-120b`. Use a model currently available to your Groq account. Keep the API key private; `.env` is excluded by `.gitignore`.

## Run the application

```powershell
python app.py
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000) for the web interface.

The development server also supports reload mode when started with the import string:

```powershell
uvicorn app:app --reload
```

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/` | Web interface |
| `GET` | `/health` | Health check |
| `POST` | `/ask` | Run the multi-agent workflow |
| `GET` | `/docs` | Interactive OpenAPI documentation |

Example request body for `POST /ask`:

```json
{
  "question": "How do I create a Python virtual environment?"
}
```

Questions must contain non-whitespace text and be no longer than 4,000 characters.

The response includes the selected `route`, specialist `draft`, `final_answer`, `blocked` status, reviewer `review`, and workflow `trace`.

## Workflow

1. **Guardrail** classifies the request as allowed or blocked.
2. **Router** selects `technical`, `billing`, or `general`.
3. The selected specialist creates a draft answer.
4. **Reviewer** evaluates the draft and returns feedback.

The graph state records the question, selected route, draft, final answer, blocked status, review, and node trace.

## Project structure

```text
.
├── agent.py              # Groq model configuration and agent prompts
├── graph.py              # LangGraph state, nodes, and workflow
├── app.py                # FastAPI routes and Jinja2 setup
├── templates/
│   └── index.html        # Web interface
├── static/
│   ├── app.js            # Form submission and response display
│   └── styles.css        # Layout, responsive styles, and animations
├── requirement.txt       # Python dependencies
└── .env                  # Local secrets and optional model setting
```