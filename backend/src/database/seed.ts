import bcrypt from 'bcryptjs';
import db, { generateId } from '../config/database';

const TEST_USERS = [
  {
    email: 'user_basic@test.com',
    password: 'Test1234',
    name: '普通测试用户',
    role: 'basic',
  },
  {
    email: 'user_premium1@test.com',
    password: 'Test1234',
    name: 'Premium1测试用户',
    role: 'premium1',
  },
  {
    email: 'user_premium2@test.com',
    password: 'Test1234',
    name: 'Premium2测试用户',
    role: 'premium2',
  },
];

async function seedDatabase() {
  console.log('开始初始化测试数据...');

  for (const testUser of TEST_USERS) {
    try {
      // 检查用户是否已存在
      const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(testUser.email);

      if (existingUser) {
        console.log(`用户 ${testUser.email} 已存在，跳过创建`);
        continue;
      }

      // 加密密码
      const hashedPassword = await bcrypt.hash(testUser.password, 10);
      const userId = generateId();
      const now = new Date().toISOString();

      // 创建用户
      db.prepare(`
        INSERT INTO users (id, email, password, name, role, coins, unlocked_skins, current_skin, unlocked_badges, streak_days, streak_history, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        userId,
        testUser.email,
        hashedPassword,
        testUser.name,
        testUser.role,
        testUser.role === 'premium2' ? 1000 : 0,
        'simple-white',
        'simple-white',
        'beginner',
        0,
        '',
        now,
        now
      );

      console.log(`✓ 用户 ${testUser.email} 创建成功`);
    } catch (error) {
      console.error(`处理用户 ${testUser.email} 时出错:`, error);
    }
  }

  console.log('测试数据初始化完成！');
  console.log('\n测试账户信息：');
  console.log('─────────────────────────────');
  TEST_USERS.forEach(user => {
    console.log(`\n${user.name} (${user.role})`);
    console.log(`邮箱: ${user.email}`);
    console.log(`密码: ${user.password}`);
  });
  console.log('\n─────────────────────────────');
}

seedDatabase().catch(console.error);
