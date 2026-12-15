import { describe, expect, it } from "vitest";
import { sanitizeDownloadFilename, validateImageDimensions } from "../limits";

describe("sanitizeDownloadFilename", () => {
  it("strips paths and odd characters", () => {
    expect(sanitizeDownloadFilename("../../etc/pa<ss>wd.jpg")).toBe("pa_ss_wd.jpg");
    expect(sanitizeDownloadFilename("photo.heic")).toBe("photo.png");
    expect(sanitizeDownloadFilename(null)).toBe("meancolors-photo.png");
  });
});

describe("validateImageDimensions", () => {
  it("accepts normal images and rejects huge ones", () => {
    expect(validateImageDimensions(4000, 3000)).toBeNull();
    expect(validateImageDimensions(10000, 10)).toMatch(/or smaller/);
  });
});
