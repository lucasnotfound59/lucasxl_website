---
title: "EWC / Permuted MNIST"
summary: "通过连续的 Permuted MNIST 任务，对比 EWC、L2 Regularization 与 SGD 的遗忘表现。"
coverAlt: "EWC / Permuted MNIST 示意图"
---

## 研究问题

随着模型学习的任务增多，抵抗 Catastrophic Forgetting 的效果如何变化？

## 为什么重要

Continual Learning 系统需要在适应新任务的同时保留旧知识。

## 个人贡献

项目工作包括训练评估流程、对照实验以及结果可视化。

## 研究方法

在 20 个连续的 Permuted MNIST 任务上，对比 SGD、L2 Regularization 与 Elastic Weight Consolidation（EWC）。

## 结果与证据

项目记录包含各任务的结果表和遗忘曲线。后续会补充图表与复现说明。

## 局限

基准实验不等于通用终身学习能力；不同随机种子下的波动同样重要。

## 反思与下一步

整理实验配置，并通过重复实验检查对照结果的稳定性。
