import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import path from "path";
import jwt from "jsonwebtoken";
const app = express();
const JWT_SECRET = "sj123";

app.use(cookieParser());
app.use(express.json());
app.use(
  cors({
    credentials: true,
    origin: "http://localhost:5173",
  }),
);

app.post("/signin", (req, res) => {
  const username = req.body.username;
  const email = req.body.email;

  const token = jwt.sign({ id: 1 }, JWT_SECRET) as any;
  res.cookie("token", token);
  res.send("logged In!");
});

app.get("/user", (req, res) => {
  const token = req.cookies.token;
  const decoded = jwt.verify(token, JWT_SECRET) as any;
  res.send({
    id: decoded.id,
  });
});

app.post("/logout", (req, res) => {
  res.cookie("token", "abs");
  res.json({
    msg: "logged out",
  });
});

app.listen(3000);
