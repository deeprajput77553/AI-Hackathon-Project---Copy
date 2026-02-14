# ai_service/code_api.py
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class CodeRequest(BaseModel):
    topic: str
    language: str

@app.post("/code")
def generate_code(req: CodeRequest):
    topic = req.topic
    language = req.language
    # Replace this with your real AI model or logic
    return {"code": f"# Example {language} code for {topic}\nprint('Hello World')"}
