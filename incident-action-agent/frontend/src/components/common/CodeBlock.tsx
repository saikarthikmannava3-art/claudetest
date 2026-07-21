import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  language?: string;
  maxHeight?: string;
}

export const CodeBlock = ({ code, language = 'text', maxHeight = '400px' }: CodeBlockProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group">
      <div className="absolute top-2 right-2 z-10">
        <button
          onClick={handleCopy}
          className="p-2 rounded-md bg-primary-800 text-white hover:bg-primary-700 transition-colors opacity-0 group-hover:opacity-100"
          title="Copy to clipboard"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>

      <pre
        className="bg-sephora-dark-gray text-primary-100 p-4 rounded-lg overflow-auto font-mono text-sm"
        style={{ maxHeight }}
      >
        <code className={`language-${language}`}>{code}</code>
      </pre>
    </div>
  );
};
