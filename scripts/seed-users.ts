import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Create demo users
  const users = [
    {
      name: '系统管理员',
      email: 'admin@example.com',
      role: 'admin',
      department: '技术部',
      position: '系统管理员',
      bio: '系统管理员，负责整个系统的维护和管理。',
    },
    {
      name: '张经理',
      email: 'manager@example.com',
      role: 'manager',
      department: '项目部',
      position: '项目经理',
      bio: '资深项目经理，拥有丰富的项目管理经验。',
    },
    {
      name: '李工程师',
      email: 'member@example.com',
      role: 'member',
      department: '开发部',
      position: '前端工程师',
      bio: '前端开发工程师，专注于用户界面和用户体验。',
    },
    {
      name: '王产品',
      email: 'product@example.com',
      role: 'manager',
      department: '产品部',
      position: '产品经理',
      bio: '产品经理，负责产品规划和需求分析。',
    },
    {
      name: '赵设计师',
      email: 'designer@example.com',
      role: 'member',
      department: '设计部',
      position: 'UI设计师',
      bio: 'UI/UX设计师，负责产品界面设计。',
    },
  ];

  console.log('开始创建演示用户...');

  for (const userData of users) {
    try {
      const user = await prisma.user.upsert({
        where: { email: userData.email },
        update: userData,
        create: userData,
      });
      console.log(`✅ 创建用户: ${user.name} (${user.email})`);
    } catch (error) {
      console.error(`❌ 创建用户失败 ${userData.email}:`, error);
    }
  }

  console.log('演示用户创建完成！');
  console.log('\n登录信息：');
  console.log('管理员: admin@example.com');
  console.log('项目经理: manager@example.com');
  console.log('团队成员: member@example.com');
  console.log('产品经理: product@example.com');
  console.log('设计师: designer@example.com');
  console.log('\n密码：使用邮箱前缀或 "password"');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
