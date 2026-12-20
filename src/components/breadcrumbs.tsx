

import { LucideSlash } from "lucide-react";
import { Route } from "next";
import Link from "next/link";
import { Fragment } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./ui/breadcrumb";

type BreadcrumbsProps = {
  breadcrumbs: {
    title: string;
    href?: Route;
  }[];
};

const truncate = (text: string, maxLength = 12) => {
  return text.length > maxLength ? `${text.slice(0, maxLength)}...` : text;
};

const Breadcrumbs = ({ breadcrumbs }: BreadcrumbsProps) => {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        {breadcrumbs.map((breadcrumb, index) => {
          const isLast = index === breadcrumbs.length - 1;
          const displayTitle = isLast
            ? breadcrumb.title
            : truncate(breadcrumb.title);

          let breadcrumbItem = (
            <BreadcrumbPage>{displayTitle}</BreadcrumbPage>
          );

          if (breadcrumb.href) {
            breadcrumbItem = (
              <BreadcrumbLink
                render={
                  <Link
                    href={breadcrumb.href}
                    className="flex items-center gap-1
                               text-blue-600 hover:text-blue-800
                               dark:text-blue-400 dark:hover:text-blue-300"
                  >
                    {displayTitle}
                  </Link>
                }
              />
            );
          }

          return (
            <Fragment key={`${breadcrumb.title}-${index}`}>
              <BreadcrumbItem>{breadcrumbItem}</BreadcrumbItem>
              {!isLast && (
                <BreadcrumbSeparator>
                  <LucideSlash className="h-4 w-4" />
                </BreadcrumbSeparator>
              )}
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
};

export { Breadcrumbs };
