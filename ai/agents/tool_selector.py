import json
from config import llm

def tool_selector_node(state):

    prompt = f"""
You are an AI system that decides whether to call a tool.

Available tools:
- send_email(to_email, subject, body)
- send_whatsapp(phone, message)
- play_music(song)

Return ONLY valid JSON.

If tool needed:
{{
  "tool": "tool_name",
  "arguments": {{...}}
}}

If no tool required:
{{
  "tool": "none"
}}

User request:
"{state['input']}"
"""

    result = llm.invoke(prompt).content

    try:
        parsed = json.loads(result)
    except:
        parsed = {"tool": "none"}

    return {"tool_data": parsed}