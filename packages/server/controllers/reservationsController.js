import { knex } from '../db.js';

export async function getMyReservations(req, res) {
  const userId = req.user.sub;

  try {
    const reservations = await knex('reservations')
      .join('planes', 'reservations.plane_id', 'planes.id')
      .join('airports', 'planes.airport_id', 'airports.id')
      .select(
        'reservations.id as reservation_id',
        'reservations.start_time',
        'reservations.end_time',
        'planes.model as plane_model',
        'planes.capacity',
        'airports.name as airport_name',
        'airports.location'
      )
      .where('reservations.user_id', userId)
      .orderBy('reservations.start_time', 'asc');

    res.json(reservations);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Napaka pri pridobivanju rezervacij' });
  }
}

export async function cancelReservation(req, res) {
  const userId = req.user.sub;
  const reservationId = Number(req.params.id);

  try {
    const deleted = await knex('reservations')
      .where({ id: reservationId, user_id: userId })
      .del();

    if (deleted) {
      res.json({ success: true });
    } else {
      res.status(404).json({ error: 'Rezervacija ne obstaja ali ni tvoja' });
    }
  } catch {
    res.status(500).json({ error: 'Napaka pri brisanju rezervacije' });
  }
}
