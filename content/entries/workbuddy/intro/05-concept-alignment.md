---
title: "核心概念对齐：专家 / Skill / 连接器"
slug: "workbuddy-concept-alignment"
section_name: "入门"
public_summary: "理解专家、Skill 和连接器分别解决什么问题，以及它们怎样在同一个任务里协作。"
estimated_read_minutes: 8
status: "published"
---

这一篇解决的是“术语打架”问题。「专家」、「Skill」、「连接器」很容易被当成三个差不多的高级功能，其实它们解决的是三件不同的事：

- 专家：用什么专业视角来处理任务
- Skill：这类任务按什么方法来做
- 连接器：需要接入哪些外部工具或数据

## 专家：决定用什么专业视角做事

![专家页面概览](../../../assets/knowledge/workbuddy/concept-alignment/01-expert-overview.png)

专家可以理解成一个带着特定岗位视角的 AI 同事。同样是分析一份销售数据，普通 AI 可能直接总结涨跌；销售运营专家则会更关注哪些指标值得看、哪些异常可能有业务意义。WorkBuddy 官方对专家的定位，也是通过特定领域的角色、方法和工具来执行任务。

所以选专家时，真正要考虑的是：**这件事更适合谁的专业视角？**

比如内容分析、销售分析、行业研究，本身需要关注的重点就不同。

*在“专家”页里，你可以先按任务类型浏览现有专家，找到最接近当前需求的角色。*

![按任务类型选择专家](../../../assets/knowledge/workbuddy/concept-alignment/02-expert-selection.png)

*选好以后，专家会进入当前任务，后面的分析和输出也会更多带上这个岗位视角。*

![将专家加入当前任务](../../../assets/knowledge/workbuddy/concept-alignment/03-my-experts.png)

*右上角的“我的专家”是管理自定义专家的入口，适合沉淀自己常用的角色配置。*

![查看专家详情](../../../assets/knowledge/workbuddy/concept-alignment/04-expert-detail.png)

![专家添加完成](../../../assets/knowledge/workbuddy/concept-alignment/05-expert-added.png)

## Skill：把一套做法重复用起来

Skill 更接近一套可以反复调用的工作方法。它可以把任务里的规则、步骤、参考资料和交付要求提前整理好，让 WorkBuddy 下次遇到类似任务时，不需要重新从头说明。

*在 Skill 页里，可以直接挑选适合当前任务的方法包。*

![Skill 页面与方法包](../../../assets/knowledge/workbuddy/concept-alignment/06-skill-library.png)

比如你经常写一类文章，希望每次都遵守：

- 先确认文章角度
- 查资料并校验事实
- 按固定风格完成内容
- 最后检查常见的 AI 表达

这套固定做法就很适合沉淀成 Skill，这时候你真正需要的是一个可重复调用的 Skill。

*除了直接使用现成 Skill，也可以从右上角继续导入、上传或新建。*

![Skill 的导入、上传和新建入口](../../../assets/knowledge/workbuddy/concept-alignment/07-skill-actions.png)

*如果团队已经整理好了现成 Skill，也可以直接导入，省去重复配置。*

![导入现成 Skill](../../../assets/knowledge/workbuddy/concept-alignment/08-import-skill.png)

*也可以自行创建 Skill。*

![新建 Skill](../../../assets/knowledge/workbuddy/concept-alignment/09-create-skill.png)

![配置自定义 Skill](../../../assets/knowledge/workbuddy/concept-alignment/10-skill-builder.png)

*已安装的 Skill 也可以继续管理，比如启用、停用，或者根据任务需要调整配置。*

![管理已安装的 Skill](../../../assets/knowledge/workbuddy/concept-alignment/11-installed-skills.png)

![调整 Skill 设置](../../../assets/knowledge/workbuddy/concept-alignment/12-skill-settings.png)

## 连接器：让 WorkBuddy 接到真实工具和数据

有些任务只靠对话里的信息和本地文件就能完成，但有些任务需要去其他系统里取数据或执行操作，这就是连接器负责的部分，比如读取邮箱里的邮件、访问云文档、连接数据库，或者操作其他已经接入的工具。连接器的底层核心是 MCP，主要解决的是：WorkBuddy 能不能拿到任务需要的外部信息，以及能不能在对应系统里继续操作。

![连接器页面概览](../../../assets/knowledge/workbuddy/concept-alignment/13-connectors-overview.png)

*可以直接连接现成连接器，比如飞书。*

![选择飞书连接器](../../../assets/knowledge/workbuddy/concept-alignment/14-feishu-connector.png)

*点击卡片右上角的加号，就可以开始接入飞书。按提示完成授权后，WorkBuddy 才能在任务中读取对应的飞书内容。*

![完成飞书连接授权](../../../assets/knowledge/workbuddy/concept-alignment/15-feishu-authorization.png)

*如果现有连接器不够用，也可以从右上角进入“自定义连接器”。*

![进入自定义连接器](../../../assets/knowledge/workbuddy/concept-alignment/16-custom-connectors.png)

*自定义连接器会进入 MCP 管理器，在这里可以继续配置和管理自己的连接方式。*

![在 MCP 管理器中配置连接方式](../../../assets/knowledge/workbuddy/concept-alignment/17-mcp-manager.png)

## 三者放在一起看

| 概念 | 解决的问题 | 更像什么 | 典型场景 |
|---|---|---|---|
| 专家 | 谁来做这件事 | 岗位视角 / 角色身份 | 销售专家、内容专家、分析专家 |
| Skill | 这类事平时按什么方法做 | 工作流程模板 | 写作规范、PPT 流程、调研流程 |
| 连接器 | 它能不能碰到外部系统 | 外部能力入口 | 邮箱、会议、云文档、数据库 |

## 它们怎么一起工作

真实任务里，它们可以在同一个任务里一起使用。

比如你要根据一周的销售邮件整理一份销售周报 PPT：

- 专家可以提供销售分析视角，判断哪些信息更值得放进周报；
- Skill 可以规定周报的结构、分析步骤和输出格式；
- 连接器则可以用来读取原始邮件或相关文档。

最后得到的结果，既有专业判断，也能按固定方法执行，还能直接使用真实任务里的资料。

## 最容易搞混的地方

### 专家和 Skill 的区别

专家提供的是岗位视角和判断方式，Skill 保存的是一套可以重复使用的执行方法。同一个专家可以搭配不同 Skill，同一个 Skill 也可以被不同专家使用。

### 连接器不会自动让任务变得更专业

连接器解决的是「接入」问题。它可以让 WorkBuddy 读取或操作外部系统，但具体应该关注什么、按照什么方法完成任务，仍然要由任务要求、专家或 Skill 来决定。

### 没有连接器，很多任务仍然可以做

如果暂时没有对应的连接器，也可以把需要的资料放进工作区，再交给 WorkBuddy 处理。区别更多在于：有连接器时，取数据和后续操作可以更直接；没有连接器时，需要你先把材料准备好。比如没有邮箱连接器时，你仍然可以把邮件导出成 `emails.md` 放进工作区，再让专家和 Skill 去处理。

## 一句话对齐

- 专家 ≈ 有岗位视角的 AI 同事
- Skill ≈ 可复用的工作方法包
- 连接器 ≈ 让 AI 接入外部系统的桥
