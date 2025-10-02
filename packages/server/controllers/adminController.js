import { knex } from '../db.js';

export async function getAllReservations(_req, res) {
  try {
    const reservations = await knex('reservations')
      .join('users', 'reservations.user_id', 'users.id')
      .join('planes', 'reservations.plane_id', 'planes.id')
      .join('airports', 'planes.airport_id', 'airports.id')
      .select(
        'reservations.id as reservation_id',
        'users.email as user_email',
        'planes.model as plane_model',
        'airports.name as airport_name',
        'airports.location as airport_location',
        'reservations.start_time',
        'reservations.end_time'
      )
      .orderBy('reservations.start_time', 'asc');

    res.json(reservations);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Napaka pri pridobivanju rezervacij' });
  }
}

export async function getAllUsers(_req, res) {
  try {
    const users = await knex('users')
      .select('id', 'email', 'name', 'is_admin')
      .orderBy('id');

    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Napaka pri pridobivanju uporabnikov' });
  }
}
