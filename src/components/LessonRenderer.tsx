import React from 'react';

interface LessonRendererProps {
  content: string;
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          style={{
            background: '#f1f5f9',
            padding: '2px 6px',
            borderRadius: '4px',
            fontSize: '0.88em',
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const LessonRenderer: React.FC<LessonRendererProps> = ({ content }) => {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let listItems: { ordered: boolean; text: string }[] = [];

  const flushList = (keyPrefix: string) => {
    if (listItems.length === 0) return;
    const isOrdered = listItems[0].ordered;
    const items = listItems.map((item, idx) => (
      <li key={`${keyPrefix}-li-${idx}`}>{renderInlineFormatting(item.text)}</li>
    ));
    elements.push(
      isOrdered ? (
        <ol key={`${keyPrefix}-ol`}>{items}</ol>
      ) : (
        <ul key={`${keyPrefix}-ul`}>{items}</ul>
      )
    );
    listItems = [];
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`empty-${index}`);
      return;
    }

    if (line.startsWith('# ')) {
      flushList(`h1-${index}`);
      elements.push(<h1 key={`h1-${index}`}>{renderInlineFormatting(line.slice(2))}</h1>);
    } else if (line.startsWith('## ')) {
      flushList(`h2-${index}`);
      elements.push(<h2 key={`h2-${index}`}>{renderInlineFormatting(line.slice(3))}</h2>);
    } else if (line.startsWith('- ')) {
      if (listItems.length > 0 && listItems[0].ordered) flushList(`switch-${index}`);
      listItems.push({ ordered: false, text: line.slice(2) });
    } else if (/^\d+\.\s+/.test(line)) {
      if (listItems.length > 0 && !listItems[0].ordered) flushList(`switch-${index}`);
      listItems.push({ ordered: true, text: line.replace(/^\d+\.\s+/, '') });
    } else {
      flushList(`p-${index}`);
      elements.push(<p key={`p-${index}`}>{renderInlineFormatting(line)}</p>);
    }
  });

  flushList('end');

  return <div className="lesson-prose">{elements}</div>;
};
