# 🚀 立即启动网站 - 指南

## 方法一：手动启动（推荐，最稳定）

### 第一步：打开终端
在 macOS 上，使用 Spotlight 搜索 "终端" 或 "Terminal"

### 第二步：进入项目目录
复制并粘贴以下命令到终端：

```bash
cd /Users/zzzxj/CodeBuddy/20260128180924/todo-system
```

### 第三步：安装依赖（仅首次需要）
```bash
npm install
```

**注意**：这可能需要几分钟时间，请耐心等待直到看到完成提示。

### 第四步：启动开发服务器
```bash
npm run dev
```

### 第五步：等待服务启动
你会看到类似这样的输出：
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### 第六步：访问网站
在浏览器中打开：
```
http://localhost:5173
```

---

## 方法二：使用启动脚本

### macOS/Linux:
```bash
cd /Users/zzzxj/CodeBuddy/20260128180924
chmod +x start.sh
./start.sh
```

### Windows:
```bash
cd /Users/zzzxj/CodeBuddy/20260128180924
start.bat
```

---

## ⚠️ 重要提醒

1. **保持终端窗口开启**
   - 启动服务的终端窗口**必须保持开启**
   - 关闭终端 = 关闭服务

2. **不要按 Ctrl+C**
   - 终端运行服务时，按 Ctrl+C 会停止服务
   - 如需停止服务，确认后再按 Ctrl+C

3. **正确的访问地址**
   - 使用：`http://localhost:5173`
   - 不要使用：`http://0.0.0.0:5173`

---

## 🔍 如果无法访问

### 检查1：服务是否启动
在终端中，你应该能看到 "Local: http://localhost:5173/"

### 检查2：尝试其他地址
- http://localhost:5173
- http://127.0.0.1:5173

### 检查3：更换浏览器
- Chrome
- Safari（macOS默认）
- Firefox
- Edge

### 检查4：清除缓存
- 浏览器中使用无痕/隐私模式
- 或清除浏览器缓存

---

## 📞 需要帮助？

如果仍然无法访问，请告诉我：

1. **终端显示了什么？**
   - 复制粘贴终端的输出

2. **浏览器显示了什么？**
   - 截图或描述错误信息

3. **你使用的浏览器是什么？**
   - Chrome/Safari/Firefox/Edge

---

## ✅ 验证服务是否运行

在新终端中运行：
```bash
curl -I http://localhost:5173
```

如果返回 `HTTP/1.1 200 OK`，说明服务正常运行。

---

**现在就试试吧！** 🎉

在终端中依次执行：
```bash
cd /Users/zzzxj/CodeBuddy/20260128180924/todo-system
npm install
npm run dev
```

然后在浏览器打开：http://localhost:5173
