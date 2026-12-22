import { getInitialJSONFromSearch } from "@/containers/editor/editor/url";

describe("editor URL params", () => {
  test("reads encoded xml param", () => {
    const xml = "<root><item>1</item></root>";

    expect(getInitialJSONFromSearch(`?xml=${encodeURIComponent(xml)}`)).toBe(xml);
  });

  test("returns undefined when xml param is absent", () => {
    expect(getInitialJSONFromSearch("?foo=bar")).toBeUndefined();
  });
});
