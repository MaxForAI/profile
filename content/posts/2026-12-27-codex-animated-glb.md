---
topic: AI 编程
summary: Three.js 加载 GLB 后模型不动，或播错了动作？用 GLTFLoader 读取动画列表，按名称选片段，再用 AnimationMixer 播放。附一份可运行的 HTML，以及复制骨骼模型时要注意的细节。
subtitle: 按动作名选中动画片段，交给 AnimationMixer 播放，再逐帧更新。用一条小丑鱼，把加载、选动作和复制鱼群跑一遍。
updated: 2026-12-29
jump: section-2
related: open3dassets
cover: /images/blog/clownfish.png
coverAlt: 在 Three.js 中运行示例，三条小丑鱼共用同一个 GLB 模型
---

# Three.js 加载 GLB 模型后，怎么播放指定动画？

如果让 AI 帮你做个海底世界，你可能会说，先给我放几条会游泳的鱼。

结果有鱼了，也有动画。点开第一段，鱼开始攻击。换第二段，鱼死了。

这是我拿 [Open3DAssets](/work/open3dassets/) 找到的这条小丑鱼，文件里排在最前面的两个动作，还真就叫 `Attack` 和 `Death`。正常游泳排在第六个。

![在浏览器里播放的三条小丑鱼](/images/blog/clownfish.png)

*下面这个示例在 Chrome 里的运行画面。三条鱼只加载了一份模型。*

## 用 Codex 找一个带动画的 GLB 模型

我之前在 01Founder [写过 AI 3D 让人自己搭世界这件事](https://www.aitntnews.com/newDetail.html?newId=32162)。真动手的时候，我发现光是把一条鱼放进网页，就得回答几个很具体的问题。文件在哪儿？能不能动？用的是谁的模型？下次换个人接手，他怎么知道？

装好 [Open3DAssets 技能](https://github.com/MaxForAI/Open3DAssets#在-codex-中使用)以后，我会这样跟 Codex 说。

> 找一条卡通小丑鱼，要有正常游泳的动画，主许可选 CC0。只下载这一条，把作者、来源和许可记录一起放进项目。

如果想自己核对，用 Node.js 20.11 或更新版本，在 [Open3DAssets 仓库](https://github.com/MaxForAI/Open3DAssets#直接调用)根目录跑下面的命令。先看目录，再看这条鱼的动作列表。这两步可以离线完成。

~~~sh
cli=skills/open3dassets/scripts/cli.mjs
node "$cli" search "鱼" --animated --license cc0 --limit 3 --json
node "$cli" inspect quaternius/cutefish-clownfish --json
~~~

我选的是 `quaternius/cutefish-clownfish`。确认列表里有 `Swimming_Normal`，再在同一个终端下载。把动作名也交给工具，让它在取回来的文件里再核对一遍。

~~~sh
node "$cli" get quaternius/cutefish-clownfish \
  --clip Swimming_Normal --license cc0 \
  --out ./fish-demo/public/models --json
~~~

这次拿到的 GLB 有 **151,488 字节**。目录里的 `.asset.json` 记录了[原始模型](https://quaternius.com/packs/cutefish.html)、作者 Quaternius、做 GLB 转换的 CodePawl，以及许可 CC0-1.0。取件命令返回的 `clipIndex` 是 5，从 0 开始数，播放一轮约 2.29 秒。

## Three.js 播放 GLB 动画的完整示例

如果你已经有自己的模型，先把下面这几行放在 `GLTFLoader` 加载完成之后，看看文件里到底有什么动作。下面的整页示例用 `gltf` 这个变量名保存加载结果。

~~~js
console.table(gltf.animations.map((clip, index) => ({
  index,
  name: clip.name,
  seconds: clip.duration,
  tracks: clip.tracks.length
})))
~~~

在我的文件里，`animations[0]` 会让鱼开始攻击。换成 `find` 按名字找 `Swimming_Normal`，以后导出顺序变了也能找到它。如果你的列表是空的，先确认导出时带上了动画，或者动作是不是在另一个文件里。

在刚才的终端里切到示例目录，装一个固定版本的 Three.js。

~~~sh
cd fish-demo
npm init -y
npm install three@0.170.0
~~~

把下面的代码保存成这个目录里的 `index.html`。这里有两件事要分别做。模型自带的动画负责摆尾，鱼在水里怎么走，得由网页来算。只做前半段，它会留在原地奋力游泳。

~~~html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>一条小丑鱼</title>
<style>
  body { margin: 0; background: #07131e; }
  canvas { display: block; width: 100%; height: auto; }
</style>
<script type="importmap">
{
  "imports": {
    "three": "./node_modules/three/build/three.module.js",
    "three/addons/": "./node_modules/three/examples/jsm/"
  }
}
</script>
<body>
<script type="module">
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'

const count = 1
const scene = new T.Scene()
scene.background = new T.Color(0x09273b)
scene.add(new T.HemisphereLight(0xffffff, 0xbbeeff, 3))
const sun = new T.DirectionalLight(0xffffff, 3)
sun.position.set(4, 7, 5)
scene.add(sun)
const camera = new T.PerspectiveCamera(34, 16 / 9, 0.1, 60)
camera.position.z = 17
const renderer = new T.WebGLRenderer({ antialias: true })
renderer.setSize(1280, 720, false)
document.body.append(renderer.domElement)

const file = './public/models/quaternius--cutefish-clownfish.glb'
const gltf = await new GLTFLoader().loadAsync(file)
const clip = gltf.animations.find(a => a.name === 'Swimming_Normal')
if (!clip) throw new Error('缺少 Swimming_Normal 动作')

const school = Array.from({ length: count }, (_, i) => {
  const fish = clone(gltf.scene)
  fish.scale.setScalar(count === 1 ? 1.05 : 0.68)
  scene.add(fish)
  const mixer = new T.AnimationMixer(fish)
  mixer.clipAction(clip).play()
  mixer.setTime(clip.duration * i / count)
  return { fish, mixer }
})

const clock = new T.Clock()
let t = 0
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05)
  t += dt
  school.forEach(({ fish, mixer }, i) => {
    mixer.update(dt)
    const a = t * 0.5 + i * 2 * Math.PI / count
    const y = 2.3 * (i - (count - 1) / 2) + 0.3 * Math.sin(2 * a)
    fish.position.set(5 * Math.sin(a), y, 2 * Math.cos(a))
    fish.rotation.y = Math.atan2(5 * Math.cos(a), -2 * Math.sin(a))
  })
  renderer.render(scene, camera)
})
</script>
</body>
</html>
~~~

在 `fish-demo` 目录里启动本地服务器。电脑上有 Python 3 的话，一行就够了。

~~~sh
python3 -m http.server 8080 --bind 127.0.0.1
~~~

用支持 WebGL 2 的浏览器打开 `http://127.0.0.1:8080/`。先看尾巴有没有摆，再看鱼游到两端的时候，头会不会跟着转过去。

## 怎么复制带骨骼动画的模型，只加载一次 GLB？

把 `const count = 1` 改成 `const count = 3`，保存、刷新。打开浏览器的网络面板，筛选 `.glb`，这一页仍然只需要一个模型请求。

这条鱼有骨骼，所以我用了 Three.js 的 [SkeletonUtils.clone](https://threejs.org/docs/pages/module-SkeletonUtils.html) 来复制。每条鱼有自己的 [AnimationMixer](https://threejs.org/docs/pages/AnimationMixer.html)，播放起点也各错开一点。否则三条尾巴在同一瞬间往同一边甩，看着像在做广播体操。

## GLB 模型加载了，为什么动画不播放？

先分清是文件没加载、动作没播，还是模型在原地动。我通常按这个顺序查。

1. **页面是空的。** 先看浏览器控制台。确认用本地服务器打开了页面，`node_modules` 和 `public` 都跟 `index.html` 在同一层。
2. **只有水，没有鱼。** 看 [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html) 请求的地址。文件名里有两个连字符，路径写错时，下载回来的有可能是一页 HTML。
3. **鱼在往前走，尾巴没动。** 先核对动作名和大小写。确认 `mixer.clipAction(clip).play()` 执行过，并且每一帧都调用了 `mixer.update(dt)`。传进去的是秒，直接拿毫秒时间戳去更新，动作会快得看不清。
4. **一条能游，复制以后只有一条动。** 确认每个 `AnimationMixer` 绑定的是当前复制出来的那条鱼。更新时要遍历整个鱼群，把同一帧的 `dt` 分给每个控制器。

还有个简单的[验收办法](/blog/verify-ai-coding-devin/#section-2)。暂时注释掉给 `fish.position` 和 `fish.rotation.y` 赋值的两行，只看尾巴。如果尾巴还在摆，就知道骨骼动画在工作。把这两行加回去，再验收游动路线。

最后，别光把鱼拷走。把旁边那份 `.asset.json` 也带上。过几个月你再想给它找个同画风的伙伴，点开里面的 `source`，就能找到这一整套鱼。
