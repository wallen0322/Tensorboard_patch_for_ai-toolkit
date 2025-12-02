<<<<<<< HEAD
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

=======
# ai-toolkit TensorBoard 闆嗘垚琛ヤ竵

> **鑷磋阿**锛氱壒鍒劅璋?**绉嬭憠aaaki**锛屾湰宸ュ叿涓庤ˉ涓佹柟妗堟潵婧愪簬浠栨彁渚涚殑瀹炶返缁忛獙涓庢€濊矾銆?
鏈ˉ涓佷负瀹樻柟 [i-toolkit](https://github.com/ostris/ai-toolkit) 椤圭洰澧炲姞锛?
- 璁粌杩囩▼鑷姩鍐欏叆 **TensorBoard** 鏃ュ織锛坙oss 鏇茬嚎绛夛級锛?- Web UI 鍐呭祵 TensorBoard 椤甸潰锛屽苟鎻愪緵銆屼竴閿惎鍔ㄣ€嶆寜閽紱
- 鍙€夌殑涓€閿惎鍔ㄨ剼鏈紝鑷姩鎵撳紑娴忚鍣ㄨ闂?Web UI銆?
---

## 1. 琛ヤ竵鍐呭

鏈洰褰曪紙	ensorboard_patch/锛夊簲浣嶄簬 i-toolkit 浠撳簱鏍圭洰褰曚笅锛屽寘鍚互涓嬫枃浠讹細

`	ext
tensorboard_patch/
  README.md
  start_webui.bat                # 鍙€夛細鑷姩鎵撳紑娴忚鍣?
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
`

杩欎簺鏂囦欢鍦ㄤ竴涓€滃共鍑€鐨勨€濆畼鏂?i-toolkit 涓婂嵆鍙洿鎺ヨ鐩栦娇鐢ㄣ€?
---

## 2. 鍔熻兘姒傝

- **鑷姩鍐欏叆 TensorBoard 鏃ュ織**
  - 榛樿鏃ュ織鐩綍锛歚output/.tensorboard/<job_name>/...
  - 鎵€鏈夐€氳繃 Web UI 鍒涘缓鐨勮缁冧换鍔★紙鍖呮嫭鎵╁睍閲岀殑 diffusion_trainer锛夐兘浼氳嚜鍔ㄧ敓鎴?.tfevents 鏂囦欢銆?
- **Web UI 闆嗘垚 TensorBoard**
  - 宸︿晶渚ц竟鏍忔柊澧炶彍鍗曢」锛歚TensorBoard銆?  - /tensorboard 椤甸潰鎻愪緵锛?    - 銆屼竴閿惎鍔?TensorBoard銆嶆寜閽紙鑷姩鍖归厤鍚堥€傜殑 	ensorboard.exe锛屼紭鍏堜究鎼?Python锛岀鍙?6006锛夛紱
    - 鑷畾涔夎矾寰勮緭鍏ユ锛堝彲閫夎浣忥級锛?    - 涓嬫柟 iframe 鑷姩鍔犺浇 http://localhost:6006銆?
- **涓€閿惎鍔?Web UI锛堝彲閫夛級**
  - 鏍圭洰褰?start_webui.bat 浼氾細
    - 璁剧疆鑻ュ共 TORCH_* 鐜鍙橀噺锛岄伩鍏?Windows 涓?	orch.compile 鐩稿叧閿欒锛?    - 杩涘叆 ui 鐩綍锛屽繀瑕佹椂鑷姩鎵ц 
pm install锛?    - 鑷姩鎵撳紑娴忚鍣ㄨ闂?http://localhost:3000锛?    - 鎵ц 
pm run dev銆?
---

## 3. 閫傜敤鍓嶆彁

- 浠撳簱缁撴瀯涓哄畼鏂?i-toolkit锛?- 浠撳簱鏍圭洰褰曚笅瀛樺湪 Python 铏氭嫙鐜 env锛?- 铏氭嫙鐜涓凡瀹夎 **tensorboard**锛堣涓嬫枃 3.1锛夛紱
- Node.js 鐜鍙甯歌繍琛?ui 涓嬬殑 
pm run dev銆?
### 3.1 瀹夎 / 妫€鏌?tensorboard

鍦?i-toolkit 浠撳簱鏍圭洰褰曟墽琛岋紙Windows PowerShell 绀轰緥锛夛細

`ash
cd D:\path\to\ai-toolkit

# 濡傛灉杩樻病鏈夎櫄鎷熺幆澧冿紝鍏堝垱寤哄苟婵€娲?python -m venv venv
.\venv\Scripts\activate

# 瀹夎 tensorboard锛堥€氬父浼氶殢閮ㄥ垎璁粌渚濊禆涓€璧疯濂斤紝杩欓噷鏄‘淇濅竴涓嬶級
pip install tensorboard

# 鍙€夛細纭鍙墽琛屾枃浠跺瓨鍦?dir venv\Scripts\tensorboard*
`

鑻ヨ兘鐪嬪埌 	ensorboard.exe锛屽嵆鍙惌閰嶆湰琛ヤ竵姝ｅ父浣跨敤銆?
### 3.2 渚挎惡鐗?Python 鏀寔锛坄portable-python-support 鍒嗘敮锛?
璇ュ垎鏀湪淇濈暀鍘熸湁 env 琛屼负鐨勫熀纭€涓婏紝澧炲姞浜嗗渚挎惡瑙ｉ噴鍣ㄧ殑鑷姩璇嗗埆鑳藉姏锛?
- start_webui.bat 浼氬湪 i-toolkit\python, i-toolkit\portable-python, i-toolkit\Python311 绛夊父瑙佺洰褰曚腑鑷姩鎼滅储 	ensorboard.exe锛屾壘鍒板悗鑷姩瀵煎嚭 PORTABLE_PYTHON_DIR 涓?TENSORBOARD_PATH銆?- /tensorboard 椤甸潰鍏佽濉啓浠绘剰鑷畾涔夎矾寰勶紝涓旀敮鎸併€岃浣忎笂娆″～鍐欍€嶅姛鑳姐€?- 鍚庣 start API 浼氭寜鐓? 
  	ensorboardPath > TENSORBOARD_PATH > PORTABLE_PYTHON_DIR > PORTABLE_PYTHON_HINTS锛? 鍒嗛殧锛?> ai-toolkit 鏍圭洰褰曚笅鐨勫父瑙?python* 鐩綍 > venv > 绯荤粺 PATH  
  鐨勯『搴忔煡鎵惧彲鎵ц鏂囦欢銆?
濡傛灉浣犵殑渚挎惡 Python 浣嶄簬 i-toolkit\python锛堟垨鍏跺畠涓婅堪鐩綍锛夛紝鏃犻渶棰濆鎿嶄綔鍗冲彲鑷姩鍚敤銆?
---

## 4. 瀹夎 / 鏇挎崲姝ラ

鍦?**骞插噣鐨?i-toolkit 浠撳簱鏍圭洰褰?* 涓嬶細

1. 灏?	ensorboard_patch 鏂囦欢澶瑰鍒跺埌浠撳簱鏍癸紙涓?jobs, ui 鍚岀骇锛夈€?2. 鎸変笅琛ㄥ皢鏂囦欢浠庤ˉ涓佺洰褰曞鍒惰鐩栧埌姝ｅ紡璺緞锛堣矾寰勪腑鐨?/ 鎴?\ 鎸夌郴缁熻嚜琛屾浛鎹級锛?
| 琛ヤ竵鏂囦欢璺緞                                                     | 鐩爣璺緞                                           |
| ---------------------------------------------------------------- | -------------------------------------------------- |
| 	ensorboard_patch/jobs/TrainJob.py                             | jobs/TrainJob.py                                 |
| 	ensorboard_patch/jobs/process/BaseTrainProcess.py             | jobs/process/BaseTrainProcess.py                 |
| 	ensorboard_patch/ui/src/app/tensorboard/page.tsx              | ui/src/app/tensorboard/page.tsx                  |
| 	ensorboard_patch/ui/src/app/api/tensorboard/start/route.ts    | ui/src/app/api/tensorboard/start/route.ts       |
| 	ensorboard_patch/ui/src/components/Sidebar.tsx                | ui/src/components/Sidebar.tsx                    |
| 	ensorboard_patch/start_webui.bat锛堝彲閫夛級                      | start_webui.bat                                  |

> 娉ㄦ剰锛歚ui/src/app/tensorboard/ 涓?ui/src/app/api/tensorboard/start/ 鍦ㄥ師浠撳簱涓彲鑳戒笉瀛樺湪锛?> 璇峰厛鎵嬪姩鍒涘缓瀵瑰簲鐩綍鍐嶅鍒舵枃浠躲€?
---

## 5. 浣跨敤鏂瑰紡

### 5.1 鍚姩 Web UI

`ash
# Windows PowerShell 绀轰緥
cd D:\lora-training\ai-toolkit
.\start_webui.bat
`

鎴栦娇鐢ㄤ綘鑷繁鍘熸潵鐨勫惎鍔ㄦ柟寮忥紙渚嬪 cd ui && npm run dev锛夈€?
### 5.2 鍦ㄦ祻瑙堝櫒涓墦寮€ UI

- 璁块棶锛歚http://localhost:3000
- 宸︿晶渚ц竟鏍忕偣鍑?**TensorBoard**

### 5.3 涓€閿惎鍔?TensorBoard

- 鍦?/tensorboard 椤甸潰鐐瑰嚮銆?*涓€閿惎鍔?TensorBoard**銆嶆寜閽細
  - 鍚庣浼氳嚜鍔ㄦ嫨浼樹娇鐢?	ensorboard.exe锛堣嚜瀹氫箟璺緞 > 鐜鍙橀噺 > 渚挎惡鐩綍 > venv > 绯荤粺璺緞锛夊惎鍔ㄦ湇鍔★細  
    	ensorboard --logdir output --port 6006 --host 127.0.0.1
- 椤甸潰涓殑杈撳叆妗嗗彲濉啓浠绘剰鍙墽琛屾枃浠剁殑缁濆璺緞锛屽苟鍙€夋嫨璁颁綇璇ヨ缃€?- 涓嬫柟 iframe 鑷姩鍔犺浇 http://localhost:6006锛屽嵆鍙湅鍒?TensorBoard 鐣岄潰銆?
> **渚挎惡鐗?/ 鑷畾涔夎矾寰勬敮鎸?*  
> - 濡傛灉瀛樺湪闈為粯璁ょ洰褰曪紝鍙缃細
>   `ash
>   set PORTABLE_PYTHON_DIR=D:\portable-python\Scripts
>   set TENSORBOARD_PATH=D:\portable-python\Scripts\tensorboard.exe   # 鍙€夛紝浼樺厛绾ф洿楂?>   set PORTABLE_PYTHON_HINTS=D:\ai-toolkit\python;E:\custom-python
>   `
> - 涔熷彲浠ョ洿鎺ュ湪椤甸潰杈撳叆妗嗛噷濉啓锛屼緥濡?D:\ai-toolkit\python\Scripts\tensorboard.exe銆?> - API 鎷惧彇椤哄簭锛歚tensorboardPath > TENSORBOARD_PATH > PORTABLE_PYTHON_DIR > PORTABLE_PYTHON_HINTS > ai-toolkit 鏍圭洰褰曚笅鐨?python* 鐩綍 > venv > 绯荤粺 PATH銆?
### 5.4 鏌ョ湅鏌愪釜 LoRA 浠诲姟鐨?loss 鏇茬嚎

1. 姝ｅ父鍦?Web UI 涓垱寤?/ 鍚姩璁粌浠诲姟锛堟棤闇€棰濆閰嶇疆 log_dir锛夈€? 
2. 璁粌寮€濮嬪悗锛屼細鑷姩鍦細

   `	ext
   output/.tensorboard/<job_name>/<job_name>_<timestamp>/
   `

   鐢熸垚 .tfevents... 鏂囦欢銆?
3. 鍥炲埌 /tensorboard 鐣岄潰锛屽湪宸︿笂瑙?**Runs** 鍒楄〃涓嬀閫夊搴旂殑 run 鍚嶇О锛屽嵆鍙湅鍒?loss 绛夋寚鏍囨洸绾裤€?
---

## 6. 鍥炴粴 / 绉婚櫎琛ヤ竵

濡傛灉闇€瑕佹仮澶嶅埌瀹樻柟鐗堟湰锛屽彲浠ワ細

- 浣跨敤 Git 鎭㈠琚鐩栫殑鏂囦欢锛屼緥濡傦細

`ash
git checkout HEAD -- jobs/TrainJob.py jobs/process/BaseTrainProcess.py ui/src/components/Sidebar.tsx
git checkout HEAD -- ui/src/app/tensorboard ui/src/app/api/tensorboard
git checkout HEAD -- start_webui.bat
`

鎴栦粠瀹樻柟浠撳簱閲嶆柊鎷夊彇杩欎簺鏂囦欢瑕嗙洊褰撳墠鐗堟湰銆?** End Patch`**

>>>>>>> af7f2d3 (fix: ensure README uses utf-8 text encoding)
