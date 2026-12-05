export type StatisticTab = "overview" | "sales" | "revenue";

export const monthKeys = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
] as const;

export const getStatisticsSeries = (
  tab: StatisticTab,
  t: (key: "sales" | "revenue") => string,
  _dateRangeFactor: number = 1,
) => {
  const empty = Array.from({ length: 12 }, () => 0);

  switch (tab) {
    case "sales":
      return [{ name: t("sales"), data: empty }];
    case "revenue":
      return [{ name: t("revenue"), data: empty }];
    case "overview":
    default:
      return [
        { name: t("sales"), data: empty },
        { name: t("revenue"), data: empty },
      ];
  }
};
