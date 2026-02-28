from langgraph.graph import StateGraph, END
from langchain_community.chat_models import ChatOllama
from typing import TypedDict

llm = ChatOllama(
    model="mistral",
    base_url="http://localhost:11434"
)

# ---------- STATE ----------
class TeacherState(TypedDict):
    topic: str
    result: str

class CodeState(TypedDict):
    topic: str
    language: str
    code: str

# ---------- TEACHER NODE ----------
def teacher_node(state: TeacherState):

    prompt = f"""
You are an expert teacher.

Explain {state['topic']} in beginner friendly way.

Give:
Easy Explanation
Learning Roadmap
Real Life Example
Summary
"""

    response = llm.invoke(prompt)
    return {"result": response.content}

# ---------- CODE NODE ----------
def code_node(state: CodeState):

    prompt = f"""
You are an expert programmer.

Write clean production ready {state['language']} code for:

{state['topic']}

Add comments.
"""

    response = llm.invoke(prompt)
    return {"code": response.content}

# ---------- GRAPH 1 (PREDICT) ----------
teacher_builder = StateGraph(TeacherState)
teacher_builder.add_node("teacher", teacher_node)
teacher_builder.set_entry_point("teacher")
teacher_builder.add_edge("teacher", END)
teacher_graph = teacher_builder.compile()

# ---------- GRAPH 2 (CODE) ----------
code_builder = StateGraph(CodeState)
code_builder.add_node("coder", code_node)
code_builder.set_entry_point("coder")
code_builder.add_edge("coder", END)
code_graph = code_builder.compile()