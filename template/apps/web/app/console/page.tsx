import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Page } from "ui";
import { projectReadme } from "./readme";

export default function ConsoleDashboard() {
  const readme = projectReadme();
  return (
    <Page>
      <article className="prose prose-invert prose-zinc prose-sm max-w-none prose-a:text-orange-400 prose-pre:border prose-pre:border-zinc-800 prose-pre:bg-zinc-900 prose-pre:text-base [&_pre_code]:text-base">
        <Markdown remarkPlugins={[remarkGfm]}>{readme}</Markdown>
      </article>
    </Page>
  );
}
