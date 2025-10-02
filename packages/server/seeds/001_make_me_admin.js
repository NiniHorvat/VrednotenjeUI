export async function seed(knex) {
  const adminEmail = 'admin@gmail.com';
  
  await knex('users')
    .where({ email: adminEmail })
    .update({ is_admin: true });

  console.log(`Promoted ${adminEmail} to admin.`);
}
