export default function Logo({ className }: { className: string }) {
  return <img src="/logo.jpg" alt="Jiu Rat" width={480} height={480} className={`rounded-[22%] ${className}`} />
}
