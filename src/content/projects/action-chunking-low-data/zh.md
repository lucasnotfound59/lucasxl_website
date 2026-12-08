---
title: "Action Chunking under Low Data"
summary: "一项进行中的研究：在有限示范和隐藏指令延迟下比较 Observation History 与 Prediction Memory，并建立可审计的评估流程。"
coverAlt: "Action Chunking 研究示意图"
---

## 研究问题

在示范数据有限且指令执行延迟不可见时，策略更受益于 Observation History，还是控制器对重叠动作预测的记忆？暂定标题为“Observation Memory or Prediction Memory under Hidden Delay?”。机制研究仍在进行。

## 为什么重要

机器人可能观察到当前状态，但先前指令仍在等待执行。Observation History 与过去预测的聚合，是应对这种错位的不同方式。受控比较必须将它们与 Prediction Horizon、重新规划前执行的动作数及数据量分开。

## 项目角色与研究过程

我正在构建协议和训练、评估基础设施，组织配对场景及嵌套示范子集，并检查控制器行为和可复现性。流程先建立参考基线与可审计的控制条件，再检验记忆假设。

## 实验设计

主协议使用基于图像的 Diffusion Policy 与 Drake Push-T，固定 Executed Prefix E = 1、Prediction Horizon H = 16，改变 Observation History C、聚合窗口 W、示范数量 N 和隐藏 FIFO 指令延迟 D。嵌套子集采用 N = 25、50、100、180。Number of Function Evaluations（NFE）、Executed Prefix E 和指令延迟 D 是不同变量。

配对场景清单与采样种子支持匹配比较。DBP，以及受控的 ACT-CVAE、ACT-no-VAE、Drifting-ACT 比较，属于拟议或需满足条件后开展的扩展，不是已完成的发现。记忆机制假设仍是待检验假设。

## 结果与证据

已实现的工作包括上游训练与评估集成、配对场景清单、嵌套子集、历史与聚合控制器、FIFO 延迟测试和审计日志。Stage0 记录报告了 47 项本地测试，以及两次各含两个 rollout、输出逐字节一致的可复现性运行。这些是工程检查，不能证明某种记忆机制更优。

暂时性的上游参考评估在相同的 50 个场景和采样种子上比较最终 EMA 与最佳 EMA Checkpoint：分别为 41/50（82%）和 38/50（76%），仅来自一个训练种子。该基线采用 C2/rawH16，含 15 个未来动作，Executed Prefix 为 E8；它不是主协议的 H16/E1 实验，不能证明记忆类型带来提升、多训练种子结论或新方法优于基线。

## 局限与反思

完整机制研究尚未完成。参考 Checkpoint 结果来自一个训练种子，小规模可复现性检查不能证明稳定的任务表现。历史未完成的先导实验不作为已完成的跨种子结果。解释性能差异前，必须先固定控制器语义和评估来源。

## 下一步探索

完成受控的 H16/E1 机制实验，使用多个训练种子重复，比较不同数据量与延迟下的配对结果。架构扩展应在满足协议条件后开展。这些是后续实验，不是已经测得的提升。

*来源说明：仓库实验设计 v0.3、9 月 23 日 Stage0 与 Drake Smoke Test记录，以及配对基线摘要。[源码仓库（私有，需要协作者权限）](https://github.com/lucasnotfound59/action-chunking-low-data)。验证记录来自这些文档，不声称本页重新运行了研究实验。*
