import { knex } from '../db.js';

export async function getAllPlanes(req, res) {
  const planes = await knex('planes');
  res.json(planes);
}

export async function getPlaneById(req, res) {
  const plane = await knex('planes').where({ id: req.params.id }).first();
  if (!plane) return res.status(404).json({ error: 'Not found' });
  res.json(plane);
}

export async function createPlane(req, res) {
  const { model, capacity, airport_id } = req.body;
  if (!model || !capacity || !airport_id)
    return res.status(400).json({ error: 'Missing data' });

  const [id] = await knex('planes')
    .insert({ model, capacity, airport_id })
    .returning('id');
  res.status(201).json({ id });
}

export async function updatePlane(req, res) {
  const { model, capacity, airport_id } = req.body;
  const updated = await knex('planes')
    .where({ id: req.params.id })
    .update({ model, capacity, airport_id });

  if (!updated) return res.status(404).json({ error: 'Not found' });
  res.json({ success: true });
}

export async function deletePlane(req, res) {
  const deleted = await knex('planes')
    .where({ id: req.params.id })
    .del();

  if (!deleted) return res.status(404).json({ error: 'Not found' });
  res.json({ success: true });
}

export async function reservePlane(req, res) {
  const userId = req.user.sub;
  const planeId = Number(req.params.id);
  const { start_time, end_time } = req.body;

  if (!start_time || !end_time) {
    return res.status(400).json({ error: 'start_time in end_time sta obvezna' });
  }

  // Pretvori v Date objekte
  const start = new Date(start_time);
  const end = new Date(end_time);

  if (isNaN(start) || isNaN(end)) {
    return res.status(400).json({ error: 'Neveljaven datum' });
  }

  // Preveri, da traja vsaj 1 uro
  const diffMinutes = (end - start) / (1000 * 60);
  if (diffMinutes < 60) {
    return res.status(400).json({ error: 'Rezervacija mora trajati najmanj 1 uro' });
  }

  try {
    // Preveri, ali letalo obstaja
    const plane = await knex('planes').where({ id: planeId }).first();
    if (!plane) return res.status(404).json({ error: 'Letalo ne obstaja' });

    // Preveri prekrivanje
    const conflict = await knex('reservations')
      .where('plane_id', planeId)
      .andWhere(function () {
        this.whereBetween('start_time', [start_time, end_time])
          .orWhereBetween('end_time', [start_time, end_time])
          .orWhereRaw('? BETWEEN start_time AND end_time', [start_time])
          .orWhereRaw('? BETWEEN start_time AND end_time', [end_time]);
      })
      .first();

    if (conflict) {
      return res.status(400).json({ error: 'Letalo je že rezervirano v tem času' });
    }

    // Vstavi rezervacijo
    await knex('reservations').insert({
      user_id: userId,
      plane_id: planeId,
      start_time,
      end_time
    });

    res.status(201).json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Napaka pri rezervaciji' });
  }
}

export async function getAvailableSlots(req, res) {
  const planeId = Number(req.params.id);

  const today = new Date();
  const dayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 10, 0, 0);
  const dayEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 22, 0, 0);

  // Vsi možni sloti od 10h do 22h
  const slots = [];
  for (let h = 10; h < 22; h++) {
    const slot = new Date(today.getFullYear(), today.getMonth(), today.getDate(), h, 0, 0);
    slots.push(slot.toISOString());
  }

  // Vse današnje rezervacije za izbrano letalo
  const reservations = await knex('reservations')
    .where('plane_id', planeId)
    .andWhere('start_time', '>=', dayStart.toISOString())
    .andWhere('start_time', '<', dayEnd.toISOString());

  const reserved = reservations.map(r => new Date(r.start_time).toISOString());

  const available = slots.filter(slot => !reserved.includes(slot));

  res.json({ available, reserved });
}

export async function getPlanesByAirport(req, res) {
  const airportId = Number(req.params.id);

  try {
    const planes = await knex('planes').where({ airport_id: airportId });
    res.json(planes);
  } catch {
    res.status(500).json({ error: 'Napaka pri pridobivanju letal' });
  }
}


