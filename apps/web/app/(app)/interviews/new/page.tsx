import type { Metadata } from "next";
import { PageHeader } from "@/components/app/card";
import { NewInterview } from "@/components/app/new-interview";

export const metadata: Metadata = { title: "New interview" };

export default async function NewInterviewPage({ searchParams }: { searchParams: Promise<{ repo?: string; id?: string }> }) {
  const { repo, id } = await searchParams;
  return (
    <>
      <PageHeader
        title="New interview"
        description="Pick the kind of interview, a role and a length. We write the questions, you take the call."
      />
      <NewInterview initialRepo={repo} initialId={id} />
    </>
  );
}
