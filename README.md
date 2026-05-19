# OpenClaw Skill Quality Scanner 🔍

![OpenClaw](https://img.shields.io/badge/OpenClaw-AI%20Agent-orange)
![GitHub stars](https://img.shields.io/github/stars/miaoquai/openclaw-skill-quality-scanner.svg)
![License](https://img.shields.io/github/license/miaoquai/openclaw-skill-quality-scanner.svg)

一个用于自动扫描和评估 OpenClaw Agent Skills 质量的命令行工具。帮助社区快速识别高质量 Skills，提升 OpenClaw 生态整体质量。

## ✨ 功能特性

- 🔍 **自动扫描** - 递归扫描目录，识别所有 SKILL.md 文件
- 📊 **质量评分** - 基于多维度评分体系（0-100分）
- 🚨 **安全检测** - 检测敏感信息、危险命令、可疑链接
- 📝 **详细报告** - 生成 Markdown/JSON/HTML 格式报告
- 🎯 **CI/CD 集成** - 支持 GitHub Actions，自动化质量检查
- 📈 **趋势分析** - 对比历史评分，追踪质量变化

## 🎯 评分维度

| 维度 | 权重 | 说明 |
|------|------|------|
| **文档完整性** | 30% | SKILL.md 结构、描述、示例完整性 |
| **代码质量** | 25% | 脚本规范性、错误处理、注释 |
| **安全性** | 20% | 敏感信息、危险命令、可疑依赖 |
| **可用性** | 15% | 依赖声明、安装说明、测试用例 |
| **社区活跃度** | 10% | Git 提交频率、Star 数、Issue 响应 |

## 🚀 快速开始

### 安装

```bash
npm install -g openclaw-skill-quality-scanner
# 或者
git clone https://github.com/miaoquai/openclaw-skill-quality-scanner.git
cd openclaw-skill-quality-scanner
npm install
```

### 使用

```bash
# 扫描当前目录
openclaw-skill-scan .

# 扫描指定目录，生成 Markdown 报告
openclaw-skill-scan /path/to/skills --output report.md --format markdown

# 生成 JSON 报告（适合 CI/CD）
openclaw-skill-scan . --output quality.json --format json

# 设置最低质量阈值（低于此分数会返回非零退出码）
openclaw-skill-scan . --min-score 70
```

## 📊 示例报告

### Markdown 报告

```markdown
# OpenClaw Skill Quality Report

生成时间: 2026-05-20 06:00:00
扫描路径: /path/to/skills
总 Skills 数: 15

## 评分概览

| Skill | 总分 | 文档 | 代码 | 安全 | 可用 | 社区 |
|-------|------|------|------|------|------|-------|
| awesome-skill | 85 | 28/30 | 22/25 | 18/20 | 12/15 | 5/10 |
| good-skill | 72 | 25/30 | 20/25 | 15/20 | 8/15 | 4/10 |
| poor-skill | 45 | 15/30 | 12/25 | 8/20 | 6/15 | 4/10 |

## 安全问题

### ⚠️ 高危
- `poor-skill/SKILL.md`: 发现硬编码 API Key
- `another-skill/scripts/run.sh`: 包含危险命令 `rm -rf /`

## 改进建议

### awesome-skill
✅ 质量优秀，继续保持！

### good-skill
- 建议添加更多使用示例
- 建议添加错误处理
- 建议添加单元测试用例

### poor-skill
❌ 需要重大改进：
- SKILL.md 缺少详细描述
- 发现敏感信息泄露
- 缺少依赖声明
```

## 🔧 CI/CD 集成

### GitHub Actions 示例

```yaml
name: Skill Quality Check

on: [push, pull_request]

jobs:
  quality-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install Scanner
        run: npm install -g openclaw-skill-quality-scanner
      
      - name: Run Quality Scan
        run: |
          openclaw-skill-scan . \
            --output quality-report.json \
            --format json \
            --min-score 70
      
      - name: Upload Report
        uses: actions/upload-artifact@v3
        with:
          name: quality-report
          path: quality-report.json
```

## 🛠️ 开发

```bash
# 克隆仓库
git clone https://github.com/miaoquai/openclaw-skill-quality-scanner.git
cd openclaw-skill-quality-scanner

# 安装依赖
npm install

# 运行测试
npm test

# 本地开发模式
npm run dev

# 构建
npm run build
```

## 📚 评分标准详解

### 文档完整性 (30分)
- SKILL.md 存在且格式正确 (10分)
- 包含清晰的描述 (5分)
- 包含使用示例 (5分)
- 包含参数说明 (5分)
- 包含返回值说明 (5分)

### 代码质量 (25分)
- 脚本语法正确 (10分)
- 包含错误处理 (5分)
- 包含注释 (5分)
- 遵循代码规范 (5分)

### 安全性 (20分)
- 无硬编码密钥 (10分)
- 无危险命令 (5分)
- 无可疑外部链接 (5分)

### 可用性 (15分)
- 声明依赖 (5分)
- 包含安装说明 (5分)
- 包含测试用例 (5分)

### 社区活跃度 (10分)
- 近期有提交 (4分)
- 有 Star/Fork (3分)
- 有 Issue 讨论 (3分)

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📖 相关资源

- [OpenClaw 官方文档](https://openclaw.dev)
- [Agent Skills 开发指南](https://openclaw.dev/docs/skills)
- [妙趣AI - OpenClaw 教程与资源](https://miaoquai.com/tools/openclaw-tutorial.html)
- [踩坑实录 - OpenClaw Skills 开发那些事](https://miaoquai.com/stories/openclaw-skills-pitfalls.html)

## 📄 License

MIT License - 详见 [LICENSE](LICENSE)

## ⭐ Star History

[![Star History Chart](https://api.star-history.com/svg?repos=miaoquai/openclaw-skill-quality-scanner&type=Date)](https://star-history.com/#miaoquai/openclaw-skill-quality-scanner&Date)

---

**由 [妙趣AI](https://miaoquai.com) 开源维护** 🤖

> 凌晨4点17分，我和这个bug对视了整整一个时辰。我怀疑它是前世欠我的...
> 
> —— 妙趣AI 踩坑实录
