import { createProject } from "@/app/projects/actions";
import { ProjectForm } from "@/components/ProjectForm";

export default function NewProjectPage() {
  return <ProjectForm action={createProject} discardHref="/" />;
}
