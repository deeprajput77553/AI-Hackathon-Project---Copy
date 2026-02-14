from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class Data(BaseModel):
    topic: str

def fake_model(topic):
    return f"""
    Topic: {topic}

    Easy Explanation:
    {topic} is an important concept.

    Learning Roadmap:
    1. Understand basics
    2. Practice examples
    3. Solve problems

    Summary:
    This is a beginner friendly note for {topic}
    """

@app.post("/predict")
def predict(data: Data):
    result = fake_model(data.topic)
    return {"result": result}
