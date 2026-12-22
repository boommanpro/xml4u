import { rootMarker } from "@/lib/idgen";
import { ParseOptions, isEquals, Node, getRawValue, isIterable } from "@/lib/parser";
import { parseXML } from "@/lib/parser/parse";

function expectEq(text: string, expected: string, options: ParseOptions = {}) {
  const tree = parseXML(text, options);
  expect(tree.hasError()).toEqual(false);
  expect(tree.stringify(options)).toEqual(expected);

  const check = (node: Node) => {
    expect(node.id.startsWith(rootMarker)).toEqual(true);
    // For XML a leaf's range covers the whole element (`<k>v</k>`), not just
    // its text, and positions are only filled in by the stringify call above.
    if (!isIterable(node) && node.length > 0) {
      expect(tree.text.substring(node.offset, node.offset + node.length)).toContain(getRawValue(node));
    }
    tree.mapChildren(node, (child) => check(child));
  };

  check(tree.root());
}

describe("parseXML", () => {
  // stringify rebuilds the document from the tree, so a parse -> stringify
  // round trip keeps every element (and normalizes self-closing tags).
  test("simple element with text", () => {
    expectEq("<root>hello</root>", "<root>hello</root>");
  });

  test("element with attributes", () => {
    // Elements with attributes become object nodes, tags are preserved
    expectEq('<root attr="value">text</root>', '<root attr="value">text</root>');
  });

  test("nested elements", () => {
    expectEq("<root><child>text</child></root>", "<root><child>text</child></root>");
  });

  test("self-closing tag", () => {
    // A self-closing tag comes back as an open / close pair
    expectEq("<root />", "<root></root>");
  });

  test("multiple child elements with same name (becomes array)", () => {
    expectEq("<root><item>1</item><item>2</item></root>", "<root><item>1</item><item>2</item></root>");
  });

  test("element with attribute and child elements", () => {
    expectEq('<root id="1"><name>test</name></root>', '<root id="1"><name>test</name></root>');
  });

  test("deeply nested elements", () => {
    expectEq("<a><b><c>deep</c></b></a>", "<a><b><c>deep</c></b></a>");
  });

  test("element with multiple attributes", () => {
    expectEq('<root a="1" b="2">text</root>', '<root a="1" b="2">text</root>');
  });

  test("numeric and boolean looking text stays text", () => {
    const tree = parseXML("<root><v>1.10</v><z>02134</z><b>true</b></root>");
    expect(tree.hasError()).toEqual(false);
    expect(tree.node("$/root/v")?.value).toBe("1.10");
    expect(tree.node("$/root/z")?.value).toBe("02134");
    expect(tree.node("$/root/b")?.value).toBe("true");
  });
});

describe("stringify format", () => {
  test("format with indentation", () => {
    const tree = parseXML('<root attr="value"><child>text</child></root>');
    expect(tree.stringify({ format: true })).toEqual('<root attr="value">\n  <child>text</child>\n</root>');
  });

  test("minify", () => {
    const tree = parseXML('<root attr="value">text</root>');
    expect(tree.stringify({ format: "minify" })).toEqual('<root attr="value">text</root>');
  });
});

describe("stringify sort", () => {
  test("sort child elements ascending", () => {
    const tree = parseXML("<root><c>3</c><a>1</a><b>2</b></root>");
    expect(tree.stringify({ sort: "asc" })).toEqual("<root><a>1</a><b>2</b><c>3</c></root>");
  });

  test("sort child elements descending", () => {
    const tree = parseXML("<root><c>3</c><a>1</a><b>2</b></root>");
    expect(tree.stringify({ sort: "desc" })).toEqual("<root><c>3</c><b>2</b><a>1</a></root>");
  });
});

describe("isEquals", () => {
  function expectIsEquals(text1: string, text2: string, expected: boolean = true) {
    const tree1 = parseXML(text1);
    const tree2 = parseXML(text2);
    expect(tree1.hasError()).toEqual(false);
    expect(tree2.hasError()).toEqual(false);
    expect(isEquals(tree1, tree2)).toEqual(expected);
  }

  test("same element", () => {
    expectIsEquals("<root>hello</root>", "<root>hello</root>");
  });

  test("different text content", () => {
    expectIsEquals("<root>hello</root>", "<root>world</root>", false);
  });

  test("same structure with attributes", () => {
    expectIsEquals('<root attr="value">text</root>', '<root attr="value">text</root>');
  });

  test("different attribute value", () => {
    expectIsEquals('<root attr="1">text</root>', '<root attr="2">text</root>', false);
  });

  test("same nested elements", () => {
    expectIsEquals("<root><child>text</child></root>", "<root><child>text</child></root>");
  });

  test("different child elements", () => {
    expectIsEquals("<root><a>1</a></root>", "<root><b>1</b></root>", false);
  });
});

describe("attribute positions", () => {
  test("attribute values are located after stringify, like text nodes", () => {
    const tree = parseXML('<order id="1001"><item sku="A-1" qty="2"/></order>');
    expect(tree.stringify({ format: true })).toBe('<order id="1001">\n  <item sku="A-1" qty="2" />\n</order>');

    const order = tree.getChild(tree.root()!, "order")!;
    const id = tree.getChild(order, "@id")!;
    const qty = tree.getChild(tree.getChild(order, "item")!, "@qty")!;
    expect(tree.text.slice(id.offset, id.offset + id.length)).toBe("1001");
    expect(tree.text.slice(qty.offset, qty.offset + qty.length)).toBe("2");
    expect(tree.text.slice(qty.boundOffset, qty.boundOffset + qty.boundLength)).toBe('qty="2');
    expect(tree.findNodeAtOffset(qty.offset + 1)).toMatchObject({ node: { id: qty.id }, target: "value" });
  });
});
