from fastapi import FastAPI
from pydantic import BaseModel
from graph import teacher_graph, code_graph

app = FastAPI()

class Data(BaseModel):
    topic: str

class CodeRequest(BaseModel):
    topic: str
    language: str

# ---------- TEACHER API ----------
@app.post("/predict")
def predict(data: Data):

    result = teacher_graph.invoke({
        "topic": data.topic
    })

    return {"result": result["result"]}

# ---------- CODE API ----------
@app.post("/code")
def generate_code(req: CodeRequest):

    result = code_graph.invoke({
        "topic": req.topic,
        "language": req.language
    })

    return {"code": result["code"]}