import { BookOpen, ExternalLink, Github, Info, Layers, ShieldCheck } from 'lucide-react'
import { useQuiz } from '../context/QuizContext'

const STUDY_NOTES_REFS = [
  {
    title: '【考研经验帖】从专业倒数到跨考上岸（附 727 细胞生物学幕布笔记及名词解释）',
    author: 'dudududu',
    note: '参考其整理的 727 细胞生物学幕布笔记及名词解释（vol.2）进行考点核对与采分点补全。',
    url: 'https://www.cc98.org/topic/5850633',
  },
  {
    title: '23 生科院遗传学上岸经验（727 细胞生物学与 830 生物化学备考分享）',
    author: '大麦Barley',
    note: '727 细胞生物学备考脉络与真题规律参考。',
    url: 'https://www.cc98.org/topic/5569927',
  },
  {
    title: '《细胞生物学》考研脉络大纲（2018 浙大 727 重点整理）',
    author: '鲍志炜',
    note: '基于《细胞生物学》第四版整理的章节脉络与 727 重点大纲。',
    url: 'https://www.cc98.org/topic/5067022',
  },
]

const PAST_EXAM_REFS = [
  { term: '2025-2026 秋冬', author: '小山野原葵等', url: 'https://www.cc98.org/topic/6404993' },
  { term: '2024-2025 秋冬', author: 'Exon', url: 'https://www.cc98.org/topic/6083503' },
  { term: '2024-2025 秋冬', author: '西瓜番茄熊', url: 'https://www.cc98.org/topic/6083572' },
  { term: '2023-2024 秋冬', author: '＿错误', url: 'https://www.cc98.org/topic/5800956' },
  { term: '2023-2024 秋冬', author: 'Qimuzzz', url: 'https://www.cc98.org/topic/5801212' },
  { term: '2022-2023 秋冬', author: 'n_account', url: 'https://www.cc98.org/topic/5533565' },
  { term: '2022-2023 秋冬', author: '弹簧振子', url: 'https://www.cc98.org/topic/5533627' },
  { term: '2021-2022 秋冬', author: 'HansWang', url: 'https://www.cc98.org/topic/5233750' },
  { term: '2020-2021 秋冬', author: '分子伴娘', url: 'https://www.cc98.org/topic/5027937' },
  { term: '2020-2021 秋冬', author: 'fx0304', url: 'https://www.cc98.org/topic/5027920' },
  { term: '2019-2020 秋冬', author: 'botu', url: 'https://www.cc98.org/topic/4900154' },
  { term: '2018-2019 秋冬', author: 'nanvir', url: 'https://www.cc98.org/topic/4819890' },
  { term: '2018 夏', author: '二源', url: 'https://www.cc98.org/topic/4778983' },
  { term: '2018 夏', author: 'Enjay', url: 'https://www.cc98.org/topic/4778979' },
  { term: '2017-2018 秋冬', author: '陶唐', url: 'https://www.cc98.org/topic/4749367' },
]

export function AboutPage() {
  const { questionBank, termsBank } = useQuiz()
  const adaptedCount = questionBank.questions.filter((q) => q.isAdapted).length

  return (
    <div className="stack-lg">
      <section className="dashboard-header">
        <div className="dashboard-title">
          <h1>关于 ZJU 细胞生物学题库</h1>
          <p>
            面向浙江大学《细胞生物学及实验（甲）》期末复习的开源刷题与背诵工具，汇总 2017–2026 历年回忆卷考点。
          </p>
        </div>

        <div className="quick-actions">
          <a
            className="btn btn-secondary"
            href="https://github.com/DeeJ6126/ZJU_Cellular_Tests"
            rel="noreferrer"
            target="_blank"
          >
            <Github size={14} />
            <span>查看源码仓库</span>
          </a>
        </div>
      </section>

      <section className="surface about-section">
        <div className="about-section-head">
          <Layers size={15} />
          <h2>题库结构与使用说明</h2>
        </div>

        <div className="about-grid">
          <div className="about-item">
            <strong>客观题（{questionBank.objectiveCount} 题）</strong>
            <p>
              含 {questionBank.singleCount} 道单选、{questionBank.multipleCount} 道多选与{' '}
              {questionBank.trueFalseCount} 道判断，支持自动判分、逐项解析、键盘直选与限时模拟考。其中{' '}
              {adaptedCount} 道由原回忆填空或简略考点补全完整题干与干扰项，题面均显式标注「联想题目」。
            </p>
          </div>
          <div className="about-item">
            <strong>简答大题（{questionBank.essayCount} 题）</strong>
            <p>
              参考分子生物学刷题台交互，支持先在草稿框默写要点，再展开凝练版采分点参考答案进行对照自评；选择「没答全」将自动收入错题本，便于考前定向重练。
            </p>
          </div>
          <div className="about-item">
            <strong>名词解释（{termsBank.totalTerms} 条）</strong>
            <p>
              采用纯闪卡翻转与全表速览模式，不判对错、不计入错题本与正确率，可通过「已熟悉」勾选与星标收藏追踪背诵进度。
            </p>
          </div>
          <div className="about-item">
            <strong>本地存储与隐私</strong>
            <p>
              全部刷题记录、错题本、收藏、单题笔记均仅保存在本地浏览器 localStorage 中，不上传任何服务器，可通过顶栏备份按钮导入导出 JSON。
            </p>
          </div>
        </div>
      </section>

      <section className="surface about-section">
        <div className="about-section-head">
          <BookOpen size={15} />
          <h2>参考答案与笔记资料来源（CC98）</h2>
        </div>

        <p className="about-lead">
          本项目所有参考答案与解析主要依据下列 CC98 论坛热心学长学姐公开分享的细胞生物学笔记与考研资料整理，并结合《细胞生物学》（丁明孝第五版 / 翟中和第四版）核校。感谢各位原作者的无私分享（仅供学习交流，严禁商用）：
        </p>

        <div className="ref-list">
          {STUDY_NOTES_REFS.map((ref) => (
            <a
              className="ref-card"
              href={ref.url}
              key={ref.url}
              rel="noreferrer"
              target="_blank"
            >
              <div className="ref-card-main">
                <div className="ref-card-title">
                  <strong>{ref.title}</strong>
                  <span className="tag">作者：{ref.author}</span>
                </div>
                <p>{ref.note}</p>
              </div>
              <span className="ref-card-link mono">
                <span>CC98</span>
                <ExternalLink size={12} />
              </span>
            </a>
          ))}
        </div>
      </section>

      <section className="surface about-section">
        <div className="about-section-head">
          <Info size={15} />
          <h2>历年期末回忆卷原帖索引（共 {PAST_EXAM_REFS.length} 贴）</h2>
        </div>

        <p className="about-lead">
          以下为题目考频与历年真题年份标签所依据的 CC98 原帖链接（校内网或 WebVPN 访问）：
        </p>

        <div className="exam-ref-grid">
          {PAST_EXAM_REFS.map((item) => (
            <a
              className="exam-ref-chip"
              href={item.url}
              key={item.url}
              rel="noreferrer"
              target="_blank"
            >
              <span className="mono" style={{ fontWeight: 500, color: 'var(--ink)' }}>
                {item.term}
              </span>
              <span style={{ color: 'var(--ink-muted)' }}>{item.author}</span>
              <ExternalLink size={11} style={{ color: 'var(--accent)', marginLeft: 'auto' }} />
            </a>
          ))}
        </div>
      </section>

      <section className="surface about-section">
        <div className="about-section-head">
          <ShieldCheck size={15} />
          <h2>免责与纠错说明</h2>
        </div>
        <p className="about-lead" style={{ marginBottom: 0 }}>
          题库内容基于历年学生回忆帖与公开笔记凝练整理，参考答案仅供复习自测，具体口径请以任课教师当学期要求及标准教材为准。如发现错别字、答案偏差或补充新卷，欢迎在 GitHub 仓库提交 Issue 或 PR。
        </p>
      </section>
    </div>
  )
}
