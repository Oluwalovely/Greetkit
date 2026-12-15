import Link from "next/link";
import { Gift } from "lucide-react";
export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="GreetKit home">
      <Gift aria-hidden="true" strokeWidth={1.8} />
      <span>GreetKit</span>
    </Link>
  );
}
