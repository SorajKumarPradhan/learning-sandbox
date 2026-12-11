"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Signup() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();
  return (
    <div className="border py-4 px-6 rounded-sm flex flex-col h-[50%] w-[30%]">
      <label htmlFor="username">username</label>
      <input
        className="border py-2 px-6 rounded-sm "
        type="text"
        id="username"
        name="username"
        placeholder="username..."
        onChange={(e) => setUsername(e.target.value)}
      />
      <label htmlFor="password">password</label>
      <input
        className="border py-2 px-6 rounded-sm "
        type="password"
        id="password"
        name="password"
        placeholder="password..."
        onChange={(e) => setPassword(e.target.value)}
      />
      <button
        className="border py-1 px-6 cursor-pointer mt-3"
        onClick={async () => {
          await axios.post("http://localhost:3000/api/user", {
            username,
            password,
          });
          router.push("/");
        }}
      >
        submit
      </button>
    </div>
  );
}
