import Link from "next/link";

export function NewsletterConsentFallback({ href }: { href: string }) {
  return (
    <div className="flex min-h-24 flex-col justify-center gap-3 py-2 text-sm text-[#f4efe2]/75">
      <p>Embedded forms are off. You can sign up directly on Sender without enabling them here.</p>
      <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 w-fit items-center rounded-full border border-[#c6a15b]/32 bg-[#c6a15b]/10 px-4 py-2.5 text-sm text-[#f4efe2] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d8c9a7]">
        Open the signup form on Sender
      </a>
      <Link href="/privacy-settings" className="w-fit rounded-sm underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d8c9a7]">
        Manage embedded form preferences
      </Link>
    </div>
  );
}
