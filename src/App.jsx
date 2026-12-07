import React, { useEffect } from 'react';
import parse, { attributesToProps, domToReact } from 'html-react-parser';
import siteMarkup from './site.html?raw';
import './styles.css';

const bodyMarkup = siteMarkup
  .replace(/\r\n?/g, '\n')
  .replace(/^\s*<body>\s*|\s*<\/body>\s*$/gi, '');

function parseArguments(source, event) {
  if (!source.trim()) return [];

  return source.split(',').map((argument) => {
    const value = argument.trim();
    if (value === 'event') return event;
    if (value === 'this') return event.currentTarget;
    if (/^(['"]).*\1$/.test(value)) return value.slice(1, -1);
    if (/^-?\d+(?:\.\d+)?$/.test(value)) return Number(value);
    throw new Error(`Unsupported inline action argument: ${value}`);
  });
}

function runInlineAction(expression, event) {
  const conditional = expression.match(
    /^if\s*\(\s*event\.target\s*===\s*this\s*\)\s*(.+)$/s,
  );
  if (conditional) {
    if (event.target === event.currentTarget) {
      runInlineAction(conditional[1], event);
    }
    return;
  }

  for (const statement of expression.split(';').map((part) => part.trim()).filter(Boolean)) {
    if (statement === 'event.stopPropagation()') {
      event.stopPropagation();
      continue;
    }

    const match = statement.match(/^([A-Za-z_$][\w$]*)\((.*)\)$/s);
    if (!match) throw new Error(`Unsupported inline action: ${statement}`);

    const action = window[match[1]];
    if (typeof action !== 'function') {
      throw new Error(`Portfolio action "${match[1]}" is not available.`);
    }

    action(...parseArguments(match[2], event));
  }
}

const parseOptions = {
  replace(node) {
    if (node.type !== 'tag') return;
    const { onclick, onsubmit, ...attributes } = node.attribs;
    const fallbackId = attributes['data-fallback'];
    if (!onclick && !onsubmit && !fallbackId) return;

    const props = attributesToProps(attributes);
    if (attributes.fetchpriority) {
      props.fetchPriority = attributes.fetchpriority;
      delete props.fetchpriority;
    }
    if (onclick) props.onClick = (event) => runInlineAction(onclick, event);
    if (onsubmit) props.onSubmit = (event) => runInlineAction(onsubmit, event);
    if (fallbackId) {
      props.onError = (event) => {
        event.currentTarget.style.display = 'none';
        const fallback = document.getElementById(fallbackId);
        if (fallback) fallback.style.display = 'flex';
      };
    }

    if (node.name === 'img') return React.createElement(node.name, props);

    return React.createElement(
      node.name,
      props,
      domToReact(node.children, parseOptions),
    );
  },
};

export default function App() {
  useEffect(() => {
    const script = document.createElement('script');
    script.src = '/legacy.js';
    script.async = true;
    script.onerror = () => {
      console.error('Could not load the portfolio interaction script.');
    };
    document.body.appendChild(script);

    return () => script.remove();
  }, []);

  return <>{parse(bodyMarkup, parseOptions)}</>;
}
