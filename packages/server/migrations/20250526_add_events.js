export function up(knex) {
  return knex.schema
    .createTable('events', (table) => {
      table.increments('id').primary();
      table.string('title').notNullable();
      table.text('description');
      table.timestamp('starts_at').notNullable();
      table.timestamps(true, true);
    })
    .then(() => {
      return knex.schema.createTable('event_registrations', (table) => {
        table.increments('id').primary();
        table
          .integer('user_id')
          .unsigned()
          .notNullable()
          .references('id')
          .inTable('users')
          .onDelete('CASCADE');
        table
          .integer('event_id')
          .unsigned()
          .notNullable()
          .references('id')
          .inTable('events')
          .onDelete('CASCADE');
        table.unique(['user_id', 'event_id'], 'uniq_user_event');
        table.timestamps(true, true);
      });
    });
}

export function down(knex) {
  return knex.schema
    .dropTableIfExists('event_registrations')
    .then(() => knex.schema.dropTableIfExists('events'));
}
