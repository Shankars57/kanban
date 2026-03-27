import { redirect } from "next/navigation";
import { DEFAULT_BOARD_ID } from "@/lib/constants";

export default function BoardIndexPage() {
  redirect(`/board/${DEFAULT_BOARD_ID}`);
}
