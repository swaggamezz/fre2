import ReactMarkdown from "react-markdown";

export default function MarkdownContent({ content }: { content: string }) {
  return (
    <div className="prose prose-sm max-w-none text-black/75 prose-headings:font-serif prose-headings:text-brand-dark prose-strong:text-brand-dark prose-a:text-brand-dark">
      <ReactMarkdown>{content}</ReactMarkdown>
    </div>
  );
}
