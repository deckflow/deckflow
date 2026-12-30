# R9 处理节点发布前校验

2026-12-30 在独立本机副本复验。**处理节点预览套件 38 项通过，1 项跳过，0 项失败。** 上一轮的[损坏页图](../qa-765166f/view.md)表明，摘要相符时用户仍可能收到打不开的图片。本次分别在节点生成 WebP 后、CLI 保存页面前校验像素。两个工作树需要分别交付，本轮未部署。

## 节点变更与复验范围

节点位于相邻仓库 `platform-slave`，版本 0.39.1，基线 `f69fc2be8cf5aa86f24527e0912c0f3eadd5e408`。以下位置相对该仓库。测试副本与工作树修改后 3 个文件的 SHA-256 逐一相同。

| 文件                                                   | 修改                                                                                                                         | SHA-256 前 12 位 |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| `src/domain/utils/preview/frames.ts`                   | 共享预览路径写入前检查实际 WebP 格式、单帧、编码声明与解码尺寸、像素上限。需要空白判断的页面复用原有像素统计，其余帧完整解码 | `c0c6bd8f8411`   |
| `src/domain/utils/preview/ready.ts`                    | 启动就绪条件同时要求 Sharp 支持从内存读取 WebP 和编码 WebP                                                                   | `dccdf0e392a3`   |
| `src/domain/services/convertor/previewMethods.test.ts` | 注入像素损坏、错误尺寸和格式错误，逐项核对失败位置、无重试及已写文件回滚                                                     | `52fb88aaa280`   |

将三项新增断言与原版节点实现配对复测。三个用例都把第 2 页标为可用，返回两份产物，断言均失败。损坏样本用 32 × 18 的无损 WebP，保持头部可读并损坏像素流，Sharp 仍能读出宽度，实际解码失败。

修复后，三种异常都只发生 1 次写入和 1 次删除。第 2 页没有写入，第 1 页由原任务的回滚机制清除，最终存储为空。错误 `previewEncodeFailed` 明确报告第 2 页，标记为环境错误且不可重试。没有新增任务、引擎降级或接口变更。

完整预览套件耗时 50.186 秒，覆盖本地位图、禁网无头 Chromium、表格、Ghostscript 渲染、演示稿可见页映射、空白页、音视频与压缩包等。测试使用合成输入和内存存储，没有连接线上账号、远程队列或账单。节点类型检查、变更文件 ESLint、Prettier 及 `git diff --check` 均通过。该结果只统计节点预览套件，未把筛选复跑重复计数。

临时副本复用了现有依赖，pnpm 因依赖目录软链指向副本外而中止自动安装。改为逐条执行原生成脚本，129 个接口的 SDK、FC 注册表、路由和环境文件与当前工作树逐一比对无差异。macOS 在生成期间提示两份 libvips 重复注册同一类，命令正常结束。

**跳过的用例**为 RTF 转独立 PDF。macOS 上要求 `soffice` 解析到 LibreOffice 应用内的实际可执行文件。当前 PATH 仅有旧包装脚本，指向的应用不存在。本机应用目录、Caskroom 和 Spotlight 均未找到可用安装。系统有 `sandbox-exec`。本轮没有下载 Office，也没有替换渲染引擎或修改跳过条件。此用例只产生中间 PDF，不包含出图。已有 PDF 与幻灯片的实际渲染均已通过。

## 复跑

从装好锁定依赖的节点工作树副本执行。实测 Node 24.14.1、Sharp 0.34.5、libvips 8.17.3、libwebp 1.6.0。需要与项目匹配的本机 Chromium 缓存、Ghostscript、FFmpeg 和 FFprobe。若要补齐 RTF 测试，需要满足上述 LibreOffice 与进程隔离条件。使用临时 HOME，避免加载日常服务配置。

```sh
export PLAYWRIGHT_BROWSERS_PATH="$HOME/Library/Caches/ms-playwright"
export HOME="$(mktemp -d)"
T=src/domain/services/convertor/previewMethods.test.ts
node -r ts-node/register scripts/export-env.cjs
node_modules/.bin/ts-node src/bin/gen-slave-api.ts
node_modules/.bin/ts-node src/bin/build-sdk.ts
node_modules/.bin/tsc --noEmit -p tsconfig.json
node_modules/.bin/eslint src/domain/utils/preview/frames.ts src/domain/utils/preview/ready.ts "$T" --max-warnings 0
node_modules/.bin/prettier --check src/domain/utils/preview/frames.ts src/domain/utils/preview/ready.ts "$T"
node_modules/.bin/jest --runInBand --runTestsByPath "$T"
```

在相同副本保留新增测试，生产文件使用上述原始基线，追加 Jest 选项 `-t 'checks encoded'` 可以单独复现。新实现应拒绝全部三个错误样本，正确产物保持既有的页码、尺寸和原始编码字节。
