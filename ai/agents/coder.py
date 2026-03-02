from config import llm

def coder_node(state):

    prompt = f"""
Write production-ready {state.get('language', 'Python')} code for:

{state['input']}

Requirements:
- Clean structure
- Proper error handling
- Comments
"""

    response = llm.invoke(prompt)
    return {"response": response.content}