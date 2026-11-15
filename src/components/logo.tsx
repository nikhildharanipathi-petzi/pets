import Image from "next/image";

export function Logo({ className = "h-8" }: { className?: string }) {
  return (
    <Image
      src="/logo.png"
      alt="Petzi"
      width={428}
      height={200}
      priority
      className={`w-auto ${className}`}
    />
  );
}
