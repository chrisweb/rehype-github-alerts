import { SKIP, visit } from "unist-util-visit";
import { isElement } from "hast-util-is-element";
import { fromHtml } from "hast-util-from-html";
const elementsWithoutAlerts = ["blockquote", "details", "div", "ol", "ul"];
const createIcon = (name, path) => {
  return `<svg class="octicon octicon-${name} mr-2" viewBox="0 0 16 16" version="1.1" width="16" height="16" aria-hidden="true"><path d="${path}"></path></svg>`;
};
const createDefaultAlerts = () => [
  {
    keyword: "NOTE",
    icon: createIcon("info", "M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8Zm8-6.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM6.5 7.75A.75.75 0 0 1 7.25 7h1a.75.75 0 0 1 .75.75v2.75h.25a.75.75 0 0 1 0 1.5h-2a.75.75 0 0 1 0-1.5h.25v-2h-.25a.75.75 0 0 1-.75-.75ZM8 6a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z"),
    title: "Note"
  },
  {
    keyword: "IMPORTANT",
    icon: createIcon("report", "M0 1.75C0 .784.784 0 1.75 0h12.5C15.216 0 16 .784 16 1.75v9.5A1.75 1.75 0 0 1 14.25 13H8.06l-2.573 2.573A1.458 1.458 0 0 1 3 14.543V13H1.75A1.75 1.75 0 0 1 0 11.25Zm1.75-.25a.25.25 0 0 0-.25.25v9.5c0 .138.112.25.25.25h2a.75.75 0 0 1 .75.75v2.19l2.72-2.72a.749.749 0 0 1 .53-.22h6.5a.25.25 0 0 0 .25-.25v-9.5a.25.25 0 0 0-.25-.25Zm7 2.25v2.5a.75.75 0 0 1-1.5 0v-2.5a.75.75 0 0 1 1.5 0ZM9 9a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z"),
    title: "Important"
  },
  {
    keyword: "WARNING",
    icon: createIcon("alert", "M6.457 1.047c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0 1 14.082 15H1.918a1.75 1.75 0 0 1-1.543-2.575Zm1.763.707a.25.25 0 0 0-.44 0L1.698 13.132a.25.25 0 0 0 .22.368h12.164a.25.25 0 0 0 .22-.368Zm.53 3.996v2.5a.75.75 0 0 1-1.5 0v-2.5a.75.75 0 0 1 1.5 0ZM9 11a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z"),
    title: "Warning"
  },
  {
    keyword: "TIP",
    icon: createIcon("light-bulb", "M8 1.5c-2.363 0-4 1.69-4 3.75 0 .984.424 1.625.984 2.304l.214.253c.223.264.47.556.673.848.284.411.537.896.621 1.49a.75.75 0 0 1-1.484.211c-.04-.282-.163-.547-.37-.847a8.456 8.456 0 0 0-.542-.68c-.084-.1-.173-.205-.268-.32C3.201 7.75 2.5 6.766 2.5 5.25 2.5 2.31 4.863 0 8 0s5.5 2.31 5.5 5.25c0 1.516-.701 2.5-1.328 3.259-.095.115-.184.22-.268.319-.207.245-.383.453-.541.681-.208.3-.33.565-.37.847a.751.751 0 0 1-1.485-.212c.084-.593.337-1.078.621-1.489.203-.292.45-.584.673-.848.075-.088.147-.173.213-.253.561-.679.985-1.32.985-2.304 0-2.06-1.637-3.75-4-3.75ZM5.75 12h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1 0-1.5ZM6 15.25a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 0 1.5h-2.5a.75.75 0 0 1-.75-.75Z"),
    title: "Tip"
  },
  {
    keyword: "CAUTION",
    icon: createIcon("stop", "M4.47.22A.749.749 0 0 1 5 0h6c.199 0 .389.079.53.22l4.25 4.25c.141.14.22.331.22.53v6a.749.749 0 0 1-.22.53l-4.25 4.25A.749.749 0 0 1 11 16H5a.749.749 0 0 1-.53-.22L.22 11.53A.749.749 0 0 1 0 11V5c0-.199.079-.389.22-.53Zm.84 1.28L1.5 5.31v5.38l3.81 3.81h5.38l3.81-3.81V5.31L10.69 1.5ZM8 4a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 8 4Zm0 8a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z"),
    title: "Caution"
  }
];
const rehypeGithubAlerts = (options) => {
  const internalOptions = {
    ...options,
    alerts: options?.alerts ?? createDefaultAlerts()
  };
  return (tree) => {
    visit(tree, "element", (node, index, parent) => {
      if (node.tagName === "blockquote" && parent && index !== void 0) {
        const alertElement = createAlert(node, internalOptions);
        if (alertElement !== null) {
          parent.children[index] = alertElement;
        }
      }
      return elementsWithoutAlerts.includes(node.tagName) ? SKIP : true;
    });
  };
};
const createAlert = (blockquote, options) => {
  const firstIndex = blockquote.children.findIndex((child) => {
    return !isIgnorable(child);
  });
  const firstParagraph = blockquote.children[firstIndex];
  if (!isElement(firstParagraph, "p")) {
    return null;
  }
  const header = extractHeader(firstParagraph, options.supportLegacy ?? false);
  if (header === null) {
    return null;
  }
  const alertOptions = options.alerts.find((alert) => {
    return alert.keyword.toUpperCase() === header.keyword.toUpperCase();
  });
  if (alertOptions === void 0) {
    return null;
  }
  const alertBodyChildren = blockquote.children.slice(firstIndex + 1);
  if (!header.content.every(isIgnorable)) {
    alertBodyChildren.unshift({ ...firstParagraph, children: header.content });
  }
  if (alertBodyChildren.every(isIgnorable)) {
    return null;
  }
  const build = options.build ?? defaultBuild;
  return build(alertOptions, alertBodyChildren);
};
const defaultBuild = (alertOptions, originalChildren) => {
  let alertIconElement;
  if (isElement(alertOptions.icon)) {
    alertIconElement = structuredClone(alertOptions.icon);
  } else {
    const alertIcon = fromHtml(
      alertOptions.icon,
      { fragment: true }
    ).children[0];
    if (isElement(alertIcon)) {
      alertIconElement = alertIcon;
    }
  }
  if (typeof alertIconElement === "undefined") {
    return null;
  }
  const titleElementContent = {
    type: "text",
    value: alertOptions.title
  };
  const alert = {
    type: "element",
    tagName: "div",
    properties: {
      className: [
        "markdown-alert",
        `markdown-alert-${alertOptions.keyword.toLowerCase()}`
      ]
    },
    children: [
      {
        type: "element",
        tagName: "p",
        properties: {
          className: [
            "markdown-alert-title"
          ]
        },
        children: [
          alertIconElement,
          titleElementContent
        ]
      },
      ...originalChildren
    ]
  };
  return alert;
};
const extractHeader = (paragraph, supportLegacy) => {
  const [first, ...siblings] = paragraph.children;
  if (supportLegacy && isElement(first, "strong")) {
    const [keyword] = first.children;
    if (keyword?.type !== "text") {
      return null;
    }
    return { keyword: keyword.value, content: removeLineBreak(siblings) ?? siblings };
  }
  if (first?.type !== "text") {
    return null;
  }
  const match = /^\[!([^\]]+)\][ \t]*/.exec(first.value);
  if (match?.[1] === void 0) {
    return null;
  }
  const rest = first.value.slice(match[0].length);
  if (rest === "" && siblings[0]?.type === "text") {
    return { keyword: match[1], content: removeNewLine(siblings) ?? siblings };
  }
  const content = removeLineBreak(rest === "" ? siblings : [{ type: "text", value: rest }, ...siblings]);
  return content === null ? null : { keyword: match[1], content };
};
const removeLineBreak = (nodes) => {
  const [first, ...siblings] = nodes;
  if (first === void 0 || nodes.every(isIgnorable)) {
    return [];
  }
  if (isElement(first, "br") || isRawHtml(first, /^<br\s*\/?>$/i)) {
    return removeNewLine(siblings) ?? siblings;
  }
  return removeNewLine(nodes);
};
const removeNewLine = (nodes) => {
  const [first, ...siblings] = nodes;
  if (first?.type !== "text" || !/^[\r\n]/.test(first.value)) {
    return null;
  }
  const value = first.value.replace(/^(\r\n|\r|\n)/, "");
  return value === "" ? siblings : [{ type: "text", value }, ...siblings];
};
const isIgnorable = (node) => {
  return node.type === "comment" || node.type === "text" && /^[ \t\r\n\f]*$/.test(node.value) || isRawHtml(node, /^<!--.*-->$/s);
};
const isRawHtml = (node, pattern) => {
  return node.type === "raw" && pattern.test(String(node.value));
};
var index_default = rehypeGithubAlerts;
export {
  index_default as default,
  defaultBuild,
  rehypeGithubAlerts
};
