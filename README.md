[![lttlin — a sunset over procedural mountain ridges and a radio tower](./ridge.svg)](./ridge.mjs)

**把十次点击缩成一行命令，再把一行命令展开成一片山。**

I like building small tools that people and coding agents can share. [This one](./ridge.mjs) turns a username into a landscape.

```sh
node ridge.mjs lttlin > ridge.svg
```

[**Explore nine browser tools ↗**](https://lttlin.github.io/) · [中文工具箱](https://lttlin.github.io/zh/) · [MapDoctor](https://lttlin.github.io/MapDoctor/) · [GameForge](https://lttlin.github.io/GameForge/) · [PixelForge](https://lttlin.github.io/PixelForge/)

<details>
<summary>What happens if you flip one bit?</summary>

Change the fourth letter from `l` to `L`. In ASCII, `0x6c ^ 0x4c = 0x20`. That single bit changes the seed. The ridges shift, the radio tower moves, and dusk turns to dawn.

```sh
node ridge.mjs lttLin > dawn.svg
```

![lttLin — the same renderer at dawn, one bit away](./dawn.svg)

</details>
