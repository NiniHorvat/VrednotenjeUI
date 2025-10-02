export function up(knex) {
  return knex.schema.createTable('planes', (table) => {
    table.increments('id').primary();
    table.string('model').notNullable();
    table.integer('capacity').notNullable();
    table
      .integer('airport_id')
      .unsigned()
      .references('id')
      .inTable('airports')
      .onDelete('CASCADE');
  });
}

export function down(knex) {
  return knex.schema.dropTable('planes');
}
