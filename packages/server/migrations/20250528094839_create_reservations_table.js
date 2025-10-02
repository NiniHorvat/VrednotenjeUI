export function up(knex) {
  return knex.schema.createTable('reservations', (table) => {
    table.increments('id').primary();
    table
      .integer('user_id')
      .unsigned()
      .references('id')
      .inTable('users')
      .onDelete('CASCADE');
    table
      .integer('plane_id')
      .unsigned()
      .references('id')
      .inTable('planes')
      .onDelete('CASCADE');
    table.timestamp('reservation_date').defaultTo(knex.fn.now());
  });
}

export function down(knex) {
  return knex.schema.dropTable('reservations');
}
