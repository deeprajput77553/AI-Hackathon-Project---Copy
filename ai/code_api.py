from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class CodeRequest(BaseModel):
    topic: str
    language: str

@app.post("/code")
def generate_code(req: CodeRequest):
    return {"code": f"# {req.language} code for {req.topic}\nprint('Hello World')"}
