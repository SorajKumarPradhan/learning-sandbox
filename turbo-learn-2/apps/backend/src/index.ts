import express from "express";
const app = express();

app.get("/health", (req, res) => {
  res.json({
    msg: "good",
  });
});

app.listen(3003, () => {
  console.log("app start on port 3003");
});
