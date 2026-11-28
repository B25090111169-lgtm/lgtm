"use client";

import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { buildIssueMarkdown, buildIssueUrl } from "@/lib/github";
import type { IssueInput } from "@/lib/github";

const configuredRepository = process.env.NEXT_PUBLIC_GITHUB_REPOSITORY?.trim() ?? "";
const repository = configuredRepository === "owner/repo" ? "" : configuredRepository;

type ErrorField = "description" | "sourceUrl";

interface FieldError {
  field: ErrorField;
  message: string;
}

export function SubmitForm() {
  const searchParams = useSearchParams();
  const [input, setInput] = useState<IssueInput>(() => ({
    type: searchParams.get("type") === "entry" ? "entry" : "correction",
    entry: searchParams.get("entry") ?? "",
    description: "",
    suggestion: "",
    sourceUrl: "",
    contact: "",
  }));
  const [error, setError] = useState<FieldError | null>(null);
  const [status, setStatus] = useState("");
  const [issueUrl, setIssueUrl] = useState("");
  const [manualDraft, setManualDraft] = useState("");
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const sourceUrlRef = useRef<HTMLInputElement>(null);

  function updateField<Field extends keyof IssueInput>(field: Field, value: IssueInput[Field]) {
    setInput((current) => ({ ...current, [field]: value }));
  }

  function showError(field: ErrorField, message: string) {
    setError({ field, message });
    if (field === "description") descriptionRef.current?.focus();
    else sourceUrlRef.current?.focus();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("");
    setIssueUrl("");
    setManualDraft("");

    if (!input.description.trim()) {
      showError("description", "请填写问题或内容说明");
      return;
    }

    if (input.sourceUrl.trim()) {
      let isHttps = false;
      try {
        const source = new URL(input.sourceUrl.trim());
        isHttps = source.protocol === "https:" && Boolean(source.hostname);
      } catch {
        isHttps = false;
      }
      if (!isHttps) {
        showError("sourceUrl", "来源链接必须使用 HTTPS");
        return;
      }
    }

    setError(null);
    const markdown = buildIssueMarkdown(input);

    if (!repository) {
      try {
        await navigator.clipboard.writeText(markdown);
        setStatus("草稿已复制，尚未发送");
      } catch {
        setManualDraft(markdown);
        setStatus("无法访问剪贴板，草稿尚未发送。请手动复制以下内容。");
      }
      return;
    }

    let url: string;
    try {
      url = buildIssueUrl(repository, input);
    } catch {
      setManualDraft(markdown);
      setStatus("GitHub 仓库配置无效，尚未发送。请手动复制草稿。");
      return;
    }

    let opened: Window | null = null;
    try {
      opened = window.open(url, "_blank");
    } catch {
      opened = null;
    }

    if (!opened) {
      setIssueUrl(url);
      setStatus("浏览器阻止了新标签页，尚未发送。请改用下方链接。");
      return;
    }

    try {
      opened.opener = null;
    } catch {
      // The new page still receives no application data beyond the requested URL.
    }
    setStatus("已在 GitHub 打开，需你确认提交");
  }

  return (
    <section className="submit-section" aria-label="Issue 草稿表单">
      <p className="submit-explanation">
        {repository
          ? "当前已配置公开 GitHub 仓库。提交后将在新标签页打开预填 Issue，你仍需在 GitHub 确认提交。"
          : "当前未配置公开 GitHub 仓库。提交后只会复制草稿，不会自动发送。"}
      </p>
      <form className="submit-form" noValidate onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="issue-type">提交类型</label>
          <select
            id="issue-type"
            name="type"
            value={input.type}
            onChange={(event) =>
              updateField("type", event.target.value === "entry" ? "entry" : "correction")
            }
          >
            <option value="correction">纠错</option>
            <option value="entry">新条目</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="issue-entry">关联条目</label>
          <input
            id="issue-entry"
            name="entry"
            type="text"
            value={input.entry}
            onChange={(event) => updateField("entry", event.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="issue-description">问题或内容说明</label>
          <textarea
            id="issue-description"
            name="description"
            ref={descriptionRef}
            rows={5}
            required
            value={input.description}
            aria-invalid={error?.field === "description"}
            aria-describedby={error?.field === "description" ? "description-error" : undefined}
            onChange={(event) => updateField("description", event.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="issue-suggestion">建议修改</label>
          <textarea
            id="issue-suggestion"
            name="suggestion"
            rows={4}
            value={input.suggestion}
            onChange={(event) => updateField("suggestion", event.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="issue-source">来源链接</label>
          <input
            id="issue-source"
            name="sourceUrl"
            type="url"
            inputMode="url"
            ref={sourceUrlRef}
            value={input.sourceUrl}
            aria-invalid={error?.field === "sourceUrl"}
            aria-describedby={error?.field === "sourceUrl" ? "source-error" : undefined}
            onChange={(event) => updateField("sourceUrl", event.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="issue-contact">联系方式</label>
          <input
            id="issue-contact"
            name="contact"
            type="text"
            value={input.contact}
            onChange={(event) => updateField("contact", event.target.value)}
          />
        </div>

        {error ? (
          <p
            className="form-error"
            id={error.field === "description" ? "description-error" : "source-error"}
            role="alert"
          >
            {error.message}
          </p>
        ) : null}

        <button type="submit">提交草稿</button>
      </form>

      {status ? (
        <div className="submit-result">
          <p role="status">{status}</p>
          {issueUrl ? (
            <a href={issueUrl} target="_blank" rel="noopener noreferrer">
              打开预填 GitHub Issue
            </a>
          ) : null}
          {manualDraft ? (
            <div className="form-field">
              <label htmlFor="manual-draft">手动复制 Issue 草稿</label>
              <textarea
                id="manual-draft"
                rows={12}
                readOnly
                value={manualDraft}
                onFocus={(event) => event.currentTarget.select()}
              />
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
