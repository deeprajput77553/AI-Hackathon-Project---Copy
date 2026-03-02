def main_router(state):

    # Tool override
    if state.get("tool_data") and state["tool_data"].get("tool") != "none":
        return "tool_executor"

    intent = state.get("intent")

    if intent == "education":
        return "teacher"

    if intent == "coding":
        return "coder"

    return "coder"