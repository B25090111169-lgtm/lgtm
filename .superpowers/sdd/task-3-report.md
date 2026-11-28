# Task 3：6 条公开条目研究与验证报告

- 核验日期：2026-11-28
- 基线提交：`ca0dc81`
- 范围：6 条公开 Entry、12 个固定 Category、3 条 Path、3 家 Provider、6 条创建 ChangeLog，以及公开内容完整性测试。
- 证据原则：核心强制要求优先采用监管机构材料；正式合格评定机构的材料用于说明其获授权项目的操作流程。所有 JSON 中的 `sources[].quote` 均保留原文；本报告中的引用与相应 JSON 一致。

## 1. 发布清单

| Entry | 国家 | 分类 | 费用 | 周期 | 复核周期 |
|---|---|---|---|---|---|
| `nigeria-soncap-building-materials` | NG | 产品认证 | SON FAQ 明示费用 | SON FAQ 明示 PC/SC 时限 | 30 天 |
| `kenya-customs-clearance` | KE | 清关申报 | `null` | `null` | 90 天 |
| `kenya-pvoc-building-materials` | KE | 产品认证 | `null` | `null` | 30 天 |
| `tanzania-pvoc-building-materials` | TZ | 产品认证 | `null` | `null` | 90 天 |
| `uganda-pvoc-building-materials` | UG | 产品认证 | UNBS 一般货物 A/B/C 费率及 SGS 费用边界 | `null` | 30 天 |
| `ghana-building-materials-conformity` | GH | 质量检验 | `null` | `null` | 30 天 |

12 个分类的名称和顺序严格采用任务清单。3 条路径仅引用上述 6 条公开条目。3 家 Provider 均为 `isSponsor: false`，`verifiedAt: 2026-11-28`，未公开价格统一写作“官网未公开，需询价”。

## 2. 逐条证据与引文核对

### 2.1 尼日利亚：SONCAP 建材合格评定

#### SONCAP FAQ

- 机构：Standards Organisation of Nigeria（SON）
- 日期：2022-08-22（页面发布元数据）
- URL：https://son.gov.ng/soncap-faq/

**引文 1 — PC、SC 与 Form M/海关手续的关系：**

> Under this program, importers of regulated products must obtain two certificates to process the importation and clearance of the goods.
>
> - Product Certificate (PC), either unregistered, registered, or licensed
> - SONCAP Certificate (SC)
>
> The Product Certificate and the SONCAP Certificate are mandatory for the processing of Form M and Nigerian Customs’ clearance of SON-regulated goods respectively under the import requirements of the Federal Government of Nigeria.

支持：摘要、证书与申报关系、PC/Form M 和 SC/清关步骤；范围限定为 SON 监管产品。

**引文 2 — 出口国核验与合格评定活动：**

> Under the SONCAP regime, imports are required to undergo verification and testing at the country of supply (Exporting country) of any of the approved Independent Accredited Firms (IAFs), and a SONCAP Certificate (SC) is issued to demonstrate that the products have met the applicable standards and regulations, or a Non-Conformity Report (NCR) is issued where the goods do not comply.
>
> The conformity assessment elements undertaken in SONCAP include, but are not limited, to physical inspection prior to shipment, sampling, testing, and analysis in accredited laboratories, audit of production processes and systems, and documentary check of conformity with regulations and overall assessment of conformity to standards.

支持：IAF、出口国核验、文件审查、抽样、检测、生产审核及装运前实物检验。

**引文 3 — 官方列示费用：**

> - Product Certificate 1 (Unregistered Status) = $500
> - Product Certificate 2 (Registered Status) = $1000
> - Product Certificate 3 (Licensed Status) = $2,000
> - New Product = $350
> - Certificate amendment fee = $100
> - Non-conformity Report = $350.00

支持：`cost` 中 PC1/PC2/PC3、新增产品、证书修改及 NCR 金额；SC 每证 350 美元由下一条引文中的“$350.00 per certificate”支持。

**引文 4 — PC/SC 生成时限及 SC 费用：**

> PCs are generated within 96 Hours considering all time zones.
>
> However, PCs can be generated within 24 Hours subject to the following fulfillments:
>
> - All Qualifying documents and Test Reports are submitted within a reasonable time frame.
>
> All products comply with applicable standard requirements.
>
> - $350.00 per certificate
>
> - SCs are generated within 96 Hours considering all time zones.
>
> However, SCs can be generated within 24 Hours subject to the following fulfillments:
>
> - All Qualifying documents and Test Reports are submitted within a reasonable time frame.
>
> All products comply with applicable standard requirements.

支持：96 小时、条件满足时 24 小时及 SC 每证 350 美元。条目明确该时限不等于整批清关总时长。

**引文 5 — 操作顺序及 SC 批次属性：**

> - Register and activate FIRS TIN on the national trade portal trade.gov.ng
> - Process the PC through any of the IAF
> - Apply for CBN FormM and attach the PC
> - Process the SC through the chosen IAF
> - Apply for NCS PAAR and attach the SC
> - Process NCS SGD
> - Inform the SON Port and Border Operations to process the clearance of the consignment out of the ports.
>
> - Yes, as the SONCAP certificate is consignment specific

支持：PC → Form M → SC → PAAR → SGD → 港口业务顺序，以及 SC 的批次专属性。

**引文 6 — 无 SC 的后果：**

> Any regulated products that find their way to Nigeria without the SONCAP certificate are in violation of extant regulations and shall be subject to detention, testing, and possible destruction at the expense of the importer.

支持：扣留、检测和可能由进口商承担费用销毁的风险提示。

#### Mandatory Migration of Soncap and Import Permit Processes to the National Single Window (NSW) Platform

- 机构：Standards Organisation of Nigeria（SON）
- 日期：2026-03-31（公告发布日期）
- URL：https://son.gov.ng/2026/03/31/mandatory-migration-of-soncap-and-import-permit-processes-to-the-national-single-window-nsw-platform/

**引文 7 — 2026 年 NSW 迁移及 IAF/SON Portal 的分工：**

> Effective March 27, 2026, all applications for the following documents must be initiated and processed exclusively on the National Single Window website:
>
> - Import Permits (Product and Shipment Certificates)
> - SONCAP Defaults Users are directed to use the official link for all submissions:
>
> For clients utilizing our Internationally Accredited Firms (IAFs) for offshore inspections:
>
> - Issuance: The generation of SONCAP Product and Shipment Certificates by our accredited partners shall continue to be performed on the SON Portal.
> - Activation: Crucially, the activation of these certificates for the purpose of Form M, PAAR, and cargo clearance must be completed on the National Single Window (NSW) platform.

支持：2026-03-27 起的 NSW 申请/激活安排，以及 IAF 仍在 SON Portal 生成 PC/SC 的限定说明。

#### SONCAP

- 机构：Standards Organisation of Nigeria（SON）
- 日期：`null`（服务页未标注完整发布日期）
- URL：https://son.gov.ng/soncapservice/

**引文 8 — Import Permit 豁免及尼日利亚境内合格评定：**

> The SON shall issue SONCAP import permit to exempt certain categories of imports of regulated products from certification. This shall be done after examination of the import documents by the SONCAP unit and approved by the Director General of SON. Imports covered by permits will be subjected to conformity assessment in Nigeria.

支持：Import Permit 只豁免特定认证安排，许可覆盖货物仍须在尼日利亚接受合格评定；范围段落据此保留例外边界。

边界：未把所有建材一概写成受管产品；`effectiveFrom` 为 `null`，具体平台日期只放在正文和步骤中，避免把平台迁移日误写成整个 SONCAP 制度的生效日。

### 2.2 肯尼亚：进口清关申报

#### Importing and Exporting, at a glance

- 机构：Kenya Revenue Authority（KRA）
- 日期：`null`（页面未提供可确认的完整发布日期）
- URL：https://www.kra.go.ke/business/companies-partnerships/companies-partnerships-pin-taxes/company-partnership-imports-exemptions

**引文 1 — 21 日申报窗口：**

> In accordance with the provisions of Sec.34 of the EACCMA 2004, goods for importation shall be entered (declared) within twenty-one days after the commencement of discharge or in the case of vehicles, on arrival.
>
> The importer or Clearing agent shall capture all the mandatory details required when declaring an import in the customs System.

支持：一般进口货物卸货开始后 21 日内申报；未将该时限填入 `duration`，因为它不是清关办理周期。

**引文 2 — 持牌清关代理：**

> The Importer will need to acquire the services of a licensed customs clearing agent. A clearing agent is mandated to process the importation documents in the customs system and assist in clearing goods on your behalf.

支持：进口商委托持牌代理及其申报职责。

**引文 3 — 支持文件：**

> - A Certificate of Conformity (CoC) from the PVoC agent for regulated products;
> - an import standards mark (ISM) when applicable;
> - Valid Commercial Invoice from the exporting firm
> - valid pro forma invoices from the exporting firm.
> - Bill of Lading (sea cargo)/Airway Bill (air cargo)
> - Certificate of origin
> - Freight invoice for sea cargo
> - Logbook and its translation if it is not in English (motor vehicle)
> - Permit/License for restricted goods
> - Personal or Taxpayer Identification Number (PIN certificate)
> - Exemption letter (in case goods are exempted)
> - Purchase Orders/Contracts
> - Certificate of Roadworthiness for Motor Vehicles
> - Packing List
> - Letter of Credit (if available)

支持：CoC、ISM、商业/形式发票、运输单证、原产地证、PIN、装箱单及限制货物许可等按适用性准备的文件。

**引文 4 — IDF、申报缴税、查验和放行：**

> 1. **_IDF Lodgement & Processing_**
>
> The importer on obtaining the pro-forma invoice shall engage a licensed clearing agent to lodge an import declaration form. The importer should then send the IDF to the Supplier for Pre-shipment inspection.
>
> 2. **_Entry Declaration, Payment of Taxes and Processing_**
>
> The appointed clearing agent should make a customs declaration and provide the importer with a payment slip. The importer makes the payment to the bank and issues the agent with the official bank slips. Customs Shall Process all compliant declarations.
>
> 3. **_Verification and Other Enforcement Measures_**
>
> The agent should present the physical file at the customs station where the goods are domiciled where physical verification is conducted.
>
> 4. **_Clearance and Release_**
>
> Upon verification, all compliant declarations are cleared and released.

支持：四个连续步骤及“缴税/申报不等于放行”的提示。

边界：未固化可能随财政法案变化的税率，故 `cost`、`duration` 均为 `null`。

### 2.3 肯尼亚：PVoC 建材合格评定

#### Pre-Export Verification of Conformity

- 机构：Kenya Bureau of Standards（KEBS）
- 日期：`null`（页面未标注完整发布日期）
- URL：https://www.kebs.org/pre-export-verification-of-conformity/

**引文 1 — PVoC 定义：**

> PVOC Program is a conformity assessment program applied to products at the respective exporting countries, to ensure their compliance with the applicable Kenyan Technical Regulations and Mandatory Standards or approved specifications.

支持：出口国合格评定及适用技术法规、强制标准或获批规范。

**引文 2 — 第三方机构及责任区：**

> The program is operated by accredited third party inspections companies on behalf of KEBS.
>
> The world is divided into nineteen (19) regions based on proximity and trade volumes. In addition, the program provides for multiple partners in majority of the regions to enhance efficiency.
>
> The basis of certification is Kenya standards or approved specifications.

支持：授权第三方、区域安排及认证依据；未把历史上的区域数量写成 2026 年不变的授权清单。

**引文 3 — 非 PVoC 来源地：**

> Countries NOT subject to PVoC Program (Goods from these countries to be subjected to destination inspection)

支持：非覆盖来源地按目的地检验处理，不能把所有来源地机械归为同一境外认证路径。

**引文 4 — 进口商确保 CoC：**

> Ensure their suppliers are conversant with import quality requirements specified in relevant Kenya Standards or approved specifications and that their consignments are accompanied with a Certificate of Conformity (CoC) from the appointed PVoC Agents.

支持：供应商了解要求、指定机构 CoC 和随附批次文件。

#### Certificate of Conformity for Exports to Kenya

- 机构：Intertek
- 日期：`null`（服务页未标注完整发布日期）
- URL：https://www.intertek.com/government/product-conformity/certificate-of-conformity-for-exports-to-kenya/

**引文 5 — 文件、检验和检测：**

> As a KEBS-recognised conformity assessment body, Intertek helps exporters comply with PVoC requirements through document review, inspection, and testing where applicable, ensuring shipments meet Kenyan standards before arrival.

支持：文件审查及适用时的检验和检测。

**引文 6 — 装运前 CoC、海关参考和目的地抽查：**

> - Every consignment containing regulated products must be accompanied by a PVoC Certificate of Conformity issued prior to shipment
> - The CoC is a mandatory document for Kenyan Customs clearance
> - The certificate confirms compliance with relevant Kenyan technical regulations and approved standards
> - Kenyan authorities may conduct random verification sampling at the point of entry

支持：受管批次装运前 CoC、清关用途及可能的目的地抽查。

#### Intertek appointed for trade assurance in Kenya

- 机构：Intertek
- 日期：2026-02-11
- URL：https://www.intertek.com/news/2026/intertek-appointed-for-trade-assurance-in-kenya/

**引文 7 — 当前任命与来源国责任区：**

> Certification of shipments under the Kenya PVoC Programme will be carried out within Intertek’s assigned Zones of Responsibility, based on the country of supply, regardless of where the certification request is submitted.

支持：按供应国而不是申请提交地确定责任区，选择机构时核对当前授权。

**引文 8 — 其他监管机构的单独批准：**

> Where products fall under the mandate of other Kenyan regulators (for example, controlled or licensed goods), they may be subject to additional or separate approval requirements alongside PVoC.

支持：PVoC 之外仍可能有单独批准要求。

边界：未采用缺乏明确官方依据的统一费用或出证周期；`cost`、`duration` 均为 `null`。2026 年来源地变化较快，复核周期设为 30 天。

### 2.4 坦桑尼亚：PVoC 建材合格评定

#### TBS Handbook 2026

- 机构：Tanzania Bureau of Standards（TBS）
- 日期：`null`（文件名和封面仅足以确认 2026 年，不能推断具体月日）
- URL：https://www.tbs.go.tz/uploads/documents/sw-1793257807-TBS_Handbook_A5_2026.pdf

**引文 1 — PVoC 定义和法律依据：**

> Pre-shipment Verification of Conformity (PVOC) is a conformity assessment procedure used to verify that products to be imported into Tanzania are in conformity with applicable national standards before shipment. It is conformity assessment and verification procedure to specific goods at exporting countries. It is provided for by section 4(1) (s) of the Standards Act No. 2 of 2009.

支持：特定产品、出口国、装运前及适用国家标准；未把范围扩大到所有建材。

**引文 2 — CoC、后果和授权第三方核验：**

> Before shipping to Tanzania all consignments subject to PVOC must obtain the mandatory custom clearance documents and certificate of conformity (CoC) without which the commodities arriving at Tanzanian Ports will be rejected or fined. The PVOC is carried out by authorized third-party agencies, consisting of physical inspection with combination of laboratory testing, documentary review and factory audits, where necessary.

支持：受 PVoC 约束批次的装运前 CoC、拒收或罚款风险，以及实物检验、实验室检测、文件审查和必要时的工厂审核。

#### List of HS Codes Regulated by TBS under PVoC Scheme

- 机构：Tanzania Bureau of Standards（TBS）
- 日期：`null`（文件仅标注 March, 2025，不能虚构具体日）
- URL：https://www.tbs.go.tz/uploads/text-editor/files/PVoC%20HS%20Codes%2029%20March%202025_1785233045.pdf

**引文 3 — 官方监管 HS 清单：**

> List of HS Codes Regulated by TBS under PVoC Scheme
>
> March,2025

支持：按 TBS 的 PVoC HS 编码清单界定范围。当前条目未引用自动抽取未能可靠恢复的表格行，也未列出无法复核的具体 HS 示例。

#### Tanzania Product Conformity Assessment

- 机构：SGS
- 日期：`null`（PDF 未提供可确认的完整发布日期）
- URL：https://www.sgs.com/-/media/sgscorp/documents/corporate/brochures/sgs-tfs-tanzania-product-conformity-assessment-en.cdn.en.pdf

**引文 4 — RFC、资料、路线、检测检验和最终文件：**

> 1.Sellers need to submit a request for certification (RFC) to us, along with a proforma invoice, quality and compliance documents such as test reports, product technical data sheet, specifications, quality management system certificates and other relevant documents 2.We analyze the provided documents and determine the applicable certification route (route flowchart), as well as the applicable national or international standard for the product 3.We coordinate product sampling and testing in an accredited or approved laboratory and will perform physical inspection (depending on the certification route) once all mentioned requirements are met and payment has been made 4.Exporter submits final documents and the certificate is issued

支持：四个操作步骤及路线依赖的实物检验。

**引文 5 — Route A/B/C 的适用对象：**

> TBS has approved the following routes for certification under the PVoC program:
> Route A: Applicable to any goods and any trader Route B: Recommended for frequent exporters with homogeneous products Route C: Limited to manufacturers

支持：Route A 任何货物和贸易商、Route B 频繁出口同质产品、Route C 仅限制造商。

边界：未使用无法完整核验的费用表或固定出证时间，`cost`、`duration` 均为 `null`。

### 2.5 乌干达：PVoC 与进口检验衔接

#### Public Notice: Notice to All Importers — New E-Portal

- 机构：Uganda National Bureau of Standards（UNBS）
- 日期：2025-08-01（公告署名日期）
- URL：https://www.unbs.go.ug/attachments/alerts/1/PUBLIC%20NOTICE%20E-PORTAL%20AUG%202025%20%281%29.pdf

**引文 1 — 2025-07-23 新 ePortal、强制检验和 ICC：**

> In an effort to improve the imports inspection and clearance process, Uganda National Bureau of Standards (UNBS) informs all Importers and the general public that effective 23rd July 2025, UNBS switched to the advanced imports electronic portal (new e-Portal), a web-based system integrated with Asycuda World.
>
> The UNBS Inspection and Clearance of imports regulation 2022, provides for MANDATORY Inspection and Clearance of all imported products covered by compulsory standards. After inspection, goods are issued with an Import Clearance Certificate (ICC) before exiting customs-controlled areas.

支持：强制标准覆盖产品的进口检验、ICC、ePortal 与 ASYCUDA World 衔接，以及 CoC 不能替代全部进口手续的提示。

**引文 2 — 部署后期间的放行安排：**

> Note that all consignments accompanied with valid Certificate of Conformity (COC) and Certificate of Road Worthiness (CRW) during the post deployment period of the new E-portal system will be released unconditionally without any delays.

支持：正文只将其解释为公告所限定的“新系统部署后期间”安排，没有扩展为永久豁免。

访问限制：该 PDF 的内容通过搜索索引完整读取；直接抓取返回 403，因此未声称直接下载成功。引文与搜索返回的 UNBS 官方 PDF 文本逐字核对。

#### Applicable PVoC inspection fees

- 机构：Uganda National Bureau of Standards（UNBS）
- 日期：`null`（费率页未标注完整发布日期）
- URL：https://unbs.go.ug/content.php?src=applicable-pvoc-inspection-fees&content

**引文 3 — 一般货物 A/B/C 费率和上下限：**

> | **Category A**<br>**(unregistered products)**| **Category B**<br>**(registered products & frequent shipments)**| **Category C**<br>**(certified products)**|
> | 0.500% FOB value| 0.45% FOB value| 0.25% FOB value|
> | Minimum fee:   **USD 235**| Minimum fee:  **USD 235**| Minimum fee:    **USD 235**|
> | Maximum fee:  **USD 3,000**| Maximum fee: **USD 3,000**| Maximum fee:    **USD 3,000**|

支持：`cost` 中一般货物 A/B/C 的 FOB 百分比、最低 235 美元和最高 3,000 美元。保留页面抽取的 Markdown 表格语法，避免改写为带新增标点的“伪逐字引文”。

#### Uganda Pre-Export Verification of Conformity (UG-PVoC)

- 机构：SGS
- 日期：2023-02-28（PDF 明示 Date issued: 28/02/2023；Last modification: 03/07/2025 另在此记录，未篡改签发日期）
- URL：https://www.sgs.com/-/media/sgscorp/documents/corporate/brochures/sgs-cp-pca-uganda-datasheet-en.cdn.en.pdf

**引文 4 — 核验活动、Route A/B/C/D 和最终发票：**

> To obtain evidence that all the requirements in the applicable standards and technical requirements are met, goods must undergo one or a combination of the following verification activities:
> - Physical inspection
> - Laboratory testing
> - Factory audits
> - Documentary verification
> Four methods are proposed to the exporters to demonstrate the compliance of their products and to obtain a Certificate of Conformity:
> - Route A for unregistered suppliers/products with ad-hoc shipments to Uganda
> - Route B for Registered suppliers/products with regular goods or frequent shipments to Uganda
> - Route C for Certified Products
> - Route D for consolidated/groupage cargo
> After the verification process is completed and the results are satisfactory, the exporter will have to submit the final invoice for the issuance of the CoC.

支持：四种路线、核验活动及满意结果后提交最终发票签发 CoC。Route D 未套用 UNBS 一般货物 A/B/C 费率。

**引文 5 — 费用覆盖和排除项：**

> The above fees cover the documentary verification and the physical inspection of the goods.
> The above fees do not include laboratory testing, sealing of containers, registration, and Licensing of Products hence testing, sealing of containers, registration, and licensing are to be charged additionally to the above-mentioned fees
> Testing fees are charged on a case-by-case basis.
> The trade may be charged extra for re-inspection, should it prove necessary.

支持：文件核验和实物检验的覆盖范围，以及检测、封识、注册、许可、复验可能另计。

**引文 6 — 强制标准清单及豁免后的目的地检验：**

> Goods subject to the Uganda PVoC program are those covered under 'The UNBS Schedule of Compulsory Uganda Standards dated 31st December 2023'.
>
> 6.GOODS EXEMPTED FROM PVoC
>
> The following categories of goods are exempt from the PVoC requirements, however, they are subject to Destination inspection by UNBS.

支持：PVoC 适用范围来自强制标准清单；豁免 PVoC 不等于免除目的地检验。正文要求核对当前清单，没有把 2023 清单当作 2026 年不变快照。

#### Uganda Product Conformity Assessment (PCA)

- 机构：SGS
- 日期：`null`（当前服务页未标注完整发布日期）
- URL：https://www.sgs.com/en-us/services/uganda-product-conformity-assessment-pca

**引文 7 — 强制标准产品的符合性检验：**

> Under the PVoC program UNBS requires that imported products whose standard specifications were declared compulsory under the UNBS Act 1983 must be inspected for conformity to the country’s technical regulations and standards, or their approved equivalent.

支持：当前服务页对强制标准产品、技术法规/标准或获批等效要求的确认。

边界：`duration` 为 `null`；未将特定部署期安排或 CoC 写成永久、单独的最终放行凭证。

### 2.6 加纳：建材高风险货物进口检验

#### Import Inspection

- 机构：Ghana Standards Authority（GSA）
- 日期：`null`（当前页面正文未标注可确认的完整发布日期；未采用搜索结果中的元数据猜测页面日期）
- URL：https://gsa.gov.gh/import-inspection/

**引文 1 — 建材属于 High Risk Goods：**

> High Risk Goods are goods that have serious health, safety and environmental implications on the consuming public.
>
> The broad groupings of High Risk Goods include:
>
> 01. Food Products
> 02. Pharmaceuticals, Cosmetics, Medical Devises
> 03. Alcoholic and nonalcoholic products
> 04. Chemicals and Allied Products
> 05. Petroleum Products
> 06. Electrical Appliances
> 07. Electrical products: e.g. bulbs, switches, sockets, Cables, etc
> 08. Electrical cables
> 09. Electronic products
> 10. Building Materials

支持：条目以 GSA 高风险货物进口检验为主线，而非仅依赖 EasyPASS 产品清单。

**引文 2 — 注册、标准、GCNet、CoA/CoC 和缺证后果：**

> 1. All importers of HRGs shall register with the Ghana Standards Authority
> 2. Importers shall purchase the applicable Ghana Standard(s)
> 3. Importers shall send declaration to the Ghana Standards Authority through GCNet
> 4. All imported HRGs should be accompanied with a Certificate of Analysis (CoA) or
>
> Certificate of Conformance (CoC), with reference to the applicable standard specifications issued by a competent laboratory preferably in the exporting country.
>
> 1. Failure to provide a CoA/CoC would mean that the consignment could not be cleared until samples of product have been tested to the applicable Standard and found to have satisfied the requirements.
> 2. The importer shall pay a processing and testing fee to be determined from time to time.

支持：注册、购买适用标准、GCNet 申报、CoA/CoC 的出具主体和标准引用，以及缺证时检测合格前不能清关。由于费用由 GSA 不时确定，未填固定金额，`cost` 为 `null`。

**引文 3 — 到港检验、放行条件和海关衔接：**

> Upon arrival, and depending on the risk assessment rating, the goods shall be subjected to the following:
>
> 1. Visual inspection of product label and assessment of relevant quality attributes at the point of entry
> 2. The inspector may take random samples for verification and review of the rating of brand, exporter and importer.
>
> The goods will be released if the following conditions are satisfied:
>
> 1. The CoA/CoC is authenticated
> 2. The product label conforms to relevant requirements of the standard
>
> - Other documents on the consignment are found to be adequate e.g. permits from other agencies
>
> 1. Customs Division of the Ghana Revenue Authority shall clear the consignment after satisfactory inspection and electronic release (or otherwise) by an Inspector of Ghana Standards Authority.

支持：风险评估、标签目视检查、质量属性评估、随机抽样、CoA/CoC 认证、其他许可单证和 GSA/海关放行顺序。

**引文 4 — 英文标签：**

> All information on the label in a foreign language other than English shall be translated into English. Failure to comply may lead to impoundment of such goods/products

支持：非英文信息翻译及可能扣留的风险提示。

**引文 5 — 暂定放行及不得分销或销售：**

> Where GSA is unable to complete Conformity Assessment on HRGs (Import Inspection) detained for quality checks within 24 Hours, the consignment maybe considered for provisional release on the understanding that goods will not be disposed of until the outcome of Conformity Assessment has been determined.
>
> In such circumstances, the importer or his/her agent shall apply formally to the Ghana Standards Authority (GSA) for provisional release of goods to an identified warehouse.
>
> The application should have the following details:
>
> - The Bill of Lading No., Packing list, Declaration (CCVR) No, and TIN
> - Name, address and Telephone number(s) of the importer and/or Authorized Clearing Agent.
> - The location address of the importer’s warehouse.
> - An undertaking duly signed by the importer or his agent assuring GSA that the product released provisionally/conditionally will not be distributed or sold until GSA issues a final release letter to the importer.

支持：暂定放行需正式申请和承诺，不等于允许上市销售。24 小时是考虑暂定放行的条件，不是承诺的检验或清关周期，因此 `duration` 为 `null`。

**引文 6 — 不合格货物处置：**

> Goods found to be non-conforming to the applicable standard(s), specifications and labelling requirements shall be disposed of in accordance with established Customs procedures.

支持：不符合标准、规范或标签要求时按海关程序处置的风险提示。

#### GSA, GUTA Clarify New EasyPASS Directive

- 机构：Ghana Standards Authority（GSA）
- 日期：2026-07-22（公告 URL 与发布日期元数据）
- URL：https://gsa.gov.gh/2026/07/gsa-guta-clarify-new-easypass-directive/

**引文 7 — EasyPASS 不是新政策或新增监管要求：**

> The Ghana EasyPass Programme is not a new policy or programme. It has been in continuous operation for the past ten (10) years as an established conformity assessment scheme of the Ghana Standards Authority. The document which occasioned the recent public concern was a set of operational guidelines issued by the GSA to existing and potential users of the Programme, and does not constitute the introduction of any new policy, levy or regulatory requirement.

支持：不把 2026 年操作指南误述为新增、统一强制制度。

**引文 8 — 强制标准基线与自愿参加：**

> Compliance with mandatory Ghana Standards is a universal statutory requirement applicable to all products placed on the Ghanaian market, irrespective of participation in the EasyPass Programme. The EasyPass Programme is a graduation of this baseline compliance regime: it is available to businesses that elect to use comprehensive demonstrated standards compliance as a source of competitive advantage and enhanced consumer trust in the marketplace.
>
> Easypass Programme imposes no new obligation, cost or burden on the general Ghanaian business community, contrary to the impression created in earlier public commentary. Businesses that do not opt into the Programme continue to trade under the existing conformity assessment arrangements without any additional cost.

支持：EasyPASS 自愿参加、未参加者沿用既有安排且无新增费用；强制标准义务独立存在。

边界：EasyPASS 指南 PDF 仅作辅助定位，本条目未把其中路线或费用写成所有进口人的义务；核心结论由上述 GSA 进口检验页和正式澄清支持。

## 3. Provider 公开核验

| Provider | 官网/公开证据 | 覆盖与服务核验 |
|---|---|---|
| SGS | https://www.sgs.com/en/services/product-conformity-assessment ；https://www.sgs.com/en/news/2026/02/kenya-renews-mandate-for-pre-export-verification-of-conformity-services ；本报告坦桑尼亚、乌干达 SGS 项目材料 | 2026–2029 肯尼亚授权公告；坦桑尼亚和乌干达 PVoC 服务、文件审查、检测协调、检验及 CoC。具体业务仍受责任区限制。 |
| Intertek | https://www.intertek.com/government/product-conformity/certificate-of-conformity-for-exports-to-kenya/ ；https://www.intertek.com/news/2026/intertek-appointed-for-trade-assurance-in-kenya/ ；https://son.gov.ng/soncapservice/ | 肯尼亚 PVoC 当前任命与操作；SON 的 SONCAP 服务名单列有 INTERTEK GTS INTERNATIONAL NIGERIA LTD。 |
| Cotecna | https://www.cotecna.com/en/services/verification-of-conformity/kenya ；https://son.gov.ng/soncapservice/ | 官网明确其获 KEBS 合同为中国至肯尼亚受管产品签发 CoC；SON 服务名单列有 COTECNA – NIGERIA。 |

Provider 数据只陈述公开可确认的机构、服务和覆盖国别，不包含赞助关系或未经公开证实的固定价格。

## 4. 自动验证结果

实际执行结果如下：

```text
npm run validate:content
Content validation passed: 6 public entries.

npm run test -- tests/unit/published-content.test.ts
Test Files  1 passed (1)
Tests       2 passed (2)

npm run test
Test Files  5 passed (5)
Tests       32 passed (32)

npm run typecheck
通过（tsc --noEmit，无错误输出）

npm run lint
通过（eslint .，无错误输出）
```

新增测试覆盖：6 个指定公开 slug、12 个固定中文分类、3 条有效路径、来源 HTTPS/非空引文/entryId、连续步骤、至少 3 家 Provider、Provider 官网和验证日期、全部 `isSponsor: false`，以及每条 Entry 的完整创建日志。

## 5. 限制与后续复核重点

1. 建材是否受管必须按具体 HS 编码、产品标准、用途、来源国和当期授权责任区确认；条目不构成对全部建材的统一法律结论。
2. 未标完整发布日期的网页/PDF 均使用 `publishedAt: null`；TBS 2025 年 3 月清单、TBS 2026 手册没有虚构具体日期。
3. SGS 乌干达 PDF 的 `publishedAt` 使用签发日 2023-02-28；2025-07-03 修改日在本报告单独披露。当前适用清单仍需按 UNBS 最新版本核对。
4. UNBS 公告直接抓取返回 403，但搜索索引返回了完整官方 PDF 文本；坦桑尼亚部分 PDF 的直接抓取也出现超时或提取不完整，相关引文通过搜索返回的官方 PDF 文本复核，未使用无法可靠提取的表格细节。
5. 加纳 EasyPASS 明确不是 2026 年新增强制要求；条目保留既有 HRG 进口检验作为主线。
6. 无充分依据的费用和周期均保持 `null`；SONCAP 和乌干达费用只覆盖引文明确列出的项目，不代表整批进口总成本。


## 6. 2026-11-28 七项复核修正

本节仅追加本轮复核的修正、证据和实测结果，不改写第 1–5 节的历史记录。

### 6.1 乌干达：部署期与双证放行条件

- 修正：将 `bodyMd` 中的“持有效 CoC 或 CRW”改为“在新 ePortal 部署后期间，随附有效 CoC 和 CRW 的批次将‘无条件且无任何延误放行’”，并明确不得扩展为永久安排、CoC 单证放行规则或免除其他手续。
- 来源：https://www.unbs.go.ug/attachments/alerts/1/PUBLIC%20NOTICE%20E-PORTAL%20AUG%202025%20%281%29.pdf
- 新增引文：无；保留条目中原有官方 PDF 引文：

> Note that all consignments accompanied with valid Certificate of Conformity (COC) and Certificate of Road Worthiness (CRW) during the post deployment period of the new E-portal system will be released unconditionally without any delays.

- 访问限制：UNBS 官方 PDF 本轮直接抓取仍返回 403；只能使用搜索索引返回的官方 PDF 文本复核，未声称完成直接抓取或人工访问核验。

### 6.2 乌干达：Category 与 Route 标签及费用边界

- 修正：UNBS 费用表统一改称 `Category A/B/C`；SGS 方案保留 `Route A/B/C/D`。条目明确两套标签分别保留，不主张官方等同对应。检测、封识、注册、许可及可能复验的排除项仅归于 SGS 费用表；Route D 不套用 UNBS Category A/B/C 费率。
- UNBS 来源：https://unbs.go.ug/content.php?src=applicable-pvoc-inspection-fees&content
- SGS 来源：https://www.sgs.com/-/media/sgscorp/documents/corporate/brochures/sgs-cp-pca-uganda-datasheet-en.cdn.en.pdf
- 新增引文：无；保留并分别使用以下既有引文。

UNBS 费用表：

> | **Category A**<br>**(unregistered products)**| **Category B**<br>**(registered products & frequent shipments)**| **Category C**<br>**(certified products)**|
> | 0.500% FOB value| 0.45% FOB value| 0.25% FOB value|
> | Minimum fee:   **USD 235**| Minimum fee:  **USD 235**| Minimum fee:    **USD 235**|
> | Maximum fee:  **USD 3,000**| Maximum fee:  **USD 3,000**| Maximum fee:    **USD 3,000**|

SGS 路线与费用排除项：

> - Route A for unregistered suppliers/products with ad-hoc shipments to Uganda
> - Route B for Registered suppliers/products with regular goods or frequent shipments to Uganda
> - Route C for Certified Products
> - Route D for consolidated/groupage cargo

> The above fees cover the documentary verification and the physical inspection of the goods.
> The above fees do not include laboratory testing, sealing of containers, registration, and Licensing of Products hence testing, sealing of containers, registration, and licensing are to be charged additionally to the above-mentioned fees
> Testing fees are charged on a case-by-case basis.
> The trade may be charged extra for re-inspection, should it prove necessary.

- 访问限制：本轮未获得新的 UNBS 费用页直接抓取结果，未新增或推测费率；SGS 排除项沿用已保存的官方 PDF 引文。

### 6.3 尼日利亚：SC 单一 PAAR/主体及 PAAR 拒绝原因

- 修正：保留 SC 仅用于一个 PAAR 批次且只签发给一个主体的提示；将笼统的“附件与 PC 不一致”收窄为 HS 编码或项目数量差异、申报数量或货值超过 PC 批准范围、所需文件缺失或格式未获批准。
- 来源：https://son.gov.ng/soncap-faq/
- 访问情况：SON 官方 FAQ 本轮直接抓取成功。
- 新增引文 1：

> SONCAP Certificate is only limited to processing a single PAAR consignment and issued to only one entity

- 新增引文 2：

> PAAR activation can be rejected for a combination of reasons, namely:
>
> - HS code and number of items approved for the PC differ from that now being declared during PAAR activation
> - The number of items declared during PAAR activation is more than the number approved on the PC
> - The value of the articles declared during PAAR activation is more than the value declared and approved on the PC
> - The required document(s) were not attached, or not in the approved format.
>   - FormM
>   - Final Invoice
>   - Bill Lading
>   - NSA EUC
>
> Other approvals.

- 访问限制：无本轮直接抓取失败；未把 FAQ 所列原因推广为未列明的其他拒绝条件。

### 6.4 肯尼亚：地域措辞、KRA 清关文件、豁免、文件步骤与抽样时点

- 修正：分别表述 KEBS 的“相应出口国”定义和 Intertek 的“供应国”责任区，不再写成“供应国或原产国”的互换定义；KRA 句改为“将受管产品的 PVoC CoC 列为进口清关支持文件”；区分不适用 PVoC 的来源国家与 KEBS 标准下特别豁免货物；补充当前出口文件和核验安排；区分装运前核验与入境点随机核查抽样；步骤 2 删除笼统“认证路线”。
- KEBS 来源：https://www.kebs.org/pre-export-verification-of-conformity/
- Intertek 来源：https://www.intertek.com/government/product-conformity/certificate-of-conformity-for-exports-to-kenya/
- Intertek 任命公告：https://www.intertek.com/news/2026/intertek-appointed-for-trade-assurance-in-kenya/
- KRA 来源：https://www.kra.go.ke/business/companies-partnerships/companies-partnerships-pin-taxes/company-partnership-imports-exemptions
- 访问情况：上述两个 Intertek 页面及 KRA 页面本轮均直接抓取成功；KEBS 直接抓取出现网络错误，未用第三方材料替代。KEBS 的既有引文继续保留，但收窄相关表述。
- 新增 Intertek 豁免引文：

> - All products fall under the PVoC scope unless specifically exempted under KEBS criteria

- 新增 Intertek 文件、核验安排与装运前签发引文：

> 3. Submit the required export documentation, which may include:
>
> - Certificate of Origin
> - Test Reports (where applicable)
> - Letters of Credit
> - Packing List
>
> 4. Upon receipt, Intertek will arrange a mutually convenient date, time, and location for inspection and/or verification activities.
>
> 5. If results are satisfactory, your certificate of conformity will be issued prior to shipment, supporting smooth customs clearance in Kenya.

- 新增 KRA 清关支持文件引文：

> To clear any imported goods such as a car, machinery or general merchandise requires the engagement of a licensed customs clearing agent. When engaging with your preferred clearing agent ensure you always provide importation documents including but not limited to:
>
> - A Certificate of Conformity (CoC) from the PVoC agent for regulated products;

- 本轮直接抓取并复核的既有 Intertek 引文：

> As an authorised conformity assessment body, Intertek will carry out the PVoC Programme processes, including document review, product testing (where applicable), inspection and certification...

> Certification of shipments under the Kenya PVoC Programme will be carried out within Intertek’s assigned Zones of Responsibility, based on the country of supply, regardless of where the certification request is submitted.

> - Kenyan authorities may conduct random verification sampling at the point of entry

- 访问限制：KEBS 本轮直接抓取未成功；特别豁免货物仅写为“须确认当前适用程序”，未虚构其目的地检验流程。随机入境抽样引文不再用于证明装运前抽样。

### 6.5 加纳：保留 should 与缺证后果

- 修正：摘要将 CoA/CoC 改为“应随附”，并补回“缺证须检测合格后方可清关”，不把 `should` 强化为无条件证书 `must`。
- 来源：https://gsa.gov.gh/import-inspection/
- 新增引文：无；使用条目已保存的 GSA 官方引文：

> 4. All imported HRGs should be accompanied with a Certificate of Analysis (CoA) or
>
> Certificate of Conformance (CoC), with reference to the applicable standard specifications issued by a competent laboratory preferably in the exporting country.
>
> 1. Failure to provide a CoA/CoC would mean that the consignment could not be cleared until samples of product have been tested to the applicable Standard and found to have satisfied the requirements.

- 访问限制：本轮未新增 GSA 页面抓取，仅依据此前保存的官方页面引文修正措辞，未声称本轮重新直接核验。

### 6.6 验证器输出与回归测试

- 修正：成功输出改为 `Content valid: 6 published entries, 12 categories, 3 paths`；单元测试使用 `output.trim()` 精确匹配。为让该精确断言验证实际计数，合法 fixture 同步构造 12 个分类和 3 条路径，而不是保留旧的单分类、单路径 fixture。
- 新增回归覆盖：乌干达 `CoC 和 CRW`、Category/Route 区分，加纳“应随附”和缺证后果，尼日利亚新增 SON 引文，肯尼亚 KRA 引文及删除旧地域/路线措辞。
- 外部来源：不适用；此项为本地验证器和测试修正。
- 访问限制：不适用。

### 6.7 本轮实际命令与结果

```text
npm run validate:content && npm run test -- tests/unit/published-content.test.ts
Content valid: 6 published entries, 12 categories, 3 paths
Test Files  1 passed (1)
Tests       3 passed (3)

npm run test
Test Files  5 passed (5)
Tests       33 passed (33)

npm run typecheck
通过（tsc --noEmit，无错误输出）

npm run lint
通过（eslint .，无错误输出）
```

### 6.8 提交追踪

修复提交：`6e1ba33bec0f9047904b22098e2a6499a8b7146c` — `fix: address task 3 review findings`。随后的报告-only 提交仅追加此追踪信息。
