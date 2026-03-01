import { useState } from "react";

export default function SourcesPage() {
  const [topic, setTopic] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    if (!topic) return alert("Enter a topic");
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/api/externalsources/all/${encodeURIComponent(topic)}`);
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "20px", color: "#e0e0e0" }}>
      <h1>External Sources</h1>
      <input
        placeholder="Enter topic"
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
        style={{ padding: "8px", marginRight: "10px", borderRadius: "5px" }}
      />
      <button onClick={fetchData} style={{ padding: "8px 16px" }}>Fetch Data</button>

      {loading && <p>Loading...</p>}

      {data && (
        <div style={{ marginTop: "20px" }}>
          <h2>Wikipedia</h2>
          <p><strong>Title:</strong> {data.wikipedia.title}</p>
          <p>{data.wikipedia.summary}</p>
          <a href={data.wikipedia.url} target="_blank" rel="noreferrer">Read more</a>

          <h2>W3Schools</h2>
          <p>{data.w3schools.content}</p>
          <a href={data.w3schools.url} target="_blank" rel="noreferrer">Read more</a>

          <h2>Greek For Greeks</h2>
          <p>{data.greekforgreeks.content}</p>
          <a href={data.greekforgreeks.url} target="_blank" rel="noreferrer">Read more</a>
        </div>
      )}
    </div>
  );
}