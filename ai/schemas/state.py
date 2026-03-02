from typing import TypedDict, Optional, Dict

class AIState(TypedDict):
    input: str
    intent: Optional[str]
    tool_data: Optional[Dict]
    draft_response: Optional[str]
    final_response: Optional[str]