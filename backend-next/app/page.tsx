import axios from "axios";

async function getUserDetails() {
  await new Promise((r) => setTimeout(r, 5000));
  const response = await axios.get("http://localhost:3000/api/user");

  return response.data;
}
export default async function Home() {
  const userData = await getUserDetails();

  return (
    <>
      <div>
        <h1>{userData.name}</h1>
        <p>{userData.email}</p>
      </div>
    </>
  );
}
