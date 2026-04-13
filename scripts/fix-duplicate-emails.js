/**
 * Script: fix-duplicate-emails.js
 *
 * Finds all users with emails that differ only by case,
 * keeps the verified (or most recent) one, removes the duplicate,
 * then normalizes all emails to lowercase.
 *
 * Run: node scripts/fix-duplicate-emails.js
 */

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  console.log("🔍 Scanning for duplicate and mixed-case emails...\n");

  // 1. Fetch all users
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      emailVerified: true,
      createdAt: true,
    },
    orderBy: { createdAt: "asc" },
  });

  // 2. Group by lowercase email
  const groups = {};
  for (const user of users) {
    const key = user.email.toLowerCase();
    if (!groups[key]) groups[key] = [];
    groups[key].push(user);
  }

  // 3. Find groups with more than one entry (duplicates)
  const duplicateGroups = Object.entries(groups).filter(
    ([, members]) => members.length > 1,
  );

  if (duplicateGroups.length === 0) {
    console.log("✅ No duplicate emails found.\n");
  } else {
    console.log(
      `⚠️  Found ${duplicateGroups.length} duplicate email group(s):\n`,
    );

    for (const [normalizedEmail, members] of duplicateGroups) {
      console.log(`  Email: ${normalizedEmail}`);
      members.forEach((m) =>
        console.log(
          `    id=${m.id}  stored="${m.email}"  verified=${m.emailVerified}  created=${m.createdAt.toISOString()}`,
        ),
      );

      // Keep preference: verified > most recent
      const keeper =
        members.find((m) => m.emailVerified) || members[members.length - 1];

      const toDelete = members.filter((m) => m.id !== keeper.id);

      for (const dup of toDelete) {
        console.log(`    🗑  Deleting duplicate id=${dup.id} ("${dup.email}")`);
        await prisma.user.delete({ where: { id: dup.id } });
      }

      console.log(`    ✔  Kept id=${keeper.id}\n`);
    }
  }

  // 4. Normalize all remaining emails to lowercase
  console.log("🔧 Normalizing all emails to lowercase...\n");

  const remaining = await prisma.user.findMany({
    select: { id: true, email: true },
  });

  let normalizedCount = 0;
  for (const user of remaining) {
    const lower = user.email.toLowerCase();
    if (lower !== user.email) {
      await prisma.user.update({
        where: { id: user.id },
        data: { email: lower },
      });
      console.log(`  Updated: "${user.email}" → "${lower}"`);
      normalizedCount++;
    }
  }

  if (normalizedCount === 0) {
    console.log("  All emails are already lowercase.");
  } else {
    console.log(`\n  ✅ Normalized ${normalizedCount} email(s).`);
  }

  console.log("\n✅ Done.");
}

main()
  .catch((e) => {
    console.error("❌ Error:", e.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
