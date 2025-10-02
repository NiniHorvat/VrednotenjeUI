export function up(knex) {
  return knex.schema.createTable('airports', (table) => {
    table.increments('id').primary();
    table.string('name').notNullable();
    table.string('location').notNullable();
  });
}

export function down(knex) {
  return knex.schema.dropTable('airports');
}
