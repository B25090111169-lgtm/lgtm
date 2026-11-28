import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface EntryBodyProps {
  bodyMd: string;
}

export function EntryBody({ bodyMd }: EntryBodyProps) {
  return (
    <div className="entry-body" data-entry-body>
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{bodyMd}</ReactMarkdown>
    </div>
  );
}
