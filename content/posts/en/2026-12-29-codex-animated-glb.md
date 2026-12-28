---
topic: Three.js
summary: Load a GLB with GLTFLoader, list its clips and play an animation by name with AnimationMixer. Includes a complete HTML example and fixes for a model that won’t move.
subtitle: I needed a swimming fish. The first clip made it attack. The second made it die. Here’s how to select the right clip and animate three copies with one download.
jump: section-2
related: open3dassets
cover: /images/blog/clownfish.png
coverAlt: Three clownfish animated independently in a Three.js scene from one GLB file
---

# How to play a GLB animation by name in Three.js

Ask an AI to build an underwater scene and the first request sounds simple enough. Put a few swimming fish on the screen.

I got a fish. It had animations. When I tried the first one, it attacked. I tried the second one and it died.

In the clownfish I found with [Open3DAssets](/en/work/open3dassets/), the first clips really are called `Attack` and `Death`. Normal swimming is sixth.

![Three animated clownfish from one GLB in a browser](/images/blog/clownfish.png)

*The example running in Chrome with the count set to three.*

## Find an animated GLB with Codex

I’d [written for 01Founder about building 3D worlds with AI](https://www.aitntnews.com/newDetail.html?newId=32162). Getting just one fish onto a web page gave me a short shopping list. Where’s the file? Which animations does it contain? Who made it? How will the next person find the source?

After [installing the Open3DAssets skill](https://github.com/MaxForAI/Open3DAssets#在-codex-中使用), I’d ask Codex for this.

> Find a stylized clownfish with a normal swimming animation and a CC0 license. Download just that fish. Put the creator, source and license record beside it.

To follow along by hand, use Node.js 20.11 or later in the root of the [Open3DAssets repository](https://github.com/MaxForAI/Open3DAssets#直接调用). Both the search and the clip inspection work offline.

~~~sh
cli=skills/open3dassets/scripts/cli.mjs
node "$cli" search fish --animated --license cc0 --limit 3 --json
node "$cli" inspect quaternius/cutefish-clownfish --json
~~~

Look for `Swimming_Normal` in the result. Pass the name to the download command in the same terminal so the tool checks the actual file too.

~~~sh
node "$cli" get quaternius/cutefish-clownfish \
  --clip Swimming_Normal --license cc0 \
  --out ./fish-demo/public/models --json
~~~

The GLB I got was **151,488 bytes**. The accompanying `.asset.json` identifies [Quaternius as the original creator](https://quaternius.com/packs/cutefish.html), CodePawl as the converter and CC0-1.0 as the license. The clip index is 5, counting from zero. One cycle takes about 2.29 seconds.

## A complete Three.js GLB animation example

Already have a model? Run this just after `GLTFLoader` finishes. The full example below names the loaded object `gltf`.

~~~js
console.table(gltf.animations.map((clip, index) => ({
  index,
  name: clip.name,
  seconds: clip.duration,
  tracks: clip.tracks.length
})))
~~~

In this file, `animations[0]` starts an attack. Using `find` to look up `Swimming_Normal` keeps working if the export order changes. If the list is empty, check the export settings and whether the animations live in a separate file.

In the terminal from the previous step, enter the example directory and install the version used here.

~~~sh
cd fish-demo
npm init -y
npm install three@0.170.0
~~~

Save the following as `index.html` in that directory. The clip moves the tail. The scene code moves the fish through the water. If you do just the first part, it will swim very hard in one place.

~~~html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Animated clownfish</title>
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
if (!clip) throw new Error('Missing clip Swimming_Normal')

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

Start a local server from `fish-demo`. If you have Python 3, run this command.

~~~sh
python3 -m http.server 8080 --bind 127.0.0.1
~~~

Open `http://127.0.0.1:8080/` in a browser with WebGL 2 support. Watch the tail first. Then check whether the head turns as the fish reaches each end of its route.

## How to clone a skinned model and load the GLB only once

Change `const count = 1` to `const count = 3`. Save, reload and filter the browser’s Network panel by `.glb`. The page still makes one request for the model.

The fish is rigged, so I use [SkeletonUtils.clone](https://threejs.org/docs/pages/module-SkeletonUtils.html) to copy it. Each clone gets its own [AnimationMixer](https://threejs.org/docs/pages/AnimationMixer.html) and a slightly different starting time. Without the offset all three tails would swing in perfect unison.

## Why is my GLB model visible but the animation won’t play?

I check loading, clip playback and movement through the scene separately.

1. **The page is blank.** Check the console first. Serve the page over HTTP and keep `node_modules` and `public` beside `index.html`.
2. **I see water but no fish.** Check the URL requested by [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html). There are two hyphens in the model filename. A wrong path may return an HTML page.
3. **The fish moves but the tail is still.** Match the clip name exactly, including case. Check that `mixer.clipAction(clip).play()` ran and that the loop calls `mixer.update(dt)` every frame. Pass elapsed seconds. A millisecond timestamp makes the animation run far too fast.
4. **Only one clone animates.** Give each mixer its own cloned root and update every mixer with the same frame delta.

For a quick [acceptance check](/en/blog/verify-ai-coding-devin/#section-2), comment out the lines setting `fish.position` and `fish.rotation.y`. If the tail still swings, the skeletal animation is working. Put those lines back and check the route separately.

Keep the `.asset.json` next to the fish. When you want a companion in the same style months later, its `source` field leads back to the whole pack.
