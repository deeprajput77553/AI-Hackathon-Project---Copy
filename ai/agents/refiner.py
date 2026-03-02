from config import llm

def refiner_node(state):

    if state["confidence"] >= 0.8:
        return {}

    prompt = f"""
Improve this response:

{state['response']}
"""

    improved = llm.invoke(prompt)
    return {"response": improved.content}