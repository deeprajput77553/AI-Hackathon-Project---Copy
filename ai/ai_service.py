from fastapi import FastAPI
from pydantic import BaseModel
import requests
import os
from dotenv import load_dotenv

load_dotenv()

HF_API_KEY = os.getenv("HF_API_KEY")
HF_MODEL = "bigscience/bloom"  # choose a model for text generation

app = FastAPI()

class NoteRequest(BaseModel):
    topic: str

class CodeRequest(BaseModel):
    topic: str
    language: str

HEADERS = {"Authorization": f"Bearer {HF_API_KEY}"}

# ---------------- Helper to safely get Hugging Face output ----------------
def get_hf_generated_text(response):
    try:
        res_json = response.json()
        # Check for error key
        if "error" in res_json:
            return f"Error from AI: {res_json['error']}"
        # List format
        if isinstance(res_json, list) and len(res_json) > 0 and "generated_text" in res_json[0]:
            return res_json[0]["generated_text"]
        # Dict format
        if "generated_text" in res_json:
            return res_json["generated_text"]
        # Fallback to raw response
        return str(res_json)
    except Exception as e:
        return f"Error parsing AI response: {str(e)}"

# ---------------- Generate Study Notes ----------------
@app.post("/predict")
def generate_notes(req: NoteRequest):
    prompt = f"Create beginner-friendly study notes for '{req.topic}'. Include explanation, examples, and learning roadmap."
    
    response = requests.post(
        f"https://api-inference.huggingface.co/models/{HF_MODEL}",
        headers=HEADERS,
        json={"inputs": prompt, "options": {"wait_for_model": True}}
    )
    result_text = get_hf_generated_text(response)
    return {"result": result_text}

# ---------------- Generate Code ----------------
@app.post("/code")
def generate_code(req: CodeRequest):
    prompt = f"Generate {req.language} code for '{req.topic}' with comments and explanation."
    
    response = requests.post(
        f"https://api-inference.huggingface.co/models/{HF_MODEL}",
        headers=HEADERS,
        json={"inputs": prompt}
    )
    code_text = get_hf_generated_text(response)
    return {"code": code_text}
