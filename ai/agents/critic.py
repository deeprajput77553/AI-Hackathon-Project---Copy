import json
from config import llm

def critic_node(state):

    prompt = f"""
Evaluate this response.

Return ONLY JSON:

{{
  "confidence": float between 0 and 1
}}

Response:
{state['response']}
"""

    result = llm.invoke(prompt).content

    try:
        parsed = json.loads(result)
    except:
        parsed = {"confidence": 0.5}

    return {"confidence": parsed["confidence"]}