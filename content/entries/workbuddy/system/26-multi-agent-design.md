---
title: "多 Agent 系统设计：从单次任务到协作系统"
slug: "workbuddy-multi-agent-design"
section_name: "系统沉淀"
public_summary: "多 Agent 设计不是让角色变多，而是让任务分工、状态流和交接边界变清楚。"
estimated_read_minutes: 15
status: "published"
---
一个任务里如果同时包含资料研究、内容生成、审核、发布等不同环节，单个 Agent 往往要在多个目标之间切换，当这些环节已经有比较清楚的边界时，可以把任务拆给不同 Agent，再通过固定的交接方式把结果串起来。

多 Agent 的价值主要体现在**分工和协作关系更清楚**，而不是角色数量更多。

## 什么时候值得用多 Agent

比较适合拆成多 Agent 的任务，通常有这些特点：

- 一个任务里包含几类明显不同的工作
- 不同环节需要使用不同工具、资料或权限
- 部分任务可以并行处理
- 每个阶段都有比较明确的中间结果
- 拆开后能提升稳定性，或者减少重复处理

比如：

> 资料研究 → 内容撰写 → 审核 → 发布

或者：

> 线索整理 → 数据分析 → 汇报生成

这类任务的阶段比较清楚，前一步的结果也可以直接成为后一步的输入。

如果一个任务本身很简单，或者目标、输入和验收方式还在频繁变化，暂时没有必要增加多个 Agent，协作本身也会带来额外的上下文传递和协调成本。
![多 Agent 任务协作流程](../../../assets/knowledge/workbuddy/system/multi-agent-design/01-agent-workflow.png)
## 角色怎么拆

角色名称不是最重要的，关键是每个角色负责的工作能不能区分开。

例如下面这种划分：

- 内容专家
- 增长专家
- 运营专家

看上去分成了三个角色，但实际工作很容易重叠，更合适的方式，是让每个 Agent 对应一个明确的职责、工具范围或阶段产物，例如：

- **资料研究**：查找和整理原始材料
- **内容生成**：根据研究结果完成初稿
- **质量审核**：按验收标准检查问题
- **交付处理**：把确认后的结果推到目标位置

## 一个常见的协作结构

多 Agent 系统里经常会出现几类职责：

|职责|主要负责|
|---|---|
|**Coordinator**|拆任务、分派工作、收集阶段结果|
|**Worker**|完成具体子任务|
|**Reviewer**|检查结果是否达到要求|
|**Delivery / Publisher**|将最终结果交付到目标位置|

不需要每次都建立四个独立 Agent。

例如一个简单的研究任务，可能只需要：

> Researcher → Writer → Reviewer

如果最终发布仍然由人完成，就没有必要再单独设置 Publisher，更重要的是，任务里需要有人承担这些职责，而不是固定使用几个角色。

---
## Agent 之间传什么

多 Agent 协作时，不建议把完整历史对话一直传给下一个 Agent。

更合适的做法是，只传递下一步真正需要的信息，例如：

> 原始资料 → 研究结果 → 初稿 → 审核意见 → 最终稿

在 WorkBuddy 里，可以直接用文件作为这些中间结果的载体：

```
multi-agent/
  input/
  work/
    01-plan.md
    02-research.md
    03-draft.md
    04-review.md
  output/
    final.md
  handoff.md
```

这样每个 Agent 都有明确的输入和输出，也更容易定位问题发生在哪一步。

---
## 任务状态要统一

多个 Agent 同时参与以后，还需要有一份统一的任务状态。

例如：

```
planned
↓
in_progress
↓
awaiting_review
↓
needs_revision
↘
approved
↓
delivered
```

如果审核没有通过，就从 `awaiting_review` 进入 `needs_revision`，修改后重新提交审核。

每个状态最好都对应一个明确产物：

|状态|对应内容|
|---|---|
|planned|任务计划|
|in_progress|阶段产物|
|awaiting_review|待审核版本|
|needs_revision|修改意见|
|approved|已确认版本|
|delivered|最终交付记录|

这样不同 Agent 不需要猜“现在到底做到哪一步”，后续也方便继续接任务。

![多 Agent 之间的交接方式](../../../assets/knowledge/workbuddy/system/multi-agent-design/02-agent-handoff.png)

---

## 交接信息要固定

一个 Agent 完成任务以后，下一步最好不需要重新了解整段过程。

可以固定保留几项信息：
![多 Agent 的审核与反馈流程](../../../assets/knowledge/workbuddy/system/multi-agent-design/03-agent-review.png)
这部分可以统一记录在 `handoff.md` 中


---

## 最终交付要有人负责

多个 Agent 都完成自己的部分，并不代表任务已经完成。

最后仍然需要一个明确的责任节点，用来：

- 汇总阶段结果
- 检查最终版本
- 判断是否需要返工
- 确认最终交付

这个责任可以由 Coordinator 承担，也可以由 Reviewer 或人工负责人完成，重点是最终版本只有一个明确出口，避免多个 Agent 各自保留一套结果。


---
## 模板A：多 Agent 设计卡

如果一项任务准备拆成多个 Agent，可以先把下面几项写清楚。

```
# Multi-Agent 设计卡

## 任务目标
-

## 最终验收
-

## 角色

### Agent 1
职责：
输入：
输出：
使用工具：
不负责：

### Agent 2
职责：
输入：
输出：
使用工具：
不负责：

### Agent 3
职责：
输入：
输出：
使用工具：
不负责：

## 状态流
planned →
in_progress →
awaiting_review →
approved →
delivered

## 最终交付责任
-
```

其中“**不负责什么**”很有必要。

如果两个 Agent 在这一栏出现大量重叠，通常说明角色还需要重新划分。

---

## 模板B：handoff 模板

每个 Agent 完成自己的阶段后，可以留下一个简短交接记录：

```
# Handoff

当前角色：
当前状态：

使用材料：
-

已完成：
-

产物位置：
-

未解决问题：
-

下一步：
-

验收要求：
-
```

不需要记录完整思考过程，只要让下一个节点能继续工作即可。

---

多 Agent 适合解决已经能够清楚拆分的复杂任务，如果单 Agent 本身已经能稳定完成，继续增加角色往往只会增加协调成本。

开始设计时，可以先问三个问题：

**为什么要拆？每个 Agent 各自负责什么？它们之间靠什么完成交接？**

这三个问题能写清楚，再考虑增加更多角色。
