import type { Provider } from "@/lib/types";

interface ProviderCompareProps {
  providers: Provider[];
  onRemove: (id: string) => void;
}

export function ProviderCompare({ providers, onRemove }: ProviderCompareProps) {
  if (providers.length === 0) {
    return (
      <section className="provider-compare empty-state" aria-labelledby="provider-compare-empty">
        <h2 id="provider-compare-empty">横向比对</h2>
        <p>尚未选择服务商。勾选目录中的“比较”复选框，最多可比较 3 家。</p>
      </section>
    );
  }

  return (
    <section className="provider-compare" aria-labelledby="provider-compare-heading">
      <div className="section-heading">
        <p className="eyebrow">已选择 {providers.length} / 3 家</p>
        <h2 id="provider-compare-heading">横向比对</h2>
      </div>
      <div className="provider-compare__scroll" tabIndex={0} role="region" aria-label="比对表，可横向滚动">
        <table aria-label="服务商横向比对">
          <thead>
            <tr>
              <th scope="col">比较项目</th>
              {providers.map((provider) => (
                <th scope="col" data-compare-provider key={provider.id}>
                  <span>{provider.name}</span>
                  <button type="button" onClick={() => onRemove(provider.id)}>
                    移除 {provider.name}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr data-compare-row="name">
              <th scope="row">名称</th>
              {providers.map((provider) => (
                <td key={provider.id}>{provider.name}</td>
              ))}
            </tr>
            <tr data-compare-row="type">
              <th scope="row">类型</th>
              {providers.map((provider) => (
                <td key={provider.id}>{provider.type}</td>
              ))}
            </tr>
            <tr data-compare-row="countries">
              <th scope="row">国家</th>
              {providers.map((provider) => (
                <td key={provider.id}>{provider.countries.join("、")}</td>
              ))}
            </tr>
            <tr data-compare-row="services">
              <th scope="row">服务</th>
              {providers.map((provider) => (
                <td key={provider.id}>{provider.services.join("、")}</td>
              ))}
            </tr>
            <tr data-compare-row="pricing">
              <th scope="row">收费模式</th>
              {providers.map((provider) => (
                <td key={provider.id}>{provider.pricingModel}</td>
              ))}
            </tr>
            <tr data-compare-row="verified">
              <th scope="row">核验日期</th>
              {providers.map((provider) => (
                <td key={provider.id}>
                  <time dateTime={provider.verifiedAt}>{provider.verifiedAt}</time>
                </td>
              ))}
            </tr>
            <tr data-compare-row="sponsor">
              <th scope="row">赞助标识</th>
              {providers.map((provider) => (
                <td key={provider.id}>{provider.isSponsor ? "赞助商" : "非赞助商"}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
