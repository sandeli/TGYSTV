/**
 * iOS / iPadOS 设备识别（供播放器全屏方式选择使用）。
 *
 * iOS/iPadOS Safari 的原生全屏只能全屏 <video> 元素本身，弹幕层和自定义
 * 控制栏（上一集/下一集等 DOM 覆盖层）进不去，全屏后弹幕消失。因此这些
 * 设备改走网页全屏（CSS 铺满视口），覆盖层保留。
 *
 * 识别：UA 含 iPhone/iPad/iPod；新款 iPadOS 的 Safari 默认桌面 UA
 * （Macintosh），靠 platform=MacIntel + 多点触控区分真 Mac。
 */
export function isIOSDeviceInfo(
  userAgent: string | null | undefined,
  platform: string | null | undefined,
  maxTouchPoints: number,
): boolean {
  const ua = userAgent ?? ''
  if (/iPhone|iPad|iPod/.test(ua)) return true
  return platform === 'MacIntel' && maxTouchPoints > 1
}

/** 读取当前浏览器信息判断是否为 iOS / iPadOS 设备 */
export function detectIOSDevice(): boolean {
  if (typeof navigator === 'undefined') return false
  return isIOSDeviceInfo(navigator.userAgent, navigator.platform, navigator.maxTouchPoints ?? 0)
}
