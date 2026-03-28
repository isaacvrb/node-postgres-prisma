import { db } from '../../libs/prisma';

async function main() {
  // Create a new user with a post
  const user = await db.user.create({
    data: {
      name: 'Isaac',
      email: 'isaac@prisma.io',
      posts: {
        create: {
          title: 'Hello World',
          content: 'This is my first post!',
          published: true,
        },
      },
    },
    include: {
      posts: true,
    },
  });

  console.log('Created user:', user);

  const allUsers = await db.user.findMany({
    include: {
      posts: true,
    },
  });
  console.log('All users:', JSON.stringify(allUsers, null, 2));
}

main();

// lib/scripts/prisma/create-user
