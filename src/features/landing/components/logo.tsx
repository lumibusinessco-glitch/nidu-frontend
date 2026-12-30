import Image from "next/image";

import Link from "next/link";

export function Logo({ href = "#inicio" }: { href?: string }) {
  return (
    <Link className="logo" href={href} aria-label="Nidú, inicio">
      <Image src="/brand/nidu-mark.svg" alt="" width={50} height={40} />
      <span className="wordmark">nidú<span>.</span></span>
    </Link>
  );
}
