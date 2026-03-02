from fastapi import FastAPI
from pydantic import BaseModel
from graph import graph

app = FastAPI()

class Request(BaseModel):
    input: str
    language: str | None = None


@app.post("/chat")
def chat(req: Request):

    result = graph.invoke({
        "input": req.input,
        "language": req.language
    })

    return {
        "response": result["response"],
        "confidence": result.get("confidence", None)
    }