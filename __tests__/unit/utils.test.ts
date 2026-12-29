import {
  calculateAge,
  formatDate,
  formatHeight,
  formatCurrency,
  slugify,
  truncate,
  parseJsonSafely,
  maskEmail,
  maskPhone,
  getRateLimitKey,
} from "@/lib/utils";
import { getRateLimitKey as getRLKey } from "@/lib/rate-limit";

describe("calculateAge", () => {
  it("returns correct age for a known birth date", () => {
    const dob = new Date();
    dob.setFullYear(dob.getFullYear() - 30);
    expect(calculateAge(dob)).toBe(30);
  });

  it("returns 0 for today's date (not yet birthday this year)", () => {
    const today = new Date();
    expect(calculateAge(today)).toBe(0);
  });
});

describe("formatDate", () => {
  it("formats a date string with default pattern", () => {
    const result = formatDate("2000-01-15");
    expect(result).toBe("15 Jan 2000");
  });

  it("accepts a custom pattern", () => {
    const result = formatDate("2000-01-15", "yyyy/MM/dd");
    expect(result).toBe("2000/01/15");
  });
});

describe("formatHeight", () => {
  it("converts 170 cm to feet and inches", () => {
    const result = formatHeight(170);
    expect(result).toContain("5'7\"");
    expect(result).toContain("170 cm");
  });

  it("converts 182 cm correctly", () => {
    const result = formatHeight(182);
    expect(result).toContain("6'0\"");
  });
});

describe("formatCurrency", () => {
  it("formats 100000 paise as ₹1,000", () => {
    const result = formatCurrency(100000);
    expect(result).toContain("1,000");
  });

  it("formats 50000 paise as ₹500", () => {
    const result = formatCurrency(50000);
    expect(result).toContain("500");
  });

  it("formats 0 as ₹0", () => {
    const result = formatCurrency(0);
    expect(result).toContain("0");
  });
});

describe("slugify", () => {
  it("lowercases and replaces spaces with hyphens", () => {
    expect(slugify("Hello World")).toBe("hello-world");
  });

  it("strips special characters", () => {
    expect(slugify("Café & Bistro!")).toBe("caf-bistro");
  });

  it("collapses multiple hyphens", () => {
    expect(slugify("a  --  b")).toBe("a-b");
  });

  it("strips leading and trailing hyphens", () => {
    expect(slugify("--hello--")).toBe("hello");
  });
});

describe("truncate", () => {
  it("returns original string when shorter than max", () => {
    expect(truncate("short", 10)).toBe("short");
  });

  it("returns original string when exactly at max", () => {
    expect(truncate("exactly10!", 10)).toBe("exactly10!");
  });

  it("truncates and adds ellipsis when over max", () => {
    const result = truncate("this is a long string", 10);
    expect(result).toBe("this is a …");
    expect(result.length).toBe(11);
  });
});

describe("parseJsonSafely", () => {
  it("parses valid JSON", () => {
    expect(parseJsonSafely('{"key":"value"}', null)).toEqual({ key: "value" });
  });

  it("returns fallback for invalid JSON", () => {
    expect(parseJsonSafely("not json", [])).toEqual([]);
  });

  it("returns fallback for null input", () => {
    expect(parseJsonSafely(null, "default")).toBe("default");
  });

  it("returns fallback for undefined input", () => {
    expect(parseJsonSafely(undefined, 42)).toBe(42);
  });
});

describe("maskEmail", () => {
  it("masks the local part keeping first 2 chars", () => {
    const result = maskEmail("alice@example.com");
    expect(result).toBe("al***@example.com");
  });

  it("preserves the domain", () => {
    const result = maskEmail("bob@rishta.app");
    expect(result).toContain("@rishta.app");
  });
});

describe("maskPhone", () => {
  it("masks middle digits of a 10-digit phone", () => {
    const result = maskPhone("9876543210");
    expect(result).toBe("987****210");
  });

  it("returns *** for very short phones", () => {
    expect(maskPhone("123")).toBe("***");
  });
});

describe("getRateLimitKey", () => {
  it("combines prefix and identifier with colon", () => {
    expect(getRLKey("register", "user-id-123")).toBe("register:user-id-123");
  });

  it("handles IP address identifiers", () => {
    expect(getRLKey("report", "192.168.1.1")).toBe("report:192.168.1.1");
  });
});
