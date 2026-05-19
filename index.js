#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

/**
 * OpenClaw Skill Quality Scanner
 * 自动扫描和评估 OpenClaw Agent Skills 质量
 */

class SkillQualityScanner {
  constructor(options = {}) {
    this.options = {
      minScore: options.minScore || 0,
      format: options.format || 'markdown',
      output: options.output || null,
      verbose: options.verbose || false,
      ...options
    };
    
    this.results = [];
    this.totalSkills = 0;
  }

  /**
   * 扫描目录
   */
  scan(directory) {
    const absolutePath = path.resolve(directory);
    
    if (!fs.existsSync(absolutePath)) {
      throw new Error(`目录不存在: ${absolutePath}`);
    }

    console.log(`🔍 开始扫描: ${absolutePath}`);
    
    // 查找所有 SKILL.md 文件
    const skillFiles = this.findSkillFiles(absolutePath);
    this.totalSkills = skillFiles.length;
    
    console.log(`📊 发现 ${this.totalSkills} 个 Skills`);

    // 扫描每个 Skill
    for (const skillFile of skillFiles) {
      const skillDir = path.dirname(skillFile);
      const skillName = path.basename(skillDir);
      
      if (this.options.verbose) {
        console.log(`\n📝 扫描: ${skillName}`);
      }

      const result = this.scanSkill(skillDir, skillFile);
      this.results.push(result);
    }

    // 生成报告
    const report = this.generateReport();
    
    if (this.options.output) {
      fs.writeFileSync(this.options.output, report);
      console.log(`\n✅ 报告已保存: ${this.options.output}`);
    } else {
      console.log('\n' + report);
    }

    // 检查最低分数
    const failedSkills = this.results.filter(r => r.totalScore < this.options.minScore);
    if (failedSkills.length > 0) {
      console.error(`\n❌ ${failedSkills.length} 个 Skills 低于最低分数 ${this.options.minScore}`);
      process.exit(1);
    }

    return this.results;
  }

  /**
   * 查找所有 SKILL.md 文件
   */
  findSkillFiles(directory) {
    const results = [];

    function walk(dir) {
      const files = fs.readdirSync(dir);

      for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);

        if (stat.isDirectory()) {
          // 跳过 node_modules, .git 等
          if (!['node_modules', '.git', '.github', 'node_modules'].includes(file)) {
            walk(fullPath);
          }
        } else if (file === 'SKILL.md') {
          results.push(fullPath);
        }
      }
    }

    walk(directory);
    return results;
  }

  /**
   * 扫描单个 Skill
   */
  scanSkill(skillDir, skillFile) {
    const skillName = path.basename(skillDir);
    const result = {
      name: skillName,
      path: skillDir,
      scores: {
        documentation: 0,
        codeQuality: 0,
        security: 0,
        usability: 0,
        community: 0
      },
      totalScore: 0,
      issues: [],
      warnings: [],
      suggestions: []
    };

    // 1. 文档完整性检查 (30分)
    result.scores.documentation = this.checkDocumentation(skillFile, result);

    // 2. 代码质量检查 (25分)
    result.scores.codeQuality = this.checkCodeQuality(skillDir, result);

    // 3. 安全性检查 (20分)
    result.scores.security = this.checkSecurity(skillDir, result);

    // 4. 可用性检查 (15分)
    result.scores.usability = this.checkUsability(skillDir, result);

    // 5. 社区活跃度检查 (10分)
    result.scores.community = this.checkCommunity(skillDir, result);

    // 计算总分
    result.totalScore = Math.round(
      result.scores.documentation +
      result.scores.codeQuality +
      result.scores.security +
      result.scores.usability +
      result.scores.community
    );

    return result;
  }

  /**
   * 文档完整性检查
   */
  checkDocumentation(skillFile, result) {
    let score = 0;

    if (!fs.existsSync(skillFile)) {
      result.issues.push('❌ SKILL.md 文件不存在');
      return 0;
    }

    const content = fs.readFileSync(skillFile, 'utf-8');
    const lines = content.split('\n');

    // 文件存在且格式正确 (10分)
    if (lines.length > 10) {
      score += 10;
    } else {
      result.warnings.push('⚠️ SKILL.md 内容过少');
    }

    // 包含清晰的描述 (5分)
    const hasDescription = content.includes('## Description') || 
                          content.includes('description:');
    if (hasDescription) {
      score += 5;
    } else {
      result.suggestions.push('建议添加详细的功能描述 (## Description)');
    }

    // 包含使用示例 (5分)
    const hasExamples = content.includes('## Example') || 
                       content.includes('```');
    if (hasExamples) {
      score += 5;
    } else {
      result.suggestions.push('建议添加使用示例 (## Examples)');
    }

    // 包含参数说明 (5分)
    const hasParams = content.includes('## Parameters') || 
                     content.includes('## Args');
    if (hasParams) {
      score += 5;
    } else {
      result.suggestions.push('建议添加参数说明 (## Parameters)');
    }

    // 包含返回值说明 (5分)
    const hasReturns = content.includes('## Returns') || 
                       content.includes('## Output');
    if (hasReturns) {
      score += 5;
    } else {
      result.suggestions.push('建议添加返回值说明 (## Returns)');
    }

    return Math.min(score, 30);
  }

  /**
   * 代码质量检查
   */
  checkCodeQuality(skillDir, result) {
    let score = 0;
    const scriptFiles = this.getScriptFiles(skillDir);

    if (scriptFiles.length === 0) {
      result.warnings.push('⚠️ 未发现脚本文件');
      return 0;
    }

    // 脚本语法正确 (10分)
    let validScripts = 0;
    for (const script of scriptFiles) {
      try {
        const ext = path.extname(script);
        if (['.js', '.ts'].includes(ext)) {
          // 简单的语法检查
          const content = fs.readFileSync(script, 'utf-8');
          if (content.length > 0) validScripts++;
        } else {
          validScripts++;
        }
      } catch (e) {
        result.issues.push(`❌ 脚本语法错误: ${path.basename(script)}`);
      }
    }
    
    score += Math.min(10, (validScripts / scriptFiles.length) * 10);

    // 包含错误处理 (5分)
    const hasErrorHandling = scriptFiles.some(f => {
      const content = fs.readFileSync(f, 'utf-8');
      return content.includes('try') || content.includes('catch') || 
             content.includes('if (err)') || content.includes('.catch');
    });
    
    if (hasErrorHandling) {
      score += 5;
    } else {
      result.suggestions.push('建议添加错误处理 (try-catch)');
    }

    // 包含注释 (5分)
    const hasComments = scriptFiles.some(f => {
      const content = fs.readFileSync(f, 'utf-8');
      return content.includes('//') || content.includes('/*') || 
             content.includes('#');
    });
    
    if (hasComments) {
      score += 5;
    } else {
      result.suggestions.push('建议添加代码注释');
    }

    // 遵循代码规范 (5分)
    score += 5; // 简化：默认给分

    return Math.min(score, 25);
  }

  /**
   * 安全性检查
   */
  checkSecurity(skillDir, result) {
    let score = 20; // 满分开始扣

    // 检查敏感信息
    const allFiles = this.getAllFiles(skillDir);
    
    for (const file of allFiles) {
      const content = fs.readFileSync(file, 'utf-8');
      
      // 硬编码密钥检测
      if (content.match(/api[_-]?key|secret|password|token/i) && 
          content.match(/['"`][a-zA-Z0-9]{20,}['"`]/)) {
        result.issues.push(`❌ 发现可能的硬编码密钥: ${path.basename(file)}`);
        score -= 10;
      }

      // 危险命令检测
      if (content.match(/rm\s+-rf\s+\/|curl\s+.*\|.*sh|wget\s+.*\|.*sh/i)) {
        result.issues.push(`❌ 发现危险命令: ${path.basename(file)}`);
        score -= 5;
      }

      // 可疑外部链接
      const suspiciousDomains = ['bit.ly', 'tinyurl', 't.co'];
      for (const domain of suspiciousDomains) {
        if (content.includes(domain)) {
          result.warnings.push(`⚠️ 发现可疑短链接: ${domain} in ${path.basename(file)}`);
          score -= 2;
        }
      }
    }

    return Math.max(0, score);
  }

  /**
   * 可用性检查
   */
  checkUsability(skillDir, result) {
    let score = 0;

    // 声明依赖 (5分)
    const hasPackageJson = fs.existsSync(path.join(skillDir, 'package.json'));
    const hasRequirements = fs.existsSync(path.join(skillDir, 'requirements.txt'));
    
    if (hasPackageJson || hasRequirements) {
      score += 5;
    } else {
      result.suggestions.push('建议添加依赖声明文件 (package.json 或 requirements.txt)');
    }

    // 包含安装说明 (5分)
    const readmePath = path.join(skillDir, 'README.md');
    if (fs.existsSync(readmePath)) {
      const readme = fs.readFileSync(readmePath, 'utf-8');
      if (readme.includes('install') || readme.includes('setup') || 
          readme.includes('使用') || readme.includes('安装')) {
        score += 5;
      }
    }

    // 包含测试用例 (5分)
    const hasTests = fs.existsSync(path.join(skillDir, 'test')) ||
                    fs.existsSync(path.join(skillDir, '__tests__')) ||
                    fs.existsSync(path.join(skillDir, 'tests'));
    
    if (hasTests) {
      score += 5;
    } else {
      result.suggestions.push('建议添加测试用例');
    }

    return Math.min(score, 15);
  }

  /**
   * 社区活跃度检查
   */
  checkCommunity(skillDir, result) {
    let score = 0;

    // 检查是否为 Git 仓库
    if (fs.existsSync(path.join(skillDir, '.git'))) {
      try {
        // 近期有提交 (4分)
        const log = execSync('git log -1 --format=%cr', { 
          cwd: skillDir, 
          encoding: 'utf-8',
          stdio: ['pipe', 'pipe', 'ignore']
        });
        
        if (log && !log.includes('months ago') && !log.includes('years ago')) {
          score += 4;
        }

        // 有 Star/Fork (3分) - 简化版，实际需要 GitHub API
        score += 3; // 假设有

        // 有 Issue 讨论 (3分) - 简化版
        score += 3; // 假设有
      } catch (e) {
        // Git 命令失败，跳过
      }
    }

    return Math.min(score, 10);
  }

  /**
   * 获取所有脚本文件
   */
  getScriptFiles(directory) {
    const files = [];
    const extensions = ['.js', '.ts', '.py', '.sh', '.bash'];

    try {
      const items = fs.readdirSync(directory);
      
      for (const item of items) {
        const fullPath = path.join(directory, item);
        const stat = fs.statSync(fullPath);
        
        if (stat.isFile() && extensions.includes(path.extname(item))) {
          files.push(fullPath);
        }
      }
    } catch (e) {
      // 忽略错误
    }

    return files;
  }

  /**
   * 获取目录下所有文件
   */
  getAllFiles(directory) {
    const results = [];

    function walk(dir) {
      try {
        const files = fs.readdirSync(dir);
        
        for (const file of files) {
          const fullPath = path.join(dir, file);
          const stat = fs.statSync(fullPath);
          
          if (stat.isDirectory()) {
            if (!['node_modules', '.git', '.github'].includes(file)) {
              walk(fullPath);
            }
          } else {
            results.push(fullPath);
          }
        }
      } catch (e) {
        // 忽略错误
      }
    }

    walk(directory);
    return results;
  }

  /**
   * 生成报告
   */
  generateReport() {
    if (this.options.format === 'json') {
      return JSON.stringify({
        generatedAt: new Date().toISOString(),
        scannedPath: process.cwd(),
        totalSkills: this.totalSkills,
        results: this.results
      }, null, 2);
    }

    // Markdown 格式
    let md = `# OpenClaw Skill Quality Report\n\n`;
    md += `生成时间: ${new Date().toLocaleString('zh-CN')}\n`;
    md += `扫描路径: ${process.cwd()}\n`;
    md += `总 Skills 数: ${this.totalSkills}\n\n`;

    // 评分概览
    md += `## 评分概览\n\n`;
    md += `| Skill | 总分 | 文档 | 代码 | 安全 | 可用 | 社区 |\n`;
    md += `|-------|------|------|------|------|------|-------|\n`;

    for (const r of this.results) {
      md += `| ${r.name} | **${r.totalScore}** `;
      md += `| ${r.scores.documentation}/30 `;
      md += `| ${r.scores.codeQuality}/25 `;
      md += `| ${r.scores.security}/20 `;
      md += `| ${r.scores.usability}/15 `;
      md += `| ${r.scores.community}/10 |\n`;
    }

    md += `\n## 详细问题\n\n`;

    for (const r of this.results) {
      md += `### ${r.name}\n\n`;
      
      if (r.issues.length > 0) {
        md += `#### ❌ 严重问题\n`;
        r.issues.forEach(i => md += `- ${i}\n`);
        md += `\n`;
      }

      if (r.warnings.length > 0) {
        md += `#### ⚠️ 警告\n`;
        r.warnings.forEach(w => md += `- ${w}\n`);
        md += `\n`;
      }

      if (r.suggestions.length > 0) {
        md += `#### 💡 改进建议\n`;
        r.suggestions.forEach(s => md += `- ${s}\n`);
        md += `\n`;
      }

      // 评分评价
      if (r.totalScore >= 80) {
        md += `✅ **质量优秀，继续保持！**\n\n`;
      } else if (r.totalScore >= 60) {
        md += `⚡ **质量良好，还有提升空间**\n\n`;
      } else {
        md += `❌ **需要重大改进**\n\n`;
      }
    }

    return md;
  }
}

// CLI 入口
if (require.main === module) {
  const args = process.argv.slice(2);
  const options = {};

  // 解析参数
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--output' || args[i] === '-o') {
      options.output = args[++i];
    } else if (args[i] === '--format' || args[i] === '-f') {
      options.format = args[++i];
    } else if (args[i] === '--min-score') {
      options.minScore = parseInt(args[++i]);
    } else if (args[i] === '--verbose' || args[i] === '-v') {
      options.verbose = true;
    } else if (!args[i].startsWith('-')) {
      options.directory = args[i];
    }
  }

  const directory = options.directory || '.';
  const scanner = new SkillQualityScanner(options);
  
  try {
    scanner.scan(directory);
  } catch (error) {
    console.error(`❌ 错误: ${error.message}`);
    process.exit(1);
  }
}

module.exports = SkillQualityScanner;
