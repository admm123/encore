import { redirect } from "next/navigation";

/** The world games now live in the arcade on the start page, with their filter picked. */
export default function Page() {
  redirect("/?w=world");
}
