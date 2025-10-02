export function up(knex) {
  return knex.schema.alterTable('reservations', (table) => {
    table.timestamp('start_time').notNullable().defaultTo(knex.fn.now());
    table.timestamp('end_time').notNullable().defaultTo(knex.raw("NOW() + INTERVAL '1 hour'"));
  });
}

export function down(knex) {
  return knex.schema.alterTable('reservations', (table) => {
    table.dropColumn('start_time');
    table.dropColumn('end_time');
  });
}
