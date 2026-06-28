# Backend Contract

This is the single source of truth both UIs are built against. Any backend that
implements this contract can be plugged into either app by changing one config
value (`BACKEND_URL`). Neither UI should ever call HTTP/WebSocket directly —
they go through a `BackendClient` that implements this contract, so a mock
implementation can stand in for a real backend during development.

Default base URL: `http://127.0.0.1:8000`

## REST Endpoints

### `POST /api/session/start`
Starts a practice session and generates the question set from a job description
and tech stack.

Request body:
```json
{
  "job_description": "string",
  "tech_stack": ["React", "Node.js", "PostgreSQL"],
  "resume_text": "string (optional)",
  "question_count": 5
}
```
Response:
```json
{
  "session_id": "string",
  "questions": [
    { "id": "q1", "prompt": "Write a thread-safe singleton in Python" }
  ]
}
```

### `POST /api/hint`
Requests the next hint in the ladder for a question (capped at 3 levels).

Request: `{ "session_id": "string", "question_id": "string", "hint_level": 1 }`
Response: `{ "hint_level": 1, "hint_text": "string" }`

### `POST /api/review`
Submits a finished answer and gets feedback + a model answer.

Request: `{ "session_id": "string", "question_id": "string", "answer_transcript": "string" }`
Response:
```json
{
  "tips": ["string", "string"],
  "model_answer": "string",
  "score": 0.0
}
```

### `GET /api/history`
Returns past sessions and flagged weak topics (read from local storage, no
accounts).
Response: `{ "sessions": [ { "date": "iso8601", "topics_to_review": ["string"] } ] }`

### `POST /api/record/toggle`
Starts/stops mic capture.
Response: `{ "listening": true }`

## WebSocket: `/api/stream`

All events are JSON objects with an `event` field.

| event | payload | UI action |
|---|---|---|
| `status` | `{ listening: bool }` | Update LED + mic button state |
| `volume` | `{ label: "ai" \| "student", rms: 0.0-1.0 }` | Update the matching level meter |
| `transcription` | `{ speaker: "ai" \| "student", text: string, partial: bool }` | Append/update the live transcript |
| `hint_used` | `{ question_id, hint_level, hint_text }` | Show the hint, increment hint counter |
| `review_ready` | `{ question_id, tips, model_answer, score }` | Unlock the tips/model-answer cards |

## Pluggability rules

1. Both UIs depend only on an `IBackendClient` interface (`backend_client.py` /
   `backendClient.ts`), never on `fetch`/`requests`/websocket calls directly
   inside UI components.
2. A `MockBackendClient` implements the same interface with canned data and
   simulated timers, so either app runs and demos every state with no backend
   running.
3. Swapping backends = changing `BACKEND_URL` (env var / settings file), not
   UI code.
