import os
import httpx

class SystemSettings:
    def __init__(self):
        self.active_model = "gemini-2.5-flash"
        self.ollama_host = os.getenv("OLLAMA_HOST", "http://localhost:11434")

    def get_dict(self):
        return {
            "active_model": self.active_model,
            "ollama_host": self.ollama_host,
        }

    async def check_ollama_status(self) -> bool:
        try:
            async with httpx.AsyncClient(timeout=1.0) as client:
                res = await client.get(self.ollama_host)
                # Ollama returns "Ollama is running" for GET /
                return res.status_code == 200
        except Exception:
            return False

settings = SystemSettings()
