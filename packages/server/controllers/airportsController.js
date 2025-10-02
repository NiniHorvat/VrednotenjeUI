import { knex } from '../db.js';

export async function getAllAirports(req, res) {
  const airports = await knex('airports');
  res.json(airports);
}

export async function getAirportById(req, res) {
  const airport = await knex('airports').where({ id: req.params.id }).first();
  if (!airport) return res.status(404).json({ error: 'Not found' });
  res.json(airport);
}

export async function createAirport(req, res) {
  const { name, location } = req.body;
  if (!name || !location)
    return res.status(400).json({ error: 'Missing name or location' });

  const [id] = await knex('airports').insert({ name, location }).returning('id');
  res.status(201).json({ id });
}

export async function updateAirport(req, res) {
  const { name, location } = req.body;
  const updated = await knex('airports')
    .where({ id: req.params.id })
    .update({ name, location });

  if (!updated) return res.status(404).json({ error: 'Not found' });
  res.json({ success: true });
}

export async function deleteAirport(req, res) {
  const deleted = await knex('airports')
    .where({ id: req.params.id })
    .del();

  if (!deleted) return res.status(404).json({ error: 'Not found' });
  res.json({ success: true });
}

export async function checkAirportExists(req, res) {
  const { name } = req.query;

  if (!name) {
    return res.status(400).json({ error: 'Missing "name" query parameter' });
  }

  try {
    const airport = await knex('airports')
      .whereILike('name', `%${name}%`)
      .first();

    if (airport) {
      res.json({ exists: true, id: airport.id, name: airport.name });
    } else {
      res.json({ exists: false });
    }
  } catch (err) {
    console.error('Napaka pri preverjanju letališča:', err);
    res.status(500).json({ error: 'Napaka na strežniku' });
  }
}