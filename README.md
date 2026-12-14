# 灯火归营 · Swipe Camp

**[直接试玩 · Play now](https://yvain57-afk.github.io/swipe-camp/)**　·　[离线版 · Download HTML](https://github.com/yvain57-afk/swipe-camp/releases/download/v1.0.0/Swipe-Camp.html)

一条夜路，三次机会，45 秒。你能带几盏灯回营？

<img src="preview.png" width="280" alt="A traveler collecting glowing lanterns by moonlight" />

Play above or open **index.html** locally. Use left/right arrow keys or drag to collect lanterns and avoid rocks for 45 seconds. Press Escape to pause. No server, account, assets or dependencies required.

双击 **index.html**，点击「出发」。三次碰石就会结束，攒六盏灯可护身六秒，护身期间灯笼得分翻倍，继续提灯可以续时。离开窗口会暂停。

## 两个可以单独研究的设计

- 手指突然反向时，dragTarget 从角色所在位置重新计算目标，立即取消尚未走完的路程。试着快速左右换向。
- earnMomentum 把蓄力、连击和护身倒计时分开。示例只使用提灯事件；独立测试还覆盖连击超时。护身时再捡一盏灯延长 0.75 秒，剩余时间不超过 8 秒。

## Source

The steering and charge rules in core.js are adapted from 一将成军. scene.js contains the new drawing and input code. The sample omits the original campaign, art, audio, brand assets and platform integration. To make a gentler route, edit the lane sequence and spacing in advance(). Keep at least one passable lane.

Run `node --test tests/*.js` with Node 22. Tests include a simulated full route at 30 and 60 updates per second. Report browser, input method and time remaining when a problem occurred.



## Privacy · 隐私

Only the best score is kept locally when browser storage is available. If blocked, the game still works. No tracking scripts or account required. The online version is hosted on GitHub Pages.

游戏仅在浏览器本地保存最高分，不上传分数。浏览器不允许保存时仍可游玩。下载单页后可以断网运行。点开场右上角的按钮切换语言。

## License

[MIT](LICENSE) · AprilCat Labs. This license covers the sample in this repository. The original game's assets, story, music and branding are outside the sample.
