from tools.email_tool import send_email
from config import EMAIL_ADDRESS

result = send_email(
    EMAIL_ADDRESS,
    "AI Agent Test Email",
    "Hello 👋\n\nThis is a test email sent by your AI Agent system."
)

print("Result:", result)