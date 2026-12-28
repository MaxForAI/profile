---
topic: Local AI on Mac
summary: Two Mac apps can share one MLX model through a common inference host. Reproduce the memory check in two terminals and find out why a warm worker disappears.
subtitle: Sharing a host cut the memory used by inference workers by 49.9% in a warm test. When I tried the same setup under memory pressure, the worker vanished after the first reply.
jump: section-2
related: micarun
cover: /images/blog/micarun-memory-en.png
coverAlt: On an M3 Pro, two independent workers used 1,296.4 MiB combined and a shared worker used 649.9 MiB after warm-up
---

# How to share one local MLX model between two Mac apps

One app on my Mac helps me write. Another translates a sentence when I select it. Both use the same model. They might even point to the very same weights on disk.

If I highlight a sentence while the first app is drafting, how many copies of that model are running?

The Downloads folder only answers half the question. **Two apps can share a file and still start separate inference workers.**

![Worker memory for two independent hosts and one shared host on an M3 Pro Mac](/images/blog/micarun-memory-en.png)

When I [wrote about AI hardware for 01Founder](https://www.aitntnews.com/newDetail.html?newId=18540), I cared about the pause between asking a question and hearing a response. Building [MicaRun](/en/work/micarun/) made me look at another delay. The second app might be doing all the work the first one just finished.

## How much memory did sharing an MLX model save?

If each app starts its own host, the two hosts can each load a worker. To share one, keep the host alive and give the second client permission to connect. Both clients can then send requests to a single loaded model.

| After warm-up | Two hosts | Shared host |
| --- | ---: | ---: |
| Inference workers | 2 | 1 |
| Combined worker memory | 1,296.4 MiB | 649.9 MiB |
| Combined host memory | 53.4 MiB | 27.0 MiB |
| Workers after release | 0 | 0 |

The machine was an M3 Pro Mac with 36 GiB of unified memory. I used the MicaRun v0.19.0 Text kit and the 4-bit MLX build of Gemma 3 270M IT. Each host had a 24 GiB scheduling budget. That was a ceiling.

Both setups were warm before the clients took turns making identical requests. The figures are medians of three observations. See the [benchmark protocol](https://github.com/MicaHub/MicaRun/blob/main/docs/benchmarks.md#sharing-one-copy) and [raw measurements](https://github.com/MicaHub/MicaRun/blob/main/docs/measurements/kit-1907.json).

The workers used **646.5 MiB less memory, a 49.9% drop**. File caches, shared pages and GPU allocations also affect the free memory you see in Activity Monitor. I’d measure again before applying that percentage to a larger model.

## Check the shared model in two terminals

On an Apple silicon Mac, [download and verify the Text kit](https://github.com/MicaHub/MicaRun#quickstart). Open the unpacked `MicaRunKit-Text` directory in both terminals. The commands below refer to the v0.19.0 kit used for this test.

In terminal one, check the budget and start a host. The connection file contains credentials. Choose an unused filename in a private directory outside your project.

~~~sh
./micactl plan chat
./micactl serve --connection "$HOME/.micarun-demo.json"
~~~

Wait for `Ready`. In terminal two, run two separate clients against that connection file. Inspect the host after each reply.

~~~sh
host="$HOME/.micarun-demo.json"
./micactl --connect "$host" ask "Name a planet."
./micactl --connect "$host" status
./micactl --connect "$host" ask "Name a moon."
./micactl --connect "$host" status
~~~

Two replies tell you both clients can connect. To see whether the model is still loaded, look for one worker and `gemma3-270m-dwq` under `warm` in the status output.

### Why does status say 0 workers after a successful reply?

I got both answers and saw `0 workers` after each one. So I ran the test again and typed `status` into terminal one while the model was generating. One worker. I checked again when it finished. Zero.

The system memory pressure reading was `warning`. The [v0.19.0 controller](https://github.com/MicaHub/MicaRun/blob/v0.19.0/runtime/micarun/controller.py#L1102-L1119) can unload an idle model under those conditions if nothing else is queued. The host stays up, but the next request has to reload the weights.

Even two snapshots showing one worker can miss a reload between requests. The [benchmark script](https://github.com/MicaHub/MicaRun/blob/v0.19.0/tools/kit_bench.py#L43-L85) warms up the model and checks requests for cold starts. The run where I observed zero workers is separate from the 49.9% result.

If the second client keeps loading the model, check three things.

1. Did both `ask` commands use `--connect`? A standalone `./micactl ask` starts its own host for that reply.
2. Did both clients use the same connection file while the original host was still running?
3. Did they select the same model? Start with the default. Switching hosts, changing models or running `release` between requests can force a reload.

Both apps need to support a shared service. Two apps that only open weights from disk cannot share an inference process through these commands alone. The [Swift integration example](https://github.com/MicaHub/MicaRun/blob/main/docs/integration.md#share-one-model) shows how to invite the second client.

When you finish, type `release` and then `stop` in terminal one. Stop the host even if there are already zero workers.

## Does the translation have to wait for the draft?

I’d happily spend more memory if the alternative was waiting for a thousand words of draft before I could translate one line.

A [separate scheduling test](https://github.com/MicaHub/MicaRun/blob/main/docs/benchmarks.md#signed-text-kit) started a draft and waited for the first chunk of text. Other clients then sent short requests. The test checked whether generation resumed and whether the text still joined up. Across 20 minutes, all 200 drafts resumed.

On that M3 Pro, the median wait for the first text chunk on a foreground request was **23.53 ms in Chinese** and **23.95 ms in English**. The model was already warm. A cold start and the time to finish a sentence need their own measurements. I would also need a matched, dedicated-host run to compare latency.

What matters to me is what happens when I switch back to the writing window. I’ve finished reading the translation. The draft is still growing.
