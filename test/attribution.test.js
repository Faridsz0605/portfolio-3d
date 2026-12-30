import { describe, expect, it } from "vitest";

import { misplaced } from "../agent/hooks/attribution.mjs";
import { selectSources } from "../agent/hooks/before-model.mjs";

const chunk = (id, title, text, keywords = []) => ({ id, locale: "en", title, url: "/about", keywords, text });
const site = [
  chunk("profile", "About", "He handled 24M+ records for several teams. At Northwind he helps move SQL Server to Snowflake. He holds AWS SAA-C03."),
  chunk("experience:northwind", "Data Engineer, Northwind", "Data Engineer · Northwind\nHe took part in the migration of SQL Server to Snowflake.\nHe automated CRM ingestion with Python.\nHe led the rollout of Power BI reporting."),
  chunk("experience:lab", "Researcher, Universidad Acme", "Researcher · Universidad Acme\nHe built pipelines for 100+ GB of data."),
  chunk("project:crm", "CRM ingestion", "Northwind. He automated the ingestion with Python and Snowflake.", ["project"]),
  chunk("project:trade", "Foreign trade pipeline", "Universidad Acme. He built the pipelines with Python and Polars for 100+ GB.", ["project", "built"]),
  chunk("stack:data", "Stack: Data", "SQL Server, SQL, Snowflake, Python, Polars", ["stack"]),
  chunk("stack:cloud", "Stack: Cloud", "AWS, Power BI", ["stack"]),
];

describe("misplaced", () => {
  it.each([
    "He loaded the foreign trade data into Snowflake.",
    "He processed 100 GB in Snowflake.",
    "He handled 24M+ records in Snowflake.",
    "He uses AWS at Northwind.",
    "At Universidad Acme he worked with Snowflake.",
    "He automated the CRM ingestion with Power BI.",
    "At Northwind he built the foreign trade pipeline.",
    "His projects: CRM ingestion for Northwind, a foreign trade pipeline in Snowflake for Universidad Acme.",
    "His projects: CRM ingestion for Northwind and a foreign trade pipeline for Universidad Acme, Python, Snowflake.",
  ])("catches %s", (answer) => expect(misplaced(answer, site)).not.toEqual([]));
  it.each([
    "He processed 100+ GB of foreign trade data with Python and Polars.",
    "At Northwind he automated CRM ingestion with Python and Snowflake, and led the rollout of Power BI reporting.",
    "He handled 24M+ records for several teams, and holds AWS SAA-C03.",
    "At Universidad Acme he built the foreign trade pipeline with Python.",
    "He uses Snowflake, Python and AWS.",
    "He has worked on several projects: a SQL Server to Snowflake migration for Northwind, CRM ingestion for Northwind, and a foreign trade pipeline with Python, Polars for Universidad Acme.",
    "He took part in the migration of SQL Server to Snowflake and automated CRM ingestion with Python.",
    "He works with SQL Server at Northwind and in the university with Polars.",
  ])("accepts %s", (answer) => expect(misplaced(answer, site)).toEqual([]));
  it("says nothing without the site's lists", () => {
    expect(misplaced("He used Snowflake at Acme.", [chunk("fact:a", "A", "Acme")])).toEqual([]);
    expect(misplaced("He used Snowflake.", [{ title: "A", text: "Acme", keywords: [] }])).toEqual([]);
  });
});

describe("sources for a question about a tool", () => {
  const ids = (message) => selectSources(site, { message, history: [], locale: "en" }).map((c) => c.id);
  it("leaves out the projects that did not use it", () => {
    expect(ids("What has he built with Snowflake?")).toContain("project:crm");
    expect(ids("What has he built with Snowflake?")).not.toContain("project:trade");
    expect(ids("What has he built with Polars?")).toContain("project:trade");
  });
  it("still gives every project when no tool is named", () => {
    expect(ids("What projects has he built?")).toEqual(expect.arrayContaining(["project:crm", "project:trade"]));
  });
});
