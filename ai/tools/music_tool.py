import webbrowser

def play_music(song: str):
    query = song.replace(" ", "+")
    url = f"https://www.youtube.com/results?search_query={query}"
    webbrowser.open(url)
    return f"Playing {song} on YouTube."