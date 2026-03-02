from config import llm

def teacher_node(state):

    prompt = f"""
Explain clearly and professionally:

{state['input']}

Structure:
- Definition
- Key Concepts
- Example
- Summary
"""

    response = llm.invoke(prompt)
    return {"response": response.content}