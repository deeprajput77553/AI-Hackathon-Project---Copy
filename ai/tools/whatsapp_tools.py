import pywhatkit

def send_whatsapp(phone: str, message: str):
    """
    Sends WhatsApp message using WhatsApp Web.
    phone must include country code with + sign.
    Example: +919876543210
    """

    pywhatkit.sendwhatmsg_instantly(
        phone_no=phone,
        message=message,
        wait_time=15,
        tab_close=True                  
    )

    return "WhatsApp message sent using personal account."