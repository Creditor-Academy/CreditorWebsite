import { redirect } from "next/navigation";

/** /contact is canonically /contact-us. The 301 in next.config handles external traffic;
 *  this redirect() handles any Next.js client-side navigation to this path. */
export default function ContactRedirectPage() {
  redirect("/contact-us");
}
