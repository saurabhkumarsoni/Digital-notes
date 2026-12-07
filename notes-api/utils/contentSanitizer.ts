import sanitizeHtml from "sanitize-html";

// Lazy load marked (ESM module)
let marked: typeof import("marked").marked;
async function getMarked() {
  if (!marked) {
    const markedModule = await import("marked");
    marked = markedModule.marked;
    // Configure marked for security
    marked.setOptions({
      gfm: true, // GitHub Flavored Markdown
      breaks: true, // Convert \n to <br>
    });
  }
  return marked;
}

// HTML sanitization options
const sanitizeOptions: sanitizeHtml.IOptions = {
  allowedTags: [
    "h1", "h2", "h3", "h4", "h5", "h6",
    "p", "br", "hr",
    "ul", "ol", "li",
    "blockquote", "pre", "code",
    "strong", "em", "u", "s", "del", "ins",
    "a", "img",
    "table", "thead", "tbody", "tr", "th", "td",
    "div", "span",
  ],
  allowedAttributes: {
    a: ["href", "title", "target", "rel"],
    img: ["src", "alt", "title", "width", "height"],
    code: ["class"], // For syntax highlighting
    "*": ["class", "id"], // Allow class and id on all tags
  },
  allowedSchemes: ["http", "https", "mailto"],
  allowedSchemesByTag: {
    img: ["http", "https", "data"], // Allow data URIs for images
  },
  transformTags: {
    a: (tagName, attribs) => {
      // Add rel="noopener noreferrer" to external links
      return {
        tagName: "a",
        attribs: {
          ...attribs,
          rel: "noopener noreferrer",
          target: attribs.target || "_blank",
        },
      };
    },
  },
};

/**
 * Sanitize HTML content to prevent XSS attacks
 */
export function sanitizeHtmlContent(html: string): string {
  return sanitizeHtml(html, sanitizeOptions);
}

/**
 * Convert Markdown to sanitized HTML
 */
export async function markdownToHtml(markdown: string): Promise<string> {
  const markedFn = await getMarked();
  const html = (await markedFn(markdown)) as string;
  return sanitizeHtmlContent(html);
}

/**
 * Process content based on content type
 * Returns sanitized content safe for storage
 */
export function processContent(content: string, contentType: "plain" | "markdown" | "html"): string {
  switch (contentType) {
    case "plain":
      // Plain text - no processing needed
      return content;
    case "markdown":
      // Store markdown as-is (we'll convert on read if needed)
      return content;
    case "html":
      // Sanitize HTML to prevent XSS
      return sanitizeHtmlContent(content);
    default:
      return content;
  }
}

/**
 * Validate content based on content type
 */
export function validateContent(content: string, contentType: "plain" | "markdown" | "html"): boolean {
  if (!content || content.trim().length < 10) {
    return false;
  }

  if (contentType === "html") {
    // Check if HTML has actual text content after sanitization
    const sanitized = sanitizeHtmlContent(content);
    const textContent = sanitized.replace(/<[^>]*>/g, "").trim();
    return textContent.length >= 10;
  }

  return true;
}
