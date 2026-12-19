import { X } from 'lucide-react'
import { useEffect } from 'react'

interface ShortcutsModalProps {
  open: boolean
  onClose: () => void
}

const SHORTCUT_GROUPS = [
  {
    title: '客观题与简答刷题',
    rows: [
      { keys: ['↑', '↓'], alt: ['W', 'S'], desc: '客观题上下移动选项焦点' },
      { keys: ['1', '4'], alt: ['A', 'D'], desc: '直选对应选项（判断 1=对 / 2=错；大题展开后 1=掌握 / 2=未答全）' },
      { keys: ['Enter'], desc: '客观题提交 / 大题展开答案 / 已判题切下一题' },
      { keys: ['Space'], desc: '单选/判断确认 / 多选勾选 / 大题展开答案' },
      { keys: ['←', '→'], alt: ['H', 'L'], desc: '上一题 / 下一题' },
      { keys: ['U'], alt: ['0'], desc: '客观题标记“不知道”直接看解析' },
      { keys: ['E'], desc: '展开 / 折叠答案解析' },
      { keys: ['F'], desc: '收藏 / 取消收藏当前题' },
      { keys: ['N'], desc: '展开并聚焦单题笔记输入框' },
      { keys: ['M'], desc: '移出 / 放回错题本' },
      { keys: ['G'], desc: '打开 / 关闭答题卡面板' },
    ],
  },
  {
    title: '名词解释 / 控制台 / 检索',
    rows: [
      { keys: ['Space'], alt: ['Enter'], desc: '名词解释卡片翻面展开 / 收起释义' },
      { keys: ['←', '→'], desc: '名词解释切换上一条 / 下一条' },
      { keys: ['K'], desc: '名词解释标记 / 取消“已熟悉”（不判对错）' },
      { keys: ['↑', '↓'], desc: '控制台选模块列表移动焦点' },
      { keys: ['/'], desc: '检索页或名词解释列表聚焦搜索框' },
      { keys: ['?'], desc: '打开 / 关闭快捷键说明' },
      { keys: ['Esc'], desc: '退出输入框焦点或关闭浮层' },
    ],
  },
]

export function ShortcutsModal({ open, onClose }: ShortcutsModalProps) {
  useEffect(() => {
    if (!open) {
      return
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) {
    return null
  }

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        aria-labelledby="shortcuts-modal-title"
        aria-modal="true"
        className="modal-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
      >
        <div className="modal-header">
          <div>
            <h2 id="shortcuts-modal-title">键盘快捷键</h2>
            <p className="modal-subtitle">输入框聚焦时自动暂停全局快捷键，按 Esc 返回键盘导航。</p>
          </div>
          <button aria-label="关闭" className="icon-btn" onClick={onClose} type="button">
            <X size={16} />
          </button>
        </div>

        <div className="shortcuts-grid">
          {SHORTCUT_GROUPS.map((group) => (
            <section className="shortcuts-section" key={group.title}>
              <h3>{group.title}</h3>
              <ul className="shortcuts-list">
                {group.rows.map((row) => (
                  <li className="shortcut-row" key={row.desc}>
                    <span className="shortcut-desc">{row.desc}</span>
                    <span className="shortcut-keys">
                      {row.keys.map((k) => (
                        <kbd key={k}>{k}</kbd>
                      ))}
                      {row.alt ? (
                        <>
                          <span className="shortcut-sep">/</span>
                          {row.alt.map((k) => (
                            <kbd key={k}>{k}</kbd>
                          ))}
                        </>
                      ) : null}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
