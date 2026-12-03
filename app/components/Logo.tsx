import Image from "next/image";

const LOGO_PATH = "/logo.jpeg";

type LogoProps = {
  priority?: boolean;
  className?: string;
};

export default function Logo({ priority = false, className = "" }: LogoProps) {
  return (
    <Image
      src={LOGO_PATH}
      width={1205}
      height={370}
      alt="Signature Group"
      priority={priority}
      className={`h-auto w-full ${className}`}
    />
  );
}
