import { describe, expect, it } from 'vitest'
import { isIOSDeviceInfo } from './device'

describe('isIOSDeviceInfo', () => {
  it('iPhone / iPad UA 识别为 iOS', () => {
    expect(
      isIOSDeviceInfo(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1',
        'iPhone',
        5,
      ),
    ).toBe(true)
    expect(
      isIOSDeviceInfo(
        'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Safari/604.1',
        'iPad',
        5,
      ),
    ).toBe(true)
  })

  it('iPadOS 桌面 UA 靠 MacIntel + 多点触控识别', () => {
    expect(
      isIOSDeviceInfo(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15',
        'MacIntel',
        5,
      ),
    ).toBe(true)
  })

  it('真 Mac / 安卓 / 车机不误判', () => {
    expect(
      isIOSDeviceInfo(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15',
        'MacIntel',
        0,
      ),
    ).toBe(false)
    expect(
      isIOSDeviceInfo(
        'Mozilla/5.0 (Linux; Android 14; 2211133C) AppleWebKit/537.36 Chrome/130.0 Mobile Safari/537.36',
        'Linux armv8l',
        5,
      ),
    ).toBe(false)
    expect(
      isIOSDeviceInfo(
        'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/148.0.0.0 Safari/537.36',
        'Linux x86_64',
        10,
      ),
    ).toBe(false)
  })
})
