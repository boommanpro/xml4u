import { getChildrenKeys, isIterable, type Node, Tree, TreeObject } from "@/lib/parser";
import Papa from "papaparse";

export interface CsvOptions {
  withHeader?: boolean;
}

export interface CsvResult {
  text?: string;
  errorKey?: string;
}

export function csv2xml(text: string, options: CsvOptions = {}): CsvResult {
  const { data, errors, meta } = Papa.parse(text as any, {
    header: options.withHeader,
    skipEmptyLines: true,
  });

  let error = "";

  if (errors.length > 0) {
    error = errors[0].code;
  } else if (text.trim().length === 0) {
    error = "EmptyInput";
  } else if (meta.aborted) {
    error = "ParseError";
  }

  const xml = rowsToXml(data, options.withHeader);
  return {
    text: xml,
    errorKey: error ? `CsvErr${error}` : undefined,
  };
}

export function xml2csv(treeObject: TreeObject): CsvResult {
  const tree = Tree.fromObject(treeObject);
  const { json, errorKey } = toCsvJSON(tree);
  if (errorKey) {
    return { errorKey };
  }

  const text = Papa.unparse(json, {
    skipEmptyLines: true,
  });
  return { text };
}

function rowsToXml(data: any[], withHeader?: boolean): string {
  const escapeXml = (s: string) =>
    s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");

  const rows: string[] = [];

  if (withHeader && data.length > 0 && typeof data[0] === "object") {
    for (const row of data) {
      const children = Object.entries(row as Record<string, string>)
        .map(([k, v]) => {
          const tag = toTagName(k);
          return `<${tag}>${escapeXml(String(v ?? ""))}</${tag}>`;
        })
        .join("");
      rows.push(`<row>${children}</row>`);
    }
  } else {
    for (const row of data) {
      if (Array.isArray(row)) {
        const children = row.map((v) => `<col>${escapeXml(String(v ?? ""))}</col>`).join("");
        rows.push(`<row>${children}</row>`);
      } else {
        rows.push(`<row><col>${escapeXml(String(row ?? ""))}</col></row>`);
      }
    }
  }

  return `<rows>${rows.join("")}</rows>`;
}

// Header names become element names, so "Region Code" or "2024" need a nudge to be a valid tag.
function toTagName(name: string): string {
  const tag = name.replace(/[^A-Za-z0-9_.-]/g, "_");
  return /^[A-Za-z_]/.test(tag) ? tag : `_${tag}`;
}

function toCsvJSON(tree: Tree): { json?: any; errorKey?: string } {
  // An XML document always has exactly one root element, so the records live one level down:
  // the single repeated child element of the root (`<rows><row>…</row>…</rows>`).
  const rootElement = onlyChild(tree, tree.root(), (child) => child.type === "object");
  const arrays = rootElement
    ? tree
        .mapChildren(rootElement, (child, key) =>
          child.type === "array" && !key.startsWith("@") && key !== "#text" && key !== "#cdata" ? child : undefined,
        )
        .filter((child): child is Node => child !== undefined)
    : [];
  const records = arrays.length === 1 ? arrays[0] : undefined;

  if (!records) {
    return { errorKey: "CsvCvrtErrNotArray" };
  }

  const cell = (node: Node) => unquote(tree.stringifyNode(node, { pure: true }));
  // `<row><col>a</col><col>b</col></row>`: a headerless row, every value sits in the same `<col>` element.
  const colValues = (node: Node): string[] | undefined => {
    const cols = onlyChild(tree, node, (child) => child.type === "array");
    if (!cols || tree.mapChildren(cols, (child) => isIterable(child)).some(Boolean)) {
      return undefined;
    }
    return tree.mapChildren(cols, cell);
  };

  let hasHeader: boolean | undefined;
  let errorKey: string | undefined;

  const json = tree.mapChildren(records, (node) => {
    if (errorKey) {
      return;
    }

    const cols = colValues(node);
    if (hasHeader === undefined) {
      hasHeader = cols === undefined;
    }

    if (node.type === "object" && hasHeader) {
      const obj: Record<string, string> = {};
      tree.mapChildren(node, (child, key) => {
        obj[unquote(key)] = cell(child);
      });
      return obj;
    } else if (cols && !hasHeader) {
      return cols;
    } else {
      errorKey = "CsvCvrtErrNotMatchHeader";
      return;
    }
  });

  return { json, errorKey };
}

function onlyChild(tree: Tree, node: Node | undefined, pred: (child: Node) => boolean): Node | undefined {
  if (!node) {
    return undefined;
  }
  const [key] = getChildrenKeys(node);
  if (key === undefined) {
    return undefined;
  }
  const child = tree.getChild(node, key);
  return child && pred(child) ? child : undefined;
}

function unquote(s: string) {
  return s.startsWith('"') && s.endsWith('"') ? s.replace(/^"|"$/g, "") : s;
}
