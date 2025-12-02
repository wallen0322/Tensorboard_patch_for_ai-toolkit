# ai-toolkit TensorBoard 集成补丁

> **致谢**：特别感谢 **秋葉aaaki**，本工具与补丁方案来源于他提供的实践经验与思路。

本补丁为官方 [`ai-toolkit`](https://github.com/ostris/ai-toolkit) 项目增加：

- 训练过程自动写入 **TensorBoard** 日志（loss 曲线等）；
- Web UI 内嵌 TensorBoard 页面，并提供「一键启动」按钮；
- 可选的一键启动脚本，自动打开浏览器访问 Web UI。

---

## 1. 补丁内容

本目录（`tensorboard_patch/`）应位于 `ai-toolkit` 仓库根目录下，包含以下文件：

```text
tensorboard_patch/
  README.md
  start_webui.bat                # 可选：自动打开浏览器

  jobs/
    TrainJob.py
    process/
      BaseTrainProcess.py

  ui/
    src/
      app/
        tensorboard/
          page.tsx
        api/
          tensorboard/
            start/
              route.ts
      components/
        Sidebar.tsx
```

这些文件在一个“干净的”官方 `ai-toolkit` 上即可直接覆盖使用。

---

## 2. 功能概览

- **自动写入 TensorBoard 日志**
  - 默认日志目录：`output/.tensorboard/<job_name>/...`
  - 所有通过 Web UI 创建的训练任务（包括扩展里的 `diffusion_trainer`）都会自动生成 `.tfevents` 文件。

- **Web UI 集成 TensorBoard**
  - 左侧侧边栏新增菜单项：`TensorBoard`。
  - `/tensorboard` 页面提供：
    - 「一键启动 TensorBoard」按钮（在虚拟环境 `venv` 中启动 `tensorboard.exe`，端口 `6006`）；
    - 下方 iframe 自动加载 `http://localhost:6006`。

- **一键启动 Web UI（可选）**
  - 根目录 `start_webui.bat` 会：
    - 设置若干 `TORCH_*` 环境变量，避免 Windows 上 `torch.compile` 相关错误；
    - 进入 `ui` 目录，必要时自动执行 `npm install`；
    - 自动打开浏览器访问 `http://localhost:3000`；
    - 执行 `npm run dev`。

---

## 3. 适用前提

- 仓库结构为官方 `ai-toolkit`；
- 仓库根目录下存在 Python 虚拟环境 `venv`；
- 虚拟环境中已安装 **tensorboard**（见下文 3.1）；
- Node.js 环境可正常运行 `ui` 下的 `npm run dev`。

### 3.1 安装 / 检查 tensorboard

在 `ai-toolkit` 仓库根目录执行（Windows PowerShell 示例）：

```bash
cd D:\path\to\ai-toolkit

# 如果还没有虚拟环境，先创建并激活
python -m venv venv
.\venv\Scripts\activate

# 安装 tensorboard（通常会随部分训练依赖一起装好，这里是确保一下）
pip install tensorboard

# 可选：确认可执行文件存在
dir venv\Scripts\tensorboard*
```

若能看到 `tensorboard.exe`，即可搭配本补丁正常使用。

---

## 4. 安装 / 替换步骤

在 **干净的 `ai-toolkit` 仓库根目录** 下：

1. 将 `tensorboard_patch` 文件夹复制到仓库根（与 `jobs`, `ui` 同级）。
2. 按下表将文件从补丁目录复制覆盖到正式路径（路径中的 `/` 或 `\` 按系统自行替换）：

| 补丁文件路径                                                     | 目标路径                                           |
| ---------------------------------------------------------------- | -------------------------------------------------- |
| `tensorboard_patch/jobs/TrainJob.py`                             | `jobs/TrainJob.py`                                 |
| `tensorboard_patch/jobs/process/BaseTrainProcess.py`             | `jobs/process/BaseTrainProcess.py`                 |
| `tensorboard_patch/ui/src/app/tensorboard/page.tsx`              | `ui/src/app/tensorboard/page.tsx`                  |
| `tensorboard_patch/ui/src/app/api/tensorboard/start/route.ts`    | `ui/src/app/api/tensorboard/start/route.ts`       |
| `tensorboard_patch/ui/src/components/Sidebar.tsx`                | `ui/src/components/Sidebar.tsx`                    |
| `tensorboard_patch/start_webui.bat`（可选）                      | `start_webui.bat`                                  |

> 注意：`ui/src/app/tensorboard/` 与 `ui/src/app/api/tensorboard/start/` 在原仓库中可能不存在，
> 请先手动创建对应目录再复制文件。

---

## 5. 使用方式

### 5.1 启动 Web UI

```bash
# Windows PowerShell 示例
cd D:\lora-training\ai-toolkit
.\start_webui.bat
```

或使用你自己原来的启动方式（例如 `cd ui && npm run dev`）。

### 5.2 在浏览器中打开 UI

- 访问：`http://localhost:3000`
- 左侧侧边栏点击 **TensorBoard**

### 5.3 一键启动 TensorBoard

- 在 `/tensorboard` 页面点击「**一键启动 TensorBoard**」按钮：
  - 后端会使用虚拟环境中的 `tensorboard.exe` 启动服务：  
    `tensorboard --logdir output --port 6006 --host 127.0.0.1`
- 下方 iframe 自动加载 `http://localhost:6006`，即可看到 TensorBoard 界面。

> **便携版 / 自定义路径支持**  
> 如果没有使用 `venv` 而是便携版 Python，可在启动 UI 前设置环境变量：
> 
> ```bash
> set PORTABLE_PYTHON_DIR=D:\portable-python\Scripts
> set TENSORBOARD_PATH=D:\portable-python\Scripts\tensorboard.exe   # 可选，优先级更高
> ```
> 
> 也可以在 `/tensorboard` 页面请求体里传 `tensorboardPath`（自定义按钮接入时使用），
> API 会按 `tensorboardPath > TENSORBOARD_PATH > PORTABLE_PYTHON_DIR > venv > 系统 PATH` 的顺序寻找可执行文件。

### 5.4 查看某个 LoRA 任务的 loss 曲线

1. 正常在 Web UI 中创建 / 启动训练任务（无需额外配置 `log_dir`）。  
2. 训练开始后，会自动在：

   ```text
   output/.tensorboard/<job_name>/<job_name>_<timestamp>/
   ```

   生成 `.tfevents...` 文件。

3. 回到 `/tensorboard` 界面，在左上角 **Runs** 列表中勾选对应的 run 名称，即可看到 loss 等指标曲线。

---

## 6. 回滚 / 移除补丁

如果需要恢复到官方版本，可以：

- 使用 Git 恢复被覆盖的文件，例如：

```bash
git checkout HEAD -- jobs/TrainJob.py jobs/process/BaseTrainProcess.py ui/src/components/Sidebar.tsx
git checkout HEAD -- ui/src/app/tensorboard ui/src/app/api/tensorboard
git checkout HEAD -- start_webui.bat
```

或从官方仓库重新拉取这些文件覆盖当前版本。*** End Patch```**

