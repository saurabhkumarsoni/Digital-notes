import { sanitizeHtmlContent, markdownToHtml, processContent, validateContent } from "@/utils/contentSanitizer";

describe("Content Sanitizer", () => {
  describe("sanitizeHtmlContent", () => {
    it("should allow safe HTML tags", () => {
      const html = "<p>Hello <strong>World</strong></p>";
      const result = sanitizeHtmlContent(html);
      expect(result).toBe("<p>Hello <strong>World</strong></p>");
    });

    it("should remove script tags", () => {
      const html = '<p>Hello</p><script>alert("XSS")</script>';
      const result = sanitizeHtmlContent(html);
      expect(result).not.toContain("<script>");
      expect(result).not.toContain("alert");
    });

    it("should remove onclick attributes", () => {
      const html = '<p onclick="alert(\'XSS\')">Click me</p>';
      const result = sanitizeHtmlContent(html);
      expect(result).not.toContain("onclick");
    });

    it("should sanitize links and add rel attributes", () => {
      const html = '<a href="https://example.com">Link</a>';
      const result = sanitizeHtmlContent(html);
      expect(result).toContain('rel="noopener noreferrer"');
      expect(result).toContain('target="_blank"');
    });

    it("should allow images with safe attributes", () => {
      const html = '<img src="https://example.com/image.jpg" alt="Test">';
      const result = sanitizeHtmlContent(html);
      expect(result).toContain("<img");
      expect(result).toContain('src="https://example.com/image.jpg"');
      expect(result).toContain('alt="Test"');
    });

    it("should remove dangerous protocols", () => {
      const html = '<a href="javascript:alert(\'XSS\')">Click</a>';
      const result = sanitizeHtmlContent(html);
      expect(result).not.toContain("javascript:");
    });
  });

  describe("markdownToHtml", () => {
    it("should convert markdown to HTML", async () => {
      const markdown = "# Hello World\n\nThis is **bold** text.";
      const result = await markdownToHtml(markdown);
      expect(result).toContain("<h1");
      expect(result).toContain("Hello World");
      expect(result).toContain("<strong>bold</strong>");
    });

    it("should sanitize converted HTML", async () => {
      const markdown = '[Link](javascript:alert("XSS"))';
      const result = await markdownToHtml(markdown);
      expect(result).not.toContain("javascript:");
    });

    it("should handle lists", async () => {
      const markdown = "- Item 1\n- Item 2\n- Item 3";
      const result = await markdownToHtml(markdown);
      expect(result).toContain("<ul>");
      expect(result).toContain("<li>");
    });

    it("should handle code blocks", async () => {
      const markdown = "```javascript\nconst x = 1;\n```";
      const result = await markdownToHtml(markdown);
      expect(result).toContain("<code");
      expect(result).toContain("const x = 1;");
    });
  });

  describe("processContent", () => {
    it("should return plain text unchanged", () => {
      const content = "This is plain text content for the note.";
      const result = processContent(content, "plain");
      expect(result).toBe(content);
    });

    it("should return markdown unchanged", () => {
      const content = "# Hello\n\nThis is **markdown** content.";
      const result = processContent(content, "markdown");
      expect(result).toBe(content);
    });

    it("should sanitize HTML content", () => {
      const content = '<p>Hello</p><script>alert("XSS")</script>';
      const result = processContent(content, "html");
      expect(result).toContain("<p>Hello</p>");
      expect(result).not.toContain("<script>");
    });
  });

  describe("validateContent", () => {
    it("should validate plain text with sufficient length", () => {
      const content = "This is valid plain text content.";
      expect(validateContent(content, "plain")).toBe(true);
    });

    it("should reject plain text that is too short", () => {
      const content = "Short";
      expect(validateContent(content, "plain")).toBe(false);
    });

    it("should validate markdown content", () => {
      const content = "# Valid Markdown\n\nWith enough content.";
      expect(validateContent(content, "markdown")).toBe(true);
    });

    it("should validate HTML with text content", () => {
      const content = "<p>This is valid HTML content with enough text.</p>";
      expect(validateContent(content, "html")).toBe(true);
    });

    it("should reject HTML with insufficient text content", () => {
      const content = "<p>Short</p>";
      expect(validateContent(content, "html")).toBe(false);
    });

    it("should reject empty or whitespace-only content", () => {
      expect(validateContent("", "plain")).toBe(false);
      expect(validateContent("   ", "plain")).toBe(false);
      expect(validateContent("\n\n", "markdown")).toBe(false);
    });
  });
});
