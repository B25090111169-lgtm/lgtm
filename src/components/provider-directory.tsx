"use client";

import { useState } from "react";
import type { Provider } from "@/lib/types";
import { ProviderCompare } from "./provider-compare";

interface ProviderDirectoryProps {
  providers: Provider[];
}

function uniqueValues(values: string[][]): string[] {
  return [...new Set(values.flat())].sort((a, b) => a.localeCompare(b, "zh-CN"));
}

export function ProviderDirectory({ providers }: ProviderDirectoryProps) {
  const [country, setCountry] = useState("");
  const [service, setService] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const countries = uniqueValues(providers.map((provider) => provider.countries));
  const services = uniqueValues(providers.map((provider) => provider.services));
  const filteredProviders = providers.filter(
    (provider) =>
      (!country || provider.countries.includes(country)) &&
      (!service || provider.services.includes(service)),
  );
  const selectedProviders = selectedIds.flatMap((id) => {
    const provider = providers.find((item) => item.id === id);
    return provider ? [provider] : [];
  });
  function toggle(id: string) {
    setSelectedIds((current) => {
      if (current.includes(id)) return current.filter((selectedId) => selectedId !== id);
      if (current.length >= 3) return current;
      return [...current, id];
    });
  }

  function clearFilters() {
    setCountry("");
    setService("");
  }

  return (
    <>
      <section className="provider-directory" aria-label="服务商筛选与目录">
        <div className="filter-form provider-filters">
          <label>
            国家
            <select value={country} onChange={(event) => setCountry(event.target.value)}>
              <option value="">全部国家</option>
              {countries.map((item) => (
                <option value={item} key={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label>
            服务
            <select value={service} onChange={(event) => setService(event.target.value)}>
              <option value="">全部服务</option>
              {services.map((item) => (
                <option value={item} key={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p className="result-count" aria-live="polite">
          当前显示 {filteredProviders.length} 家服务商
        </p>
        <p id="provider-selection-status" className="provider-selection-status" aria-live="polite">
          已选择 {selectedIds.length} 家，最多可比较 3 家
        </p>

        {filteredProviders.length > 0 ? (
          <div className="provider-list" data-provider-results>
            {filteredProviders.map((provider) => {
              const isSelected = selectedIds.includes(provider.id);
              return (
                <article className="provider-card" data-provider-card key={provider.id}>
                  <h2>{provider.name}</h2>
                  <label className="provider-card__choice">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      disabled={selectedIds.length >= 3 && !isSelected}
                      aria-describedby="provider-selection-status"
                      onChange={() => toggle(provider.id)}
                    />
                    <span>比较 {provider.name}</span>
                  </label>
                  <dl className="provider-card__facts">
                    <div>
                      <dt>类型</dt>
                      <dd>{provider.type}</dd>
                    </div>
                    <div>
                      <dt>国家</dt>
                      <dd>{provider.countries.join("、")}</dd>
                    </div>
                    <div>
                      <dt>服务</dt>
                      <dd>{provider.services.join("、")}</dd>
                    </div>
                    <div>
                      <dt>收费模式</dt>
                      <dd>{provider.pricingModel}</dd>
                    </div>
                    <div>
                      <dt>核验日期</dt>
                      <dd>
                        <time dateTime={provider.verifiedAt}>{provider.verifiedAt}</time>
                      </dd>
                    </div>
                    <div>
                      <dt>商业标识</dt>
                      <dd>{provider.isSponsor ? "赞助商" : "非赞助商"}</dd>
                    </div>
                  </dl>
                  <a href={provider.website} target="_blank" rel="noreferrer">
                    访问 {provider.name} 官网
                    <span className="visually-hidden">（新标签页）</span>
                  </a>
                </article>
              );
            })}
          </div>
        ) : (
          <section className="empty-state" data-provider-results>
            <h2>没有找到匹配服务商</h2>
            <p>国家与服务条件需同时满足，请调整或清除筛选条件。</p>
            <button className="empty-state__clear" type="button" onClick={clearFilters}>
              清除筛选
            </button>
          </section>
        )}
      </section>
      <ProviderCompare providers={selectedProviders} onRemove={toggle} />
    </>
  );
}
