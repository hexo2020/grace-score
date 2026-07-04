# GRACE 评分计算器

急性冠脉综合征（ACS）患者风险评估工具，基于 GRACE（Global Registry of Acute Coronary Events）评分标准。

## 功能

- 8 项评分参数：年龄、心率、收缩压、肌酐、Killip 分级、心肌酶升高、ST 段偏移、心脏骤停
- 实时计算总分（满分 372）
- 自动风险分层：低危 / 中危 / 高危
- 院内死亡率与 6 个月死亡率估算
- 根据风险等级给出临床建议
- 响应式设计，支持手机/平板/桌面

## 使用

直接用浏览器打开 `index.html` 即可，无需后端、无需安装。

## 技术栈

纯 HTML + CSS + JavaScript，零依赖。

## 参考文献

Fox KAA, et al. Predictors of in-hospital and 6-month mortality in the Global Registry of Acute Coronary Events (GRACE). BMJ. 2006;333(7578):1091.

## 部署到 Cloudflare Pages

- Framework preset: None
- Build command: (留空)
- Build output directory: `/`
