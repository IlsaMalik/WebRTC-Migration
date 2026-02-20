import express from "express";
import Docker from "dockerode";
import { v4 as uuid } from "uuid";
import cors from "cors";

const app = express();
app.use(cors());
const docker = new Docker();

app.post("/start-session", async (req, res) => {
  const sessionId = uuid();
  const port = 9000 + Math.floor(Math.random() * 1000);

  const container = await docker.createContainer({
    Image: "m1k1o/neko:chromium",
    name: `neko_${sessionId}`,
    Env: [
      "NEKO_SCREEN=1920x1080@30",
      "NEKO_PASSWORD=user",
      "NEKO_PASSWORD_ADMIN=admin",
    ],
    ExposedPorts: { "8080/tcp": {} },
    HostConfig: {
      PortBindings: {
        "8080/tcp": [{ HostPort: port.toString() }],
      },
    },
  });

  await container.start();

  res.json({
    sessionId,
    wsUrl: `ws://localhost:${port}/ws`,
    httpUrl: `http://localhost:${port}`,

  });
});
app.delete("/stop-session/:id", async (req, res) => {
  const container = docker.getContainer(`neko_${req.params.id}`);
  await container.stop();
  await container.remove();
  res.sendStatus(200);
});
app.listen(5000, () => {
  console.log("🚀 Backend running on http://localhost:5000");
});