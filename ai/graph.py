from langgraph.graph import StateGraph, END

from agents.classifier import classifier_node
from agents.tool_selector import tool_selector_node
from agents.tool_executor import tool_executor_node
from agents.coder import coder_node
from agents.teacher import teacher_node
from agents.critic import critic_node
from agents.refiner import refiner_node

from utils.routes import main_router
from schemas.state import AIState


builder = StateGraph(AIState)

# ===== Nodes =====
builder.add_node("classifier", classifier_node)
builder.add_node("tool_selector", tool_selector_node)
builder.add_node("tool_executor", tool_executor_node)
builder.add_node("teacher", teacher_node)
builder.add_node("coder", coder_node)
builder.add_node("critic", critic_node)
builder.add_node("refiner", refiner_node)


# ===== Entry Point =====
builder.set_entry_point("classifier")

# ===== Flow =====
builder.add_edge("classifier", "tool_selector")

builder.add_conditional_edges(
    "tool_selector",
    main_router,
    {
        "tool_executor": "tool_executor",
        "teacher": "teacher",
        "coder": "coder",
    }
)

builder.add_edge("teacher", "critic")
builder.add_edge("coder", "critic")

builder.add_edge("critic", "refiner")
builder.add_edge("refiner", END)

builder.add_edge("tool_executor", END)

graph = builder.compile()