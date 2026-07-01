import React from 'react';

export default function ActionButton({ text }) {
  return <button className="btn btn-primary">{text}</button>;
}

export function LinkButton({ text, className, href = null, clickFunctionality = null }) {
  return (
    <a
      href={href || '#'}
      className={className}
      onClick={clickFunctionality}
    >
      {text}
    </a>
  );
}
