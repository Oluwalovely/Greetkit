import { pageMetadata } from "@/lib/site";
import { Admin } from "./admin";
import "./admin.css";
export const metadata = pageMetadata(
  "Analytics",
  "Private GreetKit reporting.",
  "/admin",
  true,
);
export default function AdminPage() {
  return <Admin />;
}
