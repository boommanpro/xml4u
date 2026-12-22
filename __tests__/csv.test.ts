import { parseXML } from "@/lib/parser";
import { csv2xml, xml2csv } from "@/lib/worker/command/csv";

const csvWithHeader = "name,age,city\nJohn,30,New York\nJane,25,London\n";

describe("csv2xml", () => {
  test("rows with a header become named elements", () => {
    expect(csv2xml(csvWithHeader, { withHeader: true }).text).toBe(
      "<rows><row><name>John</name><age>30</age><city>New York</city></row>" +
        "<row><name>Jane</name><age>25</age><city>London</city></row></rows>",
    );
  });

  test("rows without a header become <col> elements", () => {
    expect(csv2xml(csvWithHeader, { withHeader: false }).text).toBe(
      "<rows><row><col>name</col><col>age</col><col>city</col></row>" +
        "<row><col>John</col><col>30</col><col>New York</col></row>" +
        "<row><col>Jane</col><col>25</col><col>London</col></row></rows>",
    );
  });

  test("header names become valid element names", () => {
    expect(csv2xml("Region Code,Price (USD)\nAF,1.2\n", { withHeader: true }).text).toBe(
      "<rows><row><Region_Code>AF</Region_Code><Price__USD_>1.2</Price__USD_></row></rows>",
    );
    expect(csv2xml("2024\nAF\n", { withHeader: true }).text).toBe("<rows><row><_2024>AF</_2024></row></rows>");
  });
});

describe("xml2csv", () => {
  test("the repeated child element of the root becomes the rows", () => {
    const tree = parseXML(
      "<rows><row><name>John</name><age>30</age></row><row><name>Jane</name><age>25</age></row></rows>",
    );
    expect(xml2csv(tree.toObject())).toEqual({ text: "name,age\r\nJohn,30\r\nJane,25" });
  });

  test("round-trips a CSV converted by csv2xml", () => {
    for (const withHeader of [true, false]) {
      const { text } = csv2xml(csvWithHeader, { withHeader });
      const tree = parseXML(text!);
      expect(xml2csv(tree.toObject())).toEqual({ text: "name,age,city\r\nJohn,30,New York\r\nJane,25,London" });
    }
  });

  test("attributes and siblings around the rows are ignored", () => {
    const tree = parseXML(
      '<catalog updated="2026"><owner>ada</owner><book><title>XML</title></book><book><title>CSV</title></book></catalog>',
    );
    expect(xml2csv(tree.toObject())).toEqual({ text: "title\r\nXML\r\nCSV" });
  });

  test("fails when the root has no single repeated child element", () => {
    const tree = parseXML("<order><id>1</id></order>");
    expect(xml2csv(tree.toObject())).toEqual({ errorKey: "CsvCvrtErrNotArray" });
  });
});
