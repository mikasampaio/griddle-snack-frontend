import axios from "axios";

// CodeBurger API base URL — override with VITE_API_URL in .env
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:3001",
});
