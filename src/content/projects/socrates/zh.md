---
title: "Project SOCRATES"
summary: "修订人类与模型的 Confidence 研究，区分 Probability Mapping Sensitivity、错误判别能力，以及行为证据能支持的结论。"
coverAlt: "Project SOCRATES 示意图"
---

## 摘要

表达出来的信心能否帮助识别错误？SOCRATES 使用 400 道判断题和五档 Verbal Confidence，比较 46 名中文高中生（1,647 个有效回答）、19 个英文提示模型配置与六个中文提示配置。11 月修订将依赖概率赋值的 Calibration 指标，与基于 Confidence 排序的错误判别分开。在指定的 320 种概率映射中，25 个人类—模型 Calibration 比较均出现过方向反转。共同题目与人类作答暴露加权分析中，五个配置保留了足够错误数；原题库上，五个汇总人类减模型 M-ratio 差值的同时区间均为正。更宽的题目剔除分析保留四个正区间，另一个包含零。结果限于本研究工具与汇总比较，不能建立平均个体优势、普遍模型排名或内部 Metacognition 结论。

*依据 2026 年 11 月论文修订更新。时间线包含研究与修订阶段，不表示持续新增数据；此处不声明论文已发表或获接收。*

## 研究问题

人类和语言模型的信心是否以相同方式区分正确与错误？系统即使准确率很高，也可能对正确和错误答案给出几乎一样的信心。我希望分别考察准确率、整体 Calibration 与错误判别。

## 为什么重要

“比较确定”这样的文字标签并不是已经测量的概率，将其转成数字是分析选择。如果结论随赋值改变，就不能据此给出普遍的 Calibration 排名。报告的信心也是行为证据，不能直接证明内省、理解或意识。

## 项目角色与研究过程

这是我的独立研究项目。我推进题库、问卷与模型评估流程、聚合分析和研究表达。后续修订重点检查测量假设、共同题目比较、题目内容敏感性，以及汇总和个体估计的区别。本页只展示聚合结果，不公开参与者记录或私有研究材料。

## 实验设计

题库分为常规知识、学科知识、陷阱，以及构造说法与真实冷僻命题四类。人类回答覆盖 201 道实际出现的题目；模型通常每题采样四次。六个中文提示配置在 9,600 次尝试中产生 9,597 个有效回答。模型配置和重复输出不能视为与人类相同的独立参与者。

修订分析检查 320 种文字标签到概率的映射，在共同题目上按人类作答暴露加权模型，采用参与者与题目的 Crossed Resampling。实质性 M-ratio 比较要求模型至少保留 30 个原始匹配错误，并通过分别剔除不同题目集合检查内容敏感性。

## 结果与证据

**Calibration 排名依赖映射。** 在指定网格中，25 个人类—模型 ECE 比较都曾反转方向。网格不能确定参与者实际上如何理解标签，因此早期单一赋值下的 ECE 排名已不作为当前结论。

**匹配分析中的汇总错误判别存在差异。** 五个配置达到错误数门槛。原题库上，人类减模型的五个汇总 M-ratio 同时区间均大于零。剔除 16 道歧义题后保留这一结果；更宽的 40 题剔除保留四个正区间，中文 Gemma E2B 的区间包含零。各组区间分别调整，不能合并理解为跨分析的共同覆盖。

**汇总与个体估计回答不同问题。** 合并最低三档置信度后，人类参与者层级模型的几何平均 M-ratio 为 1.280 [1.071, 1.499]，原量表为 1.315 [1.115, 1.539]。汇总预测未能覆盖全部信心使用差异，受约束的 Crossed Bayesian Fit 也未通过诊断，因此不能建立充分调整后的平均个体人类—模型对比。

### 历史图表

下方四图保留自原始英文模型队列分析，分别展示早期准确率、未匹配 M-ratio、构造题表现和错误数诊断。它们是研究过程的历史图示，不是 11 月的匹配估计；结论以上方修订分析为准。

<figure class="research-figure">
  <a href="/images/socrates/c_accuracy_by_type.png"><img src="/images/socrates/c_accuracy_by_type.png" width="958" height="633" alt="人类与语言模型在常规、学科、陷阱和幻觉四类题目上的准确率比较" loading="lazy" decoding="async" /></a>
  <figcaption>历史原始英文队列分析：各类题目准确率。人类与模型任务语言不同，本图不是共同题目调整后的比较。</figcaption>
</figure>

<figure class="research-figure">
  <a href="/images/socrates/c_mratio.png"><img src="/images/socrates/c_mratio.png" width="1022" height="581" alt="人类与四个错误充足模型组的 M-ratio 估计值和聚类自助区间" loading="lazy" decoding="async" /></a>
  <figcaption>历史未匹配 M-ratio 估计。共同题目匹配后，错误数资格与估计均发生变化，本图不能证明修订后的比较。</figcaption>
</figure>

<figure class="research-figure">
  <a href="/images/socrates/c_hallucination_acc.png"><img src="/images/socrates/c_hallucination_acc.png" width="1153" height="633" alt="人类与各模型配置在历史构造题子集上的准确率" loading="lazy" decoding="async" /></a>
  <figcaption>历史构造题子集表现，不是完整幻觉类别。构造说法可包含真实概念，不能据此断言其中所有实体均不存在。</figcaption>
</figure>

<figure class="research-figure">
  <a href="/images/socrates/c_errors_ceiling.png"><img src="/images/socrates/c_errors_ceiling.png" width="2661" height="1761" alt="模型错误数及其对可靠估计 M-ratio 所形成的测量天花板" loading="lazy" decoding="async" /></a>
  <figcaption>历史全题库错误数。修订分析在共同题目及每轮剔除后重新判断资格，全库错误数本身不足以确定可估计性。</figcaption>
</figure>

## 局限与反思

研究限于一个较小的学生群体与固定工具。记录独立性的不确定性和未知问卷分配仍是局限。收集时没有询问文字标签对应的数值概率，题目内容核查也发生在修订阶段。模型队列的语言、服务栈、模型实现与采样条件不同，不能隔离语言因果效应；许多配置接近满分，错误太少，也无法可靠估计 M-ratio。

最重要的经验是：测量假设站不住时，需要修改结论。准确率、某个映射下的 Calibration Error、错误判别能力和内部理解是不同的属性。

## 下一步探索

我希望设计更明确的置信度收集协议，改进题目验证与收集记录，并研究不确定性如何影响后续决策。“先回答、再解释”仍是未来实验方向，不能把流畅解释直接算作理解。此外，我与队友在 Stanford Venture Trip 期间开发了 [Visit Smoothie](/projects/visit-smoothie/)，这段工程经历与本研究的证据分开。

*来源说明：当前结果依据 11 月修订论文及其共同题目、敏感性分析。保留的四幅图来自原始聚合分析，不能视为更新后的匹配结果。*
