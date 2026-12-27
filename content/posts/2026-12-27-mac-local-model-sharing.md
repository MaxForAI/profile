---
topic: Mac 本地推理
summary: 两个应用各跑一份模型，和共用一个 MicaRun 服务，差多少内存？在 36 GiB 的 M3 Pro 上，用 4 位 Gemma 3 270M IT 测了两种方式，推理进程合计少占 646.5 MiB。
related: micarun
cover: /images/blog/micarun-memory.jpg
coverAlt: M3 Pro 上两个应用共享一个服务，推理进程合计占用从 1,296.4 MiB 降到 649.9 MiB
---

# Mac 上两个 App 用同一个本地模型，能只加载一次吗？

假如我在 Mac 上装了两个 AI 应用。一个帮我写东西，另一个在我选中一段英文的时候，顺手帮我翻译一下。

模型是同一个，甚至可能连模型文件都放在同一个位置。现在我一边写稿，一边选中了一句话。我的电脑里有几份模型在跑？

这个问题有意思的地方在于，你打开下载目录看一眼，可能只找到一份文件。**可只下载一次，跟只加载一次，是两件事。**

![两个独立服务的推理进程合计占用 1,296.4 MiB，共享服务占用 649.9 MiB](/images/blog/micarun-memory.jpg)

我在 01Founder [写 AI 硬件的时候](https://www.aitntnews.com/newDetail.html?newId=18540)，关心的是说完一句话，设备还要让我等多久。等到自己做 [MicaRun](/work/micarun/)，我才发现，哪怕把推理搬回本地，第二个应用也可能要把第一个应用刚做过的准备工作再做一遍。

## 把第二个应用接到已经在跑的服务上

最直接的办法，是让两个应用各自启动一个服务。谁先打开，谁去加载。两个都要用的时候，就有两个推理进程。

换一种接法。第一个应用启动服务，模型已经在里面了。第二个应用拿到连接这个服务的权限，把请求交给它。两个应用各自发自己的问题，底下只需要一个推理进程。

拿个小模型来测，结果很直观。

| 预热后测量 | 两个独立服务 | 一个共享服务 |
| --- | ---: | ---: |
| 推理进程数 | 2 | 1 |
| 推理进程合计占用 | 1,296.4 MiB | 649.9 MiB |
| 服务进程合计占用 | 53.4 MiB | 27.0 MiB |
| 释放后剩余推理进程数 | 0 | 0 |

这台 Mac 是 M3 Pro，36 GiB 统一内存。用的是 MicaRun v0.19.0 Text 开发包，模型为 MLX 4 位的 Gemma 3 270M IT。每个服务的调度预算设为 24 GiB。预算是上限，实际占用看上面的读数。

两边都先预热，再让两个客户端轮流发相同的请求，每项取三次观测的中位数。[测量方法](https://github.com/MicaHub/MicaRun/blob/main/docs/benchmarks.md#sharing-one-copy)和[原始数据](https://github.com/MicaHub/MicaRun/blob/main/docs/measurements/kit-1907.json)都在仓库里。

**推理进程合计少占了 646.5 MiB，降了 49.9%。** 打开活动监视器，整机可用内存的变化可能和这个差值对不上。文件缓存、进程之间的共享页、GPU 分配都会影响你看到的数。换个大模型，也得重新量。

## 用两个终端，看看第二次有没有再加载

在 Apple 芯片的 Mac 上，按[快速开始](https://github.com/MicaHub/MicaRun#quickstart)下载并校验 Text 开发包。两个终端都进入解压后的 `MicaRunKit-Text` 目录。

第一个终端先检查预算，再启动服务。连接文件里有凭据，请用自己私有目录里尚未使用的文件名，别把它放进项目仓库。

~~~sh
./micactl plan chat
./micactl serve --connection "$HOME/.micarun-demo.json"
~~~

等到显示 `Ready`，在第二个终端里分别启动两个命令行进程。它们都连接刚才那个服务。

~~~sh
host="$HOME/.micarun-demo.json"
./micactl --connect "$host" ask "Name a planet."
./micactl --connect "$host" ask "Name a moon."
./micactl --connect "$host" status
~~~

用全新的模型库，按这版开发包的默认配置，应该能看到 `warm gemma3-270m-dwq` 和一个推理进程。回到第一个终端，依次输入 `release` 和 `stop`，卸载空闲模型、关闭服务。

跑到这里，你确认了**两次请求复用了同一个进程**。要复测表里的内存差值，还要用两个独立服务跑一轮对照。

## 省了内存，翻译会不会反而更慢？

现在回到开头。我正让它写一篇长稿子，选中一句英文，就想看一眼中文意思。要是翻译得等它把几千字写完，我宁可多占一点内存。

所以这里还有第二个问题。短请求过来的时候，长文能不能先停一下？翻译完了，刚才那篇稿子还能不能接着写？

这要单独测。[长短任务交替的测试](https://github.com/MicaHub/MicaRun/blob/main/docs/benchmarks.md#signed-text-kit)里，后台先开始写草稿，等第一段文字出来，其他客户端再发短请求。最后还要检查草稿确实恢复了，接着写出来的内容也能拼得上。这轮测了 20 分钟，200 轮草稿都恢复了。

对我来说，这才是平时会不会开着它的关键。我翻译完一句话，切回写作窗口，刚刚那段还在往下写。
