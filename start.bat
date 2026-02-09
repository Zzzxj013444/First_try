@echo off
chcp 65001 >nul
echo ======================================
echo   智能待办事项管理系统 - 快速启动
echo ======================================
echo.

REM 检查Node.js是否安装
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ 错误: 未检测到Node.js，请先安装Node.js 18或更高版本
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node -v') do set NODE_VERSION=%%i
echo ✓ Node.js版本: %NODE_VERSION%
echo.

REM 检查是否已安装前端依赖
if not exist "todo-system\node_modules" (
    echo 📦 安装前端依赖...
    cd todo-system
    call npm install
    cd ..
)

REM 检查是否已安装后端依赖
if not exist "backend\node_modules" (
    echo 📦 安装后端依赖...
    cd backend
    call npm install
    cd ..
)

REM 检查.env文件是否存在
if not exist "backend\.env" (
    echo ⚠️  警告: 未找到.env文件
    echo 请先复制backend\.env.example到backend\.env并配置Supabase信息
    echo.
    echo 执行命令:
    echo   copy backend\.env.example backend\.env
    echo   然后编辑backend\.env文件，填入你的Supabase配置
    pause
    exit /b 1
)

echo.
echo ======================================
echo   初始化步骤
echo ======================================
echo.
echo 1. 在Supababase控制台创建项目
echo 2. 在Supabase SQL Editor中执行 database\schema.sql
echo 3. 配置backend\.env文件，填入Supabase信息
echo 4. 运行后端seed脚本创建测试账户:
echo    cd backend ^&^& npm run db:seed
echo.
echo ======================================
echo   启动服务
echo ======================================
echo.

REM 启动后端
echo 🚀 启动后端服务...
start /B "Backend" cmd /c "cd backend && npm run dev"

REM 等待后端启动
timeout /t 3 /nobreak >nul

REM 启动前端
echo 🚀 启动前端服务...
start /B "Frontend" cmd /c "cd todo-system && npm run dev"

echo.
echo ✅ 服务已启动！
echo.
echo 前端地址: http://localhost:5173
echo 后端地址: http://localhost:3001
echo 健康检查: http://localhost:3001/health
echo.
echo 测试账户:
echo   普通用户: user_basic@test.com / Test1234
echo   Premium1: user_premium1@test.com / Test1234
echo   Premium2: user_premium2@test.com / Test1234
echo.
echo 关闭此窗口将停止所有服务
echo.

pause
