import { redirect } from "next/navigation";

/** The movies games now live in the arcade on the start page, with their filter picked. */
export default function Page() {
  redirect("/?w=movies");
}
