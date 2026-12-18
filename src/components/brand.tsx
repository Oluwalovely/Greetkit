import Link from "next/link";
import Image from "next/image";
export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="GreetKit home">
      <Image
        className="brand-logo"
        src="/brand/greetkit-logo.svg"
        alt="GreetKit"
        width={765}
        height={214}
        loading="eager"
        unoptimized
      />
    </Link>
  );
}
