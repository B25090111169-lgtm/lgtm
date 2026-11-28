export interface IssueInput {
  type: "correction" | "entry";
  entry: string;
  description: string;
  suggestion: string;
  sourceUrl: string;
  contact: string;
}

export function buildIssueMarkdown(input: IssueInput): string {
  return [
    `## 提交类型`,
    input.type === "correction" ? "纠错" : "新条目",
    `## 关联条目`,
    input.entry || "无",
    `## 问题或内容说明`,
    input.description,
    `## 建议修改`,
    input.suggestion || "无",
    `## 来源链接`,
    input.sourceUrl || "无",
    `## 联系方式`,
    input.contact || "未提供",
  ].join("\n\n");
}

export function buildIssueUrl(repository: string, input: IssueInput): string {
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repository)) {
    throw new Error("Invalid GitHub repository");
  }
  const title = `${input.type === "correction" ? "纠错" : "新条目"}：${
    input.entry || input.description.slice(0, 30)
  }`;
  const params = new URLSearchParams({ title, body: buildIssueMarkdown(input) });
  return `https://github.com/${repository}/issues/new?${params.toString()}`;
}
