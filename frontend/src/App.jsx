import { useState } from "react";
import LiveTestingScreen from "./components/webRTC";

function App() {
  const [wsUrl, setWsUrl] = useState(null);

  const startSession = async () => {
    const res = await fetch("http://localhost:5000/start-session", {
      method: "POST",
    });

    const data = await res.json();
    setWsUrl(data.wsUrl);
  };

  return (
    <div>
      <button onClick={startSession}>Start Session</button>

      {wsUrl && <LiveTestingScreen wsUrl={wsUrl} />}
    </div>
  );
}

export default App;
