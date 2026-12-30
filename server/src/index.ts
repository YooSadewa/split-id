import express from "express";

const app = express();
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ message: "splitId API jalan" });
});

app.listen(3000, () => console.log("http://localhost:3000"));