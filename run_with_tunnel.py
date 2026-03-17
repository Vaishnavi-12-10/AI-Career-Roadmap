#!/usr/bin/env python3
"""Run the app with ngrok tunnel for public access."""
import os
import platform
import socket
import subprocess
import threading
import time

import uvicorn
from pyngrok import ngrok

PORT = 8000


def kill_process_on_port(port: int) -> bool:
    """Kill any process using the given port. Returns True if port is free."""
    system = platform.system()
    try:
        if system == "Linux":
            result = subprocess.run(
                ["lsof", "-t", f"-i:{port}"],
                capture_output=True,
                text=True,
            )
            if result.returncode == 0 and result.stdout.strip():
                for pid in result.stdout.strip().split("\n"):
                    subprocess.run(["kill", pid], capture_output=True)
                time.sleep(1)
        elif system == "Windows":
            result = subprocess.run(
                ["netstat", "-ano"],
                capture_output=True,
                text=True,
            )
            for line in result.stdout.splitlines():
                if f":{port}" in line and "LISTENING" in line:
                    parts = line.split()
                    pid = parts[-1]
                    subprocess.run(["taskkill", "/PID", pid, "/F"], capture_output=True)
        return True
    except Exception:
        return False


def is_port_in_use(port: int) -> bool:
    """Check if a port is in use."""
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        return s.connect_ex(("127.0.0.1", port)) == 0


def wait_for_server(port: int, timeout: float = 10) -> bool:
    """Wait until server is listening on port. Returns True if ready."""
    start = time.time()
    while time.time() - start < timeout:
        if is_port_in_use(port):
            return True
        time.sleep(0.2)
    return False


def run_server():
    uvicorn.run("app.main:app", host="0.0.0.0", port=PORT)


if __name__ == "__main__":
    # Free port if already in use
    if is_port_in_use(PORT):
        print(f"Port {PORT} in use. Attempting to free it...")
        kill_process_on_port(PORT)
        time.sleep(1)
        if is_port_in_use(PORT):
            print(f"❌ Could not free port {PORT}. Stop the other process manually.")
            exit(1)

    if not os.environ.get("NGROK_AUTH_TOKEN"):
        print("⚠️  Set NGROK_AUTH_TOKEN to use ngrok. Get one at https://dashboard.ngrok.com/get-started/your-authtoken")
        print("   Example: export NGROK_AUTH_TOKEN=your_token_here")
        print("\n   Starting server without tunnel (local only)...\n")
        uvicorn.run("app.main:app", host="0.0.0.0", port=PORT)
    else:
        server_thread = threading.Thread(target=run_server, daemon=True)
        server_thread.start()

        if not wait_for_server(PORT):
            print("❌ Server failed to start.")
            exit(1)

        public_url = ngrok.connect(PORT)
        print(f"\n🌐 Public URL: {public_url}\n")
        print("Press Ctrl+C to stop.\n")

        try:
            server_thread.join()
        except KeyboardInterrupt:
            ngrok.kill()
            print("\nTunnel closed.")
