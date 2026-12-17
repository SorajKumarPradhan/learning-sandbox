import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client";




const connectionString = process.env.DATABASE_URL;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function addDataToDb(username: string, password: string) {
  try {
    const res = await prisma.user.create({
      data: {
        name: username,
        password,
      },
    });
    console.log("user created successfully");
  } catch (err) {
    console.error(`error : something went wrong`);
  }
}

addDataToDb("rahul", "12345");
