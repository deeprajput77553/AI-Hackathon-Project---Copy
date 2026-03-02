from tools.email_tool import send_email
from tools.whatsapp_tools import send_whatsapp
from tools.music_tool import play_music
from tools.youtube_tool import search_youtube

def tool_executor_node(state):

    tool_data = state.get("tool_data", {})
    tool = tool_data.get("tool")

    if tool == "send_email":
        args = tool_data["arguments"]
        result = send_email(
            args["to_email"],
            args["subject"],
            args["body"]
        )
        return {"final_response": result}

    elif tool == "send_whatsapp":
        args = tool_data["arguments"]
        result = send_whatsapp(
            args["phone"],
            args["message"]
        )
        return {"final_response": result}

    elif tool == "play_music":
        args = tool_data["arguments"]
        result = play_music(args["song"])
        return {"final_response": result}

    elif tool == "youtube_search":
        args = tool_data["arguments"]
        result = search_youtube(args["query"])
        return {"final_response": result}

    return {"final_response": "Tool execution failed."}