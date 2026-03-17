# AI Career Roadmap Generator

Get a personalized career roadmap powered by AI (Ollama + Llama).

## Prerequisites

- **Python 3.10+**
- **Ollama** with `llama3:8b` model
  - Install: [ollama.ai](https://ollama.ai)
  - Pull model: `ollama pull llama3:8b`
- **ngrok** (optional, for public access): [ngrok.com](https://ngrok.com)

---

## Installation

### Linux

```bash
cd career-advisor
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### Windows

```powershell
cd career-advisor
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

---

## Running Locally

### Linux

```bash
source .venv/bin/activate
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### Windows

```powershell
.venv\Scripts\activate
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Open **http://localhost:8000** in your browser.

---

## Running with Public Tunnel (ngrok)

1. Get your auth token from [dashboard.ngrok.com](https://dashboard.ngrok.com/get-started/your-authtoken)
2. Set the token and run:

### Linux

```bash
source .venv/bin/activate
export NGROK_AUTH_TOKEN=your_token_here
python run_with_tunnel.py
```

### Windows

```powershell
.venv\Scripts\activate
$env:NGROK_AUTH_TOKEN = "your_token_here"
python run_with_tunnel.py
```

The script prints a public URL (e.g. `https://xxxx.ngrok-free.app`) — share it to access the app from anywhere.

### ngrok browser warning (free tier)

Visitors may see a one-time "You are about to visit..." interstitial. **Click "Visit Site"** — it only appears once per browser. API calls already include the bypass header, so the form works normally after that. To remove it entirely, upgrade to a [paid ngrok plan](https://ngrok.com/pricing).

---

## Alternative: Cloudflare Tunnel (no warning)

[cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/install-and-setup/installation/) is free and **does not show a browser warning**.

**Install:** `sudo apt install cloudflared` (Linux) or `winget install cloudflare.cloudflared` (Windows) or [download](https://github.com/cloudflare/cloudflared/releases). Then:

### Linux

**Terminal 1** — start the app:
```bash
source .venv/bin/activate
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

**Terminal 2** — create tunnel:
```bash
cloudflared tunnel --url http://localhost:8000
```

### Windows

**Terminal 1** — start the app:
```powershell
.venv\Scripts\activate
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

**Terminal 2** — create tunnel:
```powershell
cloudflared tunnel --url http://0.0.0.0:8000
```

Share the `*.trycloudflare.com` URL — visitors see your app directly, no interstitial.

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Port 8000 in use | `kill $(lsof -t -i:8000)` (Linux) or `netstat -ano \| findstr :8000` then `taskkill /PID <pid> /F` (Windows) |
| Ollama not found | Ensure Ollama is running: `ollama serve` |
| Model not found | Run `ollama pull llama3:8b` |
