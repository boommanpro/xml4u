"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type Href } from "@/components/LinkButton";
import Typography from "@/components/ui/typography";
import { isCN } from "@/lib/env";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

interface ReferProps {
  disableHeading?: boolean;
}

export default function Refer({ disableHeading }: ReferProps) {
  const t = useTranslations();
  const currentPath = usePathname();

  const items = isCN
    ? [
        { title: "如何进行 XML 格式化？", href: "/tutorial/format" },
        { title: "如何进行 XML 压缩/最小化？", href: "/tutorial/minify" },
        { title: "如何进行 XML 转义与去除转义？", href: "/tutorial/escape" },
        { title: "如何按元素名的字典序对 XML 进行排序？", href: "/tutorial/sort" },
        { title: "如何结构化/语义化比较 XML？", href: "/tutorial/compare" },
        { title: "如何导入或导出 CSV 文件？", href: "/tutorial/csv" },
      ]
    : [
        { title: "How to Format XML?", href: "/tutorial/format" },
        { title: "How to Minify/Compress XML?", href: "/tutorial/minify" },
        { title: "How to Escape and Unescape XML?", href: "/tutorial/escape" },
        { title: "How to Sort XML by Element Name?", href: "/tutorial/sort" },
        { title: "How to Compare XML Structurally/Semantically?", href: "/tutorial/compare" },
        { title: "How to Import or Export CSV?", href: "/tutorial/csv" },
      ];
  const otherItems = items.filter((item) => item.href !== currentPath);

  return (
    <div>
      <Typography variant="h2" className={cn("text-primary", disableHeading && "hidden")}>
        {t("related_features")}
      </Typography>
      <ul>
        {otherItems.map((item) => (
          <li key={item.title}>
            <Link href={item.href as Href}>{item.title}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
