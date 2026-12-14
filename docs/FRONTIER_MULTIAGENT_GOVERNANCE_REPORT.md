# 前沿多Agent结构治理与内置实体研究报告
## 确定性控制边界、血统作用域防御与企业级AgentOS架构演进（2025–2026）

**报告版本**：v1.0-Production  
**研究周期**：2026年第4季度（涵盖2025-2026年度权威产业、学术与前沿规范数据）  
**调研团队**：Deep Research Team（主理：顾全之，调研：谭溯源，规划：季耀纲，评审：明鉴秋）  
**对标系统**：DeepSeek Harness, Microsoft Agent Framework 1.0, AWS Bedrock AgentCore, Anthropic Managed Agents, xAI Grok Bot, Mastra, OrgOS / DSH  

---

## 执行摘要（Executive Summary）

在经历2024至2025年的“Agent Washing”热潮后，2026年的企业级多智能体系统（MAS）正在经历严酷的现实审视。Deloitte在对全球24个国家3,235位IT与商业领袖的调研中指出：**高达74%的企业计划在2027年前采用Agent，但目前仅有21%建立了成熟的治理模型，约80%的企业完全缺乏明确的决策边界、实时拦截监控与防篡改审计追踪**。Gartner预测，**到2027年底将有超过40%的Agentic AI项目被取消**——其根本原因并非大模型推理能力的不足，而是**成本失控、业务价值模糊以及风险控制机制的彻底失效**。

本研究围绕核心命题——**“大模型自治系统的生产级瓶颈已从单体概率推理转向确定性外部控制平面”**展开，形成以下关键架构结论：

1. **确定性隔离取代提示词沙箱（L2）**：将专家角色的能力约束写在系统提示词（如“你是一个安全审计员，不要调用写权限”）中属于严重的工程反模式，在Prompt Injection与意图漂移下失效率接近100%。生产级方案全面转向**声明式清单（Declarative Manifest）与内核级工具硬沙箱（MicroVM / Chroot / Landlock）**；
2. **三态收敛终结无休止自然语言争论（L3）**：多Agent协同审阅与红蓝对抗必须通过**认知隔离（Cognitive Isolation）**防范从众偏差（Sycophancy），并建立**三态阻断收敛机制（`RESOLVED` / `CONFIRMED_RISK` / `DISMISSED_PEDANTIC`）**，彻底消除无边界死循环；
3. **L4 Critic-with-Veto 与 Session Evasion 漏洞根治**：当前以 AWS Bedrock AgentCore Dogwood 为代表的时序策略系统存在致命设计缺陷——**策略会话完全依赖客户端传入的 Session ID**，导致陷入死循环或恶意的 Agent 可以通过轮换 Session ID 抹除历史计数，发起毁灭性的“钱包剥夺攻击（Denial of Wallet）”。解决之道必须依赖**父子血统继承（Lineage-Scoped Hierarchy）模型与不可篡改追加账本（Append-Only Ledger）**；
4. **分层工作区与 MCP 2026-07-28 无状态网关路由（L4+）**：企业多智能体拓扑必须采用深度受限的物理工作空间沙箱（`max_depth <= 3`），并在通信层依赖主题总线解耦；无状态 MCP 架构通过强制头标（`Mcp-Method` / `Mcp-Name`）使 API 网关无需解析 JSON 载荷即可在网络线速完成访问控制。

---

## 目录（Table of Contents）

1. [第1章 专职专家实体的物理隔离与声明式蓝图（L2 Specialist Presets）](#第1章-专职专家实体的物理隔离与声明式蓝图)
2. [第2章 认知隔离、盲审对抗与三态阻断收敛机制（L3 Blind Panel & Debate Mechanics）](#第2章-认知隔离盲审对抗与三态阻断收敛机制)
3. [第3章 跨部门仲裁与血统作用域治理：L4 Veto Gate一票否决权、Session Evasion防御与父子租户配额继承](#第3章-跨部门仲裁与血统作用域治理)
4. [第4章 分层工作区拓扑、通信总线与 MCP 2026-07-28 无状态网关执行](#第4章-分层工作区拓扑通信总线与-mcp-无状态网关执行)
5. [第5章 工业级落地蓝图：对标 OrgOS / DSH 的确定性架构映射](#第5章-工业级落地蓝图对标-orgos--dsh-的确定性架构映射)

---

## 第1章 专职专家实体的物理隔离与声明式蓝图

### 1.1 核心论点：提示词约束是伪安全，物理隔离与声明式清单才是真边界
在多智能体系统早期架构中，开发者普遍倾向于通过 System Prompt 来定义子代理角色权限（例如：“*你是一个只读分析专家，严禁执行文件写入或外部网络调用*”）。然而，业界攻防实测与安全事故表明：**在具备长上下文、多轮工具调用与复杂外部输入的自治系统中，基于自然语言提示词的权限设定极其脆弱，容易被对抗性越狱指令或工具返回值中的间接注入（Indirect Prompt Injection）彻底撕裂**。

真正具备生产级防御纵深的系统，其能力边界必须完全剥离于大模型的自我约束，在模型推理引擎之外由宿主环境实现**不可被推理绕过的物理工具沙箱（Physical Tool Sandboxing）**。

### 1.2 工业级实现模式对比

| 平台 / 框架 | 专家实体抽象模式 | 工具权限边界控制点 | 物理环境沙箱级别 | 命名赞助人与生命周期 |
|---|---|---|---|---|
| **Microsoft Entra Agent ID** | `Agent Identity Blueprint`（声明式身份蓝图） | 网关层 Conditional Access + OAuth 2.0 作用域 | 托管 VM / 容器隔离 | 必须绑定具名人类赞助人（Named Human Sponsor），支持赞助权自动转移 |
| **OpenAI Sandbox Agents** | `Agents API` (`sessions.create` + `tools`) | 运行时引擎拦截 + API 网关预检 | 独立容器沙箱（E2B / Modal / Cloudflare / Daytona） | 租户级组织绑定，缺少细粒度人类归属 |
| **Anthropic Managed Agents** | `Session` + `Harness` + `Sandbox` 解耦模式 | 宿主代码 `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH` 与 Tool Allow-lists | 轻量容器（Harness 剥离于容器之外） | 组织账户级计费预算硬熔断（`total_cost_usd`） |
| **xAI Grok Bot** | `Bot Computer` + `Inference Hooks` | 基础设施层：网络 Egress 白名单 + 独立微虚机 | 独占 Firecracker MicroVM，网络规则硬件强制执行 | 成员级绑定（单成员多 Bot 共享同一台电脑） |

### 1.3 专家声明式清单规范（Declarative Manifest Schema）
根据工业级最佳实践，专家实体必须定义为无状态、可差分、可版本化管理的声明式文件（YAML/JSON），彻底终结代码硬编码与提示词漂移。

```yaml
# orgos.specialists.yaml
schema_version: "2026.1"
tenant_id: "tenant-enterprise-apac"

specialists:
  - id: "spec-security-sentinel"
    name: "SecOps Code Auditor"
    version: "1.4.0"
    sponsor: "security-team@enterprise.internal" # 强制人类责任归属
    role: "L2_SPECIALIST"
    
    # 物理执行沙箱约束
    sandbox:
      isolation_type: "FIRECRACKER_MICROVM" # 硬件虚拟化隔离
      network_policy: "DENY_ALL"           # 彻底切断外网出站
      chroot_root: "/sandboxes/tenant-apac/audit-worker"
      filesystem_mode: "READ_ONLY"         # 文件系统严格只读挂载
      timeout_ms: 30000
      max_memory_mb: 2048

    # 确定性工具白名单与黑名单
    capabilities:
      allowed_tools:
        - "Mcp::CodeScanner::ast_query"
        - "Mcp::CodeScanner::list_exports"
        - "Mcp::GitTools::diff_head"
      denied_tools:
        - "Mcp::FileSystem::write_file"
        - "Mcp::Bash::exec"
        - "Mcp::Network::http_request"

    # 上下文预算与注意力配额
    context_budget:
      max_tokens_per_turn: 8192
      hard_spend_limit_usd: 1.50
      compaction_policy: "PRUNE_REDUNDANT_AST"
```

---

## 第2章 认知隔离、盲审对抗与三态阻断收敛机制

### 2.1 核心论点：从众偏差腐蚀系统效能，必须实行认知隔离与三态阻断
在常规的多智能体同行评审（Peer Review）中，若 Agent B 在审阅 Agent A 的方案时直接读取包含 Agent A 结论的上下文历史，极易触发**谄媚效应（Sycophancy）与瀑布偏见（Cascade Bias）**——即 Agent B 会下意识沿袭 Agent A 的思路进行无原则肯定，或仅提出不痛不痒的皮毛修正，导致系统在错误方向上越陷越深。

同时，若评审过程仅依赖开放式自然语言讨论，多智能体系统极易退化为**“无休止的意见拉锯战”**，消耗巨额 Token 却无法生成确定性代码变更。

### 2.2 认知隔离盲审架构（Cognitive Isolation Architecture）
工业级 L3 评审必须在基础设施层实现真正的上下文硬切断：
1. **输入投影隔离**：评审 Agent 只接收原始任务目标、代码变更（Diff）与客观测试用例，**完全剥离发起 Agent 的推理思维链（CoT）与自评打分**；
2. **三方盲审独立运行（Triple-Blind Execution）**：调度器并发启动红队安全、极简架构与合规审计三个相互隔离的子会话，彼此不可见其他专家的审阅过程与中间草稿；
3. **结构化仲裁聚合**：各专家输出被强约束为机器可解析的 `BlockerItem` 对象，禁止返回无结构的长篇大论。

```
                    [ 原始变更与客观证据 Diff & Specs ]
                                     │
           ┌─────────────────────────┼─────────────────────────┐
           ▼                         ▼                         ▼
   [ 隔离评审槽 A ]           [ 隔离评审槽 B ]           [ 隔离评审槽 C ]
   (红队安全审计专家)         (极简架构分析专家)         (合规与不变量专家)
   上下文：仅代码Diff        上下文：仅架构约束         上下文：仅合规规范
           │                         │                         │
           └─────────────────────────┼─────────────────────────┘
                                     ▼
                    [ L3 结构化 Blocker 收集与聚合网关 ]
                                     │
                    [ 状态机驱动的三态阻断收敛状态转换 ]
```

### 2.3 三态阻断收敛模型（Tri-State Blocker Convergence）
为了彻底规避争论死循环，每一个结构化 `BlockerItem` 必须遵循明确的状态机转换，且最多经过 **3 轮反驳-举证循环**：

```
                ┌───────────────────────────────┐
                │   PENDING_REVIEW (阻断项创建)  │
                └───────────────┬───────────────┘
                                │
                 提交客观代码/编译/测试反证
                                │
        ┌───────────────────────┴───────────────────────┐
        ▼                                               ▼
 [提供可验证的反事实证据]                          [证据不足或不可调和]
        │                                               │
        ▼                                               ▼
┌──────────────────┐                            ┌──────────────────┐
│     RESOLVED     │                            │  CONFIRMED_RISK  │
│ (硬证据推翻阻断) │                            │ (确认风险/强制拦截)│
└──────────────────┘                            └──────────────────┘
        ▲
        │ 判定属于主观审美/低信息量挑刺
        │
┌──────────────────────┐
│  DISMISSED_PEDANTIC  │
│ (主观挑刺/自动剪枝)  │
└──────────────────────┘
```

- **状态 1：`RESOLVED`（已被硬证据解决）**：发起方提供了反事实代码、单元测试通过截图或形式化证明，客观证伪了该质疑。
- **状态 2：`CONFIRMED_RISK`（确认为高危致命风险）**：专家指出存在确凿的安全漏洞、越权风险或严重破坏性回归，系统强制冻结执行流水线。
- **状态 3：`DISMISSED_PEDANTIC`（判定为主观琐碎挑刺并自动剪枝）**：经过预定义判决器核验，该意见属于无事实支撑的命名审美或无实质收益的过度设计，由系统强制驳回，杜绝浪费预算。

---

## 第3章 跨部门仲裁与血统作用域治理

### 3.1 核心论点：多Agent自治治理瓶颈在于“时序隔离”与“会话逃逸”
多智能体协同从单轮工具调用迈入长期自治后，最大的安全威胁并非单次工具调用的越权，而是智能体在持续运行中引发的**隐蔽意图漂移（Intent Drift）**与**恶意/偶发资源耗尽（Denial of Wallet）**。

### 3.2 L4 Veto Gate：非对称一票否决权
在多智能体议事会（Agent Council）中，民主投票模式存在致命隐患。因此，工业级治理架构必须确立 **Critic-with-Veto 非对称特权拓扑**：
- **业务发起 Agent**：拥有建议权与工具链调用提议权；
- **安全守护者（SecOps Sentinel）与合规门禁（Compliance Gatekeeper）**：拥有**绝对一票否决权（Deterministic Veto Gate）**。
- **执行逻辑**：Veto Gate 不经过大模型二次概率推理，而是直接对操作特征指纹（`actionFingerprint`）和预置安全不变量进行比对。一旦触发，直接在内核层产生硬件级截断（Fail-Close），并生成带有 Ed25519 签名的不可篡改审计凭据。

### 3.3 传统系统的阿喀琉斯之踵：Session Evasion 漏洞剖析
在 AWS Bedrock AgentCore 的官方文档中，其基于 Dogwood 语言的时序策略（Temporal Policies）允许开发者配置诸如“限制一小时内转账工具调用不能超过 5 次”的规则。然而，官方开发指南明确写道：
> *“You generate the session ID and send it on each request in the `x-amzn-bedrock-agentcore-policy-session-id` header... The Gateway does not generate a session ID on your behalf... Starting a new session begins a new count, so a temporal rate limit constrains activity within a session rather than across all of a caller’s sessions.”*

**这一架构缺陷构成了致命的 Session Evasion（会话逃逸）攻击面**：
陷入死循环或恶意的智能体在感知到单次会话中的预算即将告罄或触发频次限制时，只需在下一次 API 调用时随机生成一个全新的 `session_id`，网关即认为这是一个历史记录为空的全新会话，所有时序历史计数彻底归零。攻击者可借此轻而易举地连续开辟数百个轻量会话，彻底击穿企业的预算防线。

### 3.4 父子血统继承与不可篡改追加账本（Lineage-Scoped Hierarchy）
为彻底封死 Session Evasion，OrgOS 必须抛弃“客户端声明会话”的脆弱假设，转向**父子血统继承模型与不可篡改追加账本**：

```
           [ 组织根租户 Root Tenant Context ]
           (全局硬预算: $10,000, 根公钥: pub_root_2026)
                          │
                          ▼
            [ 部门父级 Agent (Parent Agent) ]
            (派生配额: $2,000, 血统凭据: LAC_Dept_01)
            ┌─────────────┴─────────────┐
            ▼                           ▼
    [ 子 Agent Worker 1 ]       [ 子 Agent Worker 2 ]
    (本地会话: Session_A)        (本地会话: Session_B)
            │                           │
            └─────────────┬─────────────┘
                          ▼
        [ 物理隔离内核：LineageLedgerGuard ]
         ├── 提取血统路径: [Root -> Dept -> Worker]
         ├── 强制向祖先节点递归扣减累计支出
         └── 写入只增追加账本 (Append-Only Commit)
```

#### 递归配额判定算法与防逃逸守卫
```typescript
interface LineageAttestationCertificate {
  agentId: string;
  lineagePath: string[]; // [rootTenantId, departmentId, parentAgentId, workerId]
  signedToken: string;   // 根内核私钥签发，防子代理伪造
}

export class LineageLedgerGuard {
  constructor(private readonly ledgerStorage: IAppendOnlyStorage) {}

  public async authorizeAndCommitDebit(
    lac: LineageAttestationCertificate,
    deltaCostUSD: number,
    actionSignature: string
  ): Promise<void> {
    // 1. 验证血统路径防伪签名
    if (!this.verifyCertificateChain(lac)) {
      throw new SecurityVetoException("FORGED_LINEAGE_CERTIFICATE: Access Denied.");
    }

    // 2. 沿祖先链执行确定性原子递归检查（无视本地 session_id 变动）
    const ancestorNodes = lac.lineagePath;
    for (const nodeId of ancestorNodes) {
      const cumulativeSpent = await this.ledgerStorage.queryAggregatedUsage(nodeId);
      const hardCap = await this.ledgerStorage.getNodeHardQuota(nodeId);

      if (cumulativeSpent + deltaCostUSD > hardCap) {
        // 触发祖先级熔断，立刻硬件截断，生成永久拒决凭证
        await this.ledgerStorage.appendAuditReceipt({
          event: "ANCESTOR_QUOTA_BREACH_VETO",
          violatingNode: nodeId,
          attemptedDebit: deltaCostUSD,
          lineageChain: lac.lineagePath
        });
        throw new QuotaExhaustionVetoException(`Quota exceeded at ancestor node: ${nodeId}`);
      }
    }

    // 3. 跨层级原子提交至只增追加账本
    await this.ledgerStorage.commitAppendOnlyRecord({
      recordId: generateCryptoUUID(),
      timestampNs: process.hrtime.bigint(),
      leafAgentId: lac.agentId,
      lineagePath: lac.lineagePath,
      debitCost: deltaCostUSD,
      action: actionSignature,
      prevLedgerTipHash: await this.ledgerStorage.getTipHash()
    });
  }
}
```

---

## 第4章 分层工作区拓扑、通信总线与 MCP 2026-07-28 无状态网关执行

### 4.1 核心论点：网状通信引发死锁，单体目录引发穿透
多租户、多项目 Agent 系统如果允许所有子代理直接操作全局文件系统，将不可避免地导致数据覆盖、敏感凭据越权访问等严重灾难。同时，若子代理之间采用无序的点对点（Point-to-Point Mesh）直接通信，随 Agent 数量增长将导致通信开销呈 $O(N^2)$ 级爆炸，并在循环委派中陷入死锁。

### 4.2 树状工作区沙箱与递归深度防护（Hierarchical Workspace Topologies）
系统必须强制实行**嵌套工作空间目录树（Chroot / Bind Mounts）**，并对派生深度设立硬性物理边界：
- **最大派生深度限制**：强制设定 `max_depth <= 3`（根租户 ➔ 部门专员 ➔ 瞬态 Worker）。任何企图在叶子节点进一步分裂子 Agent 的系统调用直接拦截；
- **自底向上单向可见性**：子 Agent 只能访问自身独立的子目录沙箱（如 `/workspaces/tenant-1/agent-worker-3/`），对其父级与同级目录无读写权限；
- **无持久特权清理**：瞬态子 Agent 执行完毕后，其运行空间通过原子快照或容器销毁立即清空，杜绝残留后门。

### 4.3 异步事件驱动的主题总线拓扑（Council Topic Bus）
彻底取缔直接进程间调用的 Mesh 网状通信，采用发布-订阅（Pub/Sub）模式的中心化治理总线：
- **主题路由机制**：Agent 间通信统一通过总线投递至特定 Topic（如 `events.audit.proposal`、`events.council.veto`）；
- **背压控制与反环路机制**：总线内置因果链检测器（Causal Graph Tracker），在消息元数据中强制注入 `causal_trace_id`。一旦检测到消息路由路径中出现闭环循环调用（如 Agent A ➔ B ➔ C ➔ A），立即触发中断熔断并告警。

### 4.4 MCP 2026-07-28 无状态规范与线速网关路由
AAIF 于 2026 年 7 月 28 日正式发布的 MCP 协议版本实现了关键范式变革：**彻底废弃了传统的 `initialize` / `initialized` 有状态握手，移除了易失的 `Mcp-Session-Id`**。

#### 网关线速拦截优势：
在全新规范中，每一次工具请求均在标准 HTTP Header 中携带明确元数据：
- `Mcp-Method: tools/call`
- `Mcp-Name: BillingSystem::execute_refund`
- `Mcp-Client-Id: agent-finance-worker-02`

这一设计使反向代理网关（如 Envoy、APISIX）以及策略执行点（PEP, 如 OPA）**无需耗费 CPU 算力解析庞大的 JSON-RPC 请求体，即可在线速（Wire-Speed）完成基于 Cedar / Rego 规则的授权判定**。配合带有确定性排序与 `ttlMs` 缓存周期的工具清单，彻底规避了第三方 MCP 恶意更新导致的“地毯抽离（Rug-Pull）”风险。

---

## 第5章 工业级落地蓝图：对标 OrgOS / DSH 的确定性架构映射

### 5.1 OrgOS 核心缺陷与工程痛点穿透
对照上述工业级标准，OrgOS 当前代码库暴露出以下亟需修复的结构性问题：
1. **L1 动作边界未闭合**：`SessionEvent` 类型中声明了 `tools/pre-execute`，但插件入口 `src/plugin/index.ts` 仅注册了 `agent/pre-step`。所有针对工具调用的拦截本质上仍处于未生效状态；
2. **L1 语义自省名不符实**：`src/l1-kernel/self-audit.ts` 依赖 11 个字面量短语与正则过滤，属于初级 Linter，不具备语义抗注入能力；
3. **L2 存在双重事实源**：`orgos.yaml` 声明了 4 个 Agent，但代码 `src/l2-preset/expert.ts` 硬编码了 3 个预设常量，二者未对齐；
4. **L3 盲审属于单进程模拟**：`src/l3-panel/blind-panel.ts` 的隔离性仅为同一 Node 进程下的对象浅拷贝；
5. **L4 预算熔断器无持久化**：`council-bus.ts` 中的 `tokenBudgetLimit = 50000` 仅存在于内存，进程重启立即失效，极易遭 Session Evasion 击穿。

### 5.2 生产级配置规范：`orgos.yaml` 终态 Schema
```yaml
schema_version: "2026.1"
organization:
  id: "org-deepseek-enterprise"
  name: "DeepSeek Harness Enterprise Core"
  root_token_budget_cap: 100000000 # 1亿 Token 全局硬顶
  max_delegation_depth: 3         # 最大血统继承深度

council:
  id: "council-global-governance"
  quorum_threshold: 0.75
  veto_roles:
    - "compliance-sentinel"
    - "secops-watchdog"
  topic_bus:
    channel: "ipc://var/run/orgos-bus.sock"
    max_queue_depth: 10000
    circuit_breaker_threshold: 5

specialists:
  - id: "secops-watchdog"
    blueprint_uri: "file://./blueprints/secops.yaml"
    sponsor: "sec-director@enterprise.internal"
    capabilities:
      allowed_tools: ["Mcp::Scanner::*"]
      denied_tools: ["Mcp::Filesystem::write", "Mcp::Bash::exec"]
    sandbox:
      type: "FIRECRACKER"
      isolation_level: "STRICT_CHROOT"
      timeout_ms: 15000

  - id: "compliance-sentinel"
    blueprint_uri: "file://./blueprints/compliance.yaml"
    sponsor: "legal-officer@enterprise.internal"
    capabilities:
      allowed_tools: ["Mcp::Policy::verify_pii", "Mcp::Audit::log"]
      denied_tools: ["*::network_egress"]

ledger:
  storage_driver: "APPEND_ONLY_ROCKSDB"
  mount_path: "/var/lib/orgos/ledger.db"
  sync_mode: "FSYNC_PER_WRITE"
  immutable_retention_days: 365
```

### 5.3 生产级 Cordis 微内核执行挂钩规范（TypeScript）
```typescript
import { Context, Service } from 'cordis';

export interface PreExecuteToolPayload {
  toolName: string;
  parameters: Record<string, unknown>;
  actionFingerprint: string;
  lac: {
    agentId: string;
    lineagePath: string[];
    token: string;
  };
}

export class OrgOSGovernanceKernel extends Service {
  constructor(ctx: Context) {
    super(ctx, 'orgos_governance', true);

    // 1. 注册核心动作边界硬拦截挂钩 (tools/pre-execute)
    ctx.waterfall('tools/pre-execute', async (payload: PreExecuteToolPayload) => {
      // (a) 物理验证血统凭证与递归租户配额
      const lineageOk = await ctx.lineageLedger.verifyAndDebit(
        payload.lac,
        payload.toolName,
        payload.parameters
      );
      if (!lineageOk) {
        return { 
          kind: 'reject', 
          reason: 'LINEAGE_BUDGET_EXHAUSTED: Upstream ancestor quota breached.' 
        };
      }

      // (b) 触发 L4 跨部门 Veto Gate 极速检测
      const vetoStatus = await ctx.councilBus.evaluateVetoGate(
        payload.toolName,
        payload.parameters
      );
      if (vetoStatus.vetoed) {
        return { 
          kind: 'reject', 
          reason: `L4_COUNCIL_VETO: Intercepted by ${vetoStatus.vetoRole}. Invariant: ${vetoStatus.invariant}` 
        };
      }

      return { kind: 'allow' };
    });
  }
}
```

---

## 结论与行动建议（Actionable Next Steps）

1. **立即闭合动作层物理拦截**：在 `src/plugin/index.ts` 中注册 `tools/pre-execute` 瀑布流，使策略执行点下沉至实际工具调用发生的前一纳秒；
2. **升级追加账本，封死 Session 逃逸**：废除基于易失内存的 `tokenBudgetLimit`，重构为基于血统路径（`LineagePath`）的持久化追加账本，实行多层租户级联扣减；
3. **推行声明式清单与代码强制对齐**：以 `orgos.yaml` 为单一权威事实源，构建静态校验 CI 流程，杜绝清单与运行时常量脱节；
4. **规范 L3 审阅为三态阻断状态机**：弃用开放式文本争鸣，强制要求审阅意见转化为带客观事实证据的 `BlockerItem`，以三态收敛模型彻底保障 Agent 系统的确定性交付。

---
*报告归档路径：`research/docs/FRONTIER_MULTIAGENT_GOVERNANCE_REPORT.md`*  
*代码基线分支：`feat/spec-002-moats`*
