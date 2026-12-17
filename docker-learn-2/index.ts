import express from "express";
import type { Request, Response } from "express";
import { PrismaClient } from "./generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const app = express();

const PORT = 3000;
//prisma client
const connectionString = process.env.DATABASE_URL;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

app.use(express.json());
app.get("/users", async (req: Request, res: Response) => {
  try {
    const userData = await prisma.user.findMany();
    if (!userData) {
      res.json({
        msg: "no user found !!",
      });
    }
    res.json({
      user: userData,
      msg: "find users successfully",
    });
  } catch (err) {
    throw err;
  }
});

app.post("/signup", async (req: Request, res: Response) => {
  const body = req.body;

  try {
    const response = await prisma.user.create({
      data: {
        username: body.username,
        email: body.email,
        password: body.password,
      },
      select: {
        username: true,
      },
    });
    if (!response) {
      res.json({
        msg: "something went wrong !",
      });
    }
    res.json({
      msg: `user with username :${response.username} is created successfully`,
    });
  } catch (err) {
    res.json({
      msg: "user already exists!",
    });
  }
});

app.listen(PORT, () => {
  console.log("sever start on port 3000");
});
