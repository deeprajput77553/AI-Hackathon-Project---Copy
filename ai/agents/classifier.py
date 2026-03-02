import json
from config import llm

def classifier_node(state):

    prompt = f"""
Classify the request.

Return ONLY valid JSON:

{{
  "intent": "explanation | coding | general",
  "confidence": float between 0 and 1
}}

User input:
"{state['input']}"
"""

    result = llm.invoke(prompt).content

    try:
        parsed = json.loads(result)
    except:
        parsed = {"intent": "general", "confidence": 0.0}

    return {
        "intent": parsed["intent"],
        "confidence": parsed["confidence"]
    }