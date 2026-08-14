---
title: "Skill 设计：把一次成功蒸馏为可执行 Skill"
slug: "workbuddy-skill-distillation"
section_name: "系统沉淀"
public_summary: "Skill 的价值不是省几句话，而是让产物结构稳定、流程可复现、边界可控。"
cover_url: "http://142.248.136.161/uploads/20260803070231-a565efbf-5d70-4c86-9ea4-63f7ada066ae.jpg"
status: "published"
---
当一类任务已经做过几次，而且处理方式开始稳定，就可以考虑把它整理成 Skill。
## 什么时候值得做成 Skill

通常满足这几个条件：

- 同类任务会重复出现
- 处理步骤比较固定
- 输出形式相对明确
- 已经有清楚的验收标准
![判断任务是否适合整理成 Skill](../../../assets/knowledge/workbuddy/system/skill-distillation/01-skill-decision.png)
如果任务还在不断试方法，先继续跑几次，不必急着封装。
## Skill 里要留下什么
![Skill 的组成与执行流程](../../../assets/knowledge/workbuddy/system/skill-distillation/02-skill-flow.png)
重点保留几类稳定信息：

|内容|需要明确什么|
|---|---|
|输入|需要哪些材料|
|处理规则|按什么方法处理|
|边界|哪些不能改、不能自行补充|
|输出|最后交付什么|
|验收|怎么判断结果合格|
比如“周会整理”跑通几次后，可以固定这些规则：

- 按时间顺序读取记录
- 同一事项合并，以最新状态为准
- 已完成事项不再进入当前待办
- 没有明确负责人或时间时标记“待确认”
- 固定输出会议纪要和待办清单v
## “一次成功不该只发生一次”

换一批类似材料再测试一两次，如果输入变化后，这套规则仍然适用，输出也基本稳定，就可以进一步整理成 Skill，后面再遇到同类任务时，只需要替换新的输入材料，不必重新说明整套做法。
