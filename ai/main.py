from fastapi import FastAPI
from pydantic import BaseModel
import requests
import os
import time
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

HF_API_KEY = os.getenv("HF_API_KEY")

API_URL = "https://api-inference.huggingface.co/models/deepseek-ai/deepseek-coder-6.7b-instruct"

headers = {
    "Authorization": f"Bearer {HF_API_KEY}"
}

class Data(BaseModel):
    topic: str

@app.post("/predict")
def predict(data: Data):

    prompt = f"""
You are an expert teacher.

Explain {data.topic} in beginner friendly way.

Give:
Easy Explanation
Learning Roadmap
Real Life Example
Summary
"""

    for i in range(5):

        response = requests.post(
            API_URL,
            headers=headers,
            json={
                "inputs": prompt,
                "parameters": {
                    "max_new_tokens": 500,
                    "temperature": 0.7
                }
            }
        )

        output = response.json()

        # 🔴 If model loading / busy
        if isinstance(output, dict) and "error" in output:
            time.sleep(6)
            continue

        # 🟢 Success response
        if isinstance(output, list):
            return {"result": output[0]["generated_text"]}

    return {"result": "Model is busy. Please try again."}
