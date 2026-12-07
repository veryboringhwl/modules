import { proxy } from "/hooks/runtime/proxy.ts";
import { React, ReactDOM, ReactQuery } from "/modules/std/libs/index.ts";

import { t } from "../../../shared/i18n.ts";
import { renderMarkdown } from "../services/markdownService.ts";

const isAbsoluteHttpUrl = (value: string) =>
  value.startsWith("http://") || value.startsWith("https://");

interface ShadowRootProps {
  mode: "open" | "closed";
  delegatesFocus: boolean;
  styleSheets: CSSStyleSheet[];
  children: React.ReactNode;
}

const ShadowRoot = ({ mode, delegatesFocus, styleSheets, children }: ShadowRootProps) => {
  const node = React.useRef<HTMLDivElement>(null);
  const [root, setRoot] = React.useState<ShadowRoot>(null!);

  React.useLayoutEffect(() => {
    if (!node.current) {
      return;
    }

    const shadow = node.current.attachShadow({
      mode,
      delegatesFocus
    });

    if (styleSheets.length > 0) {
      shadow.adoptedStyleSheets = styleSheets;
    }

    setRoot(shadow);
  }, [delegatesFocus, mode, styleSheets]);

  const content = root
    ? (ReactDOM.createPortal(children as any, root as any) as unknown as React.ReactNode)
    : null;
  return <div ref={node}>{content}</div>;
};

export const RemoteMarkdown = ({
  url,
  emptyText = t("marketplace.state.noReadme")
}: {
  url?: string | undefined;
  emptyText?: string | undefined;
}) => {
  const query = ReactQuery.useQuery({
    queryKey: ["mkp-remote-markdown", url],
    queryFn: async () => {
      if (!url) {
        return null;
      }

      let request: RequestInfo | URL;
      if (isAbsoluteHttpUrl(url)) {
        request = proxy(url);
      } else {
        request = url;
      }

      const markdown = await fetch(request).then((response) => response.text());
      return await renderMarkdown(markdown);
    },
    enabled: !!url
  });

  if (!url) {
    return <div className="mkp-state">{emptyText}</div>;
  }

  const fixRelativeImports = (markdown: string) =>
    markdown.replace(/(src|href)="\.\//g, `$1="${url}/../`);

  switch (query.status) {
    case "pending":
      return <div className="mkp-state">{t("marketplace.state.loadingReadme")}</div>;
    case "error":
      return (
        <div className="mkp-state mkp-state--error">{t("marketplace.state.failedReadme")}</div>
      );
    case "success": {
      const html = query.data ? fixRelativeImports(query.data) : emptyText;
      return (
        <ShadowRoot delegatesFocus={true} mode="open" styleSheets={[]}>
          <style>{`
            :host { color: var(--spice-text, #fff); font: 14px/1.5 var(--font-family, sans-serif); }
            #module-readme { overflow-wrap: anywhere; }
            #module-readme h1, #module-readme h2, #module-readme h3 { line-height: 1.25; }
            #module-readme a { color: var(--spice-button, #1ed760); }
            #module-readme img { max-width: 100%; height: auto; }
            #module-readme pre, #module-readme code { font-family: monospace; }
            #module-readme pre { overflow-x: auto; padding: 12px; background: rgba(0,0,0,.25); border-radius: 6px; }
            #module-readme blockquote { margin-left: 0; padding-left: 12px; border-left: 3px solid var(--spice-subtext, #888); }
            #module-readme table { border-collapse: collapse; }
            #module-readme th, #module-readme td { border: 1px solid rgba(255,255,255,.2); padding: 4px 8px; }
          `}</style>
          <div
            className="select-text"
            dangerouslySetInnerHTML={{ __html: html }}
            id="module-readme"
          />
        </ShadowRoot>
      );
    }
  }
};
