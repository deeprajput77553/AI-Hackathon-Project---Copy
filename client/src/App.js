import { useState } from "react";

function App() {

  const [topic, setTopic] = useState("");
  const [result, setResult] = useState("");

  const generateNotes = async () => {

    const response = await fetch("http://localhost:5000/api/study", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ topic })
    });

    const data = await response.json();
    setResult(data.result);
  }

  return (
    <div style={{textAlign:"center", marginTop:"100px"}}>

      <h1>AI Study Notes Generator</h1>

      <input
        placeholder="Enter Topic"
        onChange={(e)=>setTopic(e.target.value)}
      />

      <br/><br/>

      <button onClick={generateNotes}>
        Generate Notes
      </button>

      <pre>{result}</pre>

    </div>
  );
}

export default App;
